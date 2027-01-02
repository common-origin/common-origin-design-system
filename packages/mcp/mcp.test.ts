/**
 * @jest-environment node
 */
// The MCP server (decision 0067): every tool, resource and prompt over a real MCP client
// connection, served from the generated files and nothing else
import fs from 'fs'
import os from 'os'
import path from 'path'

/* eslint-disable @typescript-eslint/no-require-imports -- the server is CommonJS, as it ships */
const { Client } = require('@modelcontextprotocol/sdk/client/index.js')
const { InMemoryTransport } = require('@modelcontextprotocol/sdk/inMemory.js')
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js')
const { createServer } = require('./server.cjs')
const { SOURCES, OPTIONAL_SOURCES, findPackageDir, loadSource } = require('./lib/source.cjs')
/* eslint-enable @typescript-eslint/no-require-imports */

const ROOT = path.resolve(__dirname, '../..')
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'components.json'), 'utf8'))

type Content = { type: string; text: string }
type Result = { content: Content[]; isError?: boolean }

async function connect() {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair()
  const server = createServer({ packageDir: ROOT })
  await server.connect(serverSide)
  const client = new Client({ name: 'test', version: '0.0.0' })
  await client.connect(clientSide)
  return { client, close: () => client.close() }
}

const read = (relative: string) => fs.readFileSync(path.join(ROOT, relative), 'utf8').replace(/^<!--[\s\S]*?-->\s*/, '')

describe('the MCP server', () => {
  let client: InstanceType<typeof Client>
  let close: () => Promise<void>
  beforeAll(async () => ({ client, close } = await connect()))
  afterAll(() => close())

  const call = async (name: string, args: Record<string, unknown> = {}): Promise<Result> => client.callTool({ name, arguments: args })

  it('names itself and offers its tools, read-only', async () => {
    expect(client.getServerVersion()).toMatchObject({ name: 'common-origin' })
    const { tools } = await client.listTools()
    expect(tools.map((t: { name: string }) => t.name).sort()).toEqual(['get_component', 'get_guide', 'get_tokens', 'list_components', 'search_guidance'])
    for (const tool of tools) expect(tool.annotations).toMatchObject({ readOnlyHint: true })
  })

  describe('list_components', () => {
    it('lists every component in the manifest, under its group', async () => {
      const { content } = await call('list_components')
      for (const c of manifest.components) expect(content[0].text).toContain(`- ${c.name}: use it ${c.whenToUse}`)
      expect(content[0].text).toContain('## Inputs')
    })

    it('lists one group', async () => {
      const { content } = await call('list_components', { group: 'Overlays' })
      expect(content[0].text).toContain('- Modal:')
      expect(content[0].text).not.toContain('- Button:')
    })

    it('refuses a group that does not exist', async () => {
      const result = await call('list_components', { group: 'Gadgets' })
      expect(result.isError).toBe(true)
    })
  })

  describe('get_component', () => {
    it("returns the component's generated entry, by name or id, in any case", async () => {
      const entry = read('components/ListItem.md')
      for (const name of ['ListItem', 'list-item', 'listitem']) {
        const { content, isError } = await call('get_component', { name })
        expect(isError).toBeFalsy()
        expect(content[0].text).toBe(entry)
      }
    })

    it('names the closest components when there is no such component', async () => {
      const { content, isError } = await call('get_component', { name: 'Toggle switch' })
      expect(isError).toBe(true)
      expect(content[0].text).toMatch(/There's no component called Toggle switch\. Closest: .*Switch/)
    })
  })

  describe('get_tokens', () => {
    it("returns a category's generated entry", async () => {
      const { content } = await call('get_tokens', { category: 'space' })
      expect(content[0].text).toBe(read('tokens/space.md'))
    })

    it('offers exactly the generated categories', async () => {
      const { tools } = await client.listTools()
      const schema = tools.find((t: { name: string }) => t.name === 'get_tokens').inputSchema
      const files = fs.readdirSync(path.join(ROOT, 'tokens')).map((f) => f.replace(/\.md$/, '')).sort()
      expect([...schema.properties.category.enum].sort()).toEqual(files)
    })
  })

  describe('search_guidance', () => {
    it('finds components by what they are for, and tokens by their use', async () => {
      const { content } = await call('search_guidance', { query: 'setting that takes effect at once' })
      expect(content[0].text).toMatch(/## Components\n- Switch \(Inputs\)/)
      const tokens = await call('search_guidance', { query: 'space between sections' })
      expect(tokens.content[0].text).toContain('`space.800` (`--co-semantic-space-800`, space)')
    })

    it('says so when nothing matches', async () => {
      const { content, isError } = await call('search_guidance', { query: 'zzqx' })
      expect(isError).toBeFalsy()
      expect(content[0].text).toContain('Nothing in the guidance matches')
    })
  })

  describe('guides (decision 0070)', () => {
    it('returns a guide, and finds one by what it covers', async () => {
      const { content } = await call('get_guide', { name: 'density' })
      expect(content[0].text).toBe(read('guides/density.md'))
      const found = await call('search_guidance', { query: 'dark theme' })
      expect(found.content[0].text).toMatch(/## Guides\n- dark-mode \(Dark mode\): /)
    })

    it('offers exactly the guides the package ships', async () => {
      const { tools } = await client.listTools()
      const schema = tools.find((t: { name: string }) => t.name === 'get_guide').inputSchema
      const files = fs.readdirSync(path.join(ROOT, 'guides')).map((f) => f.replace(/\.md$/, '')).sort()
      expect([...schema.properties.name.enum].sort()).toEqual(files)
    })
  })

  describe('resources', () => {
    it('serves both indexes and an entry per component and per token category', async () => {
      const { resources } = await client.listResources()
      const uris = resources.map((r: { uri: string }) => r.uri)
      expect(uris).toEqual(
        expect.arrayContaining([
          'common-origin://components',
          'common-origin://tokens',
          'common-origin://workflow',
          ...manifest.components.map((c: { name: string }) => `common-origin://components/${c.name}`),
          'common-origin://tokens/color',
          'common-origin://guides',
          'common-origin://guides/density',
        ])
      )
      const { resourceTemplates } = await client.listResourceTemplates()
      expect(resourceTemplates.map((t: { uriTemplate: string }) => t.uriTemplate).sort()).toEqual([
        'common-origin://components/{name}',
        'common-origin://guides/{name}',
        'common-origin://tokens/{category}',
      ])
    })

    it('reads each from the generated files', async () => {
      const text = async (uri: string) => (await client.readResource({ uri })).contents[0].text
      expect(await text('common-origin://components')).toBe(read('COMPONENTS.md'))
      expect(await text('common-origin://components/Modal')).toBe(read('components/Modal.md'))
      expect(await text('common-origin://tokens')).toBe(read('TOKENS.md'))
      expect(await text('common-origin://tokens/color')).toBe(read('tokens/color.md'))
      expect(await text('common-origin://guides')).toBe(read('GUIDES.md'))
      expect(await text('common-origin://guides/labels')).toBe(read('guides/labels.md'))
    })

    it('refuses a component or category that does not exist', async () => {
      await expect(client.readResource({ uri: 'common-origin://components/Nope' })).rejects.toThrow(/no component called Nope/)
      await expect(client.readResource({ uri: 'common-origin://tokens/nope' })).rejects.toThrow(/no token category called nope/)
    })

    it('completes component names', async () => {
      const { completion } = await client.complete({
        ref: { type: 'ref/resource', uri: 'common-origin://components/{name}' },
        argument: { name: 'name', value: 'Sw' },
      })
      expect(completion.values).toEqual(['Switch'])
    })
  })

  it('serves the workflow as a resource an agent can read itself, and names it in its instructions', async () => {
    const { contents } = await client.readResource({ uri: 'common-origin://workflow' })
    const skill = fs.readFileSync(path.join(ROOT, SOURCES.skill), 'utf8').replace(/^---\n[\s\S]*?\n---\n\s*/, '')
    expect(contents[0].text).toContain(skill)
    expect(contents[0].text).toMatch(/^This MCP server serves the files the workflow below names/)
    expect(client.getInstructions()).toContain('read the common-origin://workflow resource')
  })

  describe('the build-with-common-origin prompt', () => {
    it("is the skill's workflow, with its files mapped to the tools, and the task", async () => {
      const { prompts } = await client.listPrompts()
      expect(prompts.map((p: { name: string }) => p.name)).toEqual(['build-with-common-origin'])
      const { messages } = await client.getPrompt({ name: 'build-with-common-origin', arguments: { task: 'A settings screen' } })
      const body = messages[0].content.text
      const skill = fs.readFileSync(path.join(ROOT, SOURCES.skill), 'utf8').replace(/^---\n[\s\S]*?\n---\n\s*/, '')
      expect(body).toContain(skill)
      expect(body).not.toMatch(/^---/)
      expect(body).toMatch(/`COMPONENTS\.md` is list_components/)
      expect(body).toMatch(/## The task\n\nA settings screen$/)
    })
  })
})

describe('what the server serves', () => {
  it('reads only files the main package publishes', () => {
    const published: string[] = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).files
    const isPublished = (relative: string) => published.some((entry) => relative === entry.replace(/\/$/, '') || relative.startsWith(entry))
    for (const relative of Object.values({ ...SOURCES, ...OPTIONAL_SOURCES }) as string[]) expect([relative, isPublished(relative)]).toEqual([relative, true])
  })

  it('reads only generated files, apart from the skill', () => {
    const generated = /^<!-- Generated by npm run build:(components|tokens|guides)/
    for (const relative of [SOURCES.componentIndex, SOURCES.tokenIndex, OPTIONAL_SOURCES.guideIndex]) expect(fs.readFileSync(path.join(ROOT, relative), 'utf8')).toMatch(generated)
    for (const dir of [SOURCES.componentDir, SOURCES.tokenDir, OPTIONAL_SOURCES.guideDir]) {
      for (const file of fs.readdirSync(path.join(ROOT, dir))) expect([file, generated.test(fs.readFileSync(path.join(ROOT, dir, file), 'utf8'))]).toEqual([file, true])
    }
    expect(JSON.parse(fs.readFileSync(path.join(ROOT, SOURCES.manifest), 'utf8')).$comment).toMatch(/[Gg]enerated/)
  })

  it('holds no data of its own: its package is code and its docs', () => {
    const files: string[] = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8')).files
    expect(files.sort()).toEqual(['CHANGELOG.md', 'README.md', 'bin.cjs', 'lib', 'server.cjs'])
    for (const file of fs.readdirSync(path.join(__dirname, 'lib'))) expect(file).toMatch(/\.cjs$/)
  })
})

describe('a package from before the guides', () => {
  it('is served without them, and nothing mentions them', async () => {
    const older = fs.mkdtempSync(path.join(os.tmpdir(), 'co-mcp-older-'))
    for (const relative of ['package.json', ...(Object.values(SOURCES) as string[])]) fs.cpSync(path.join(ROOT, relative), path.join(older, relative), { recursive: true })
    const [clientSide, serverSide] = InMemoryTransport.createLinkedPair()
    await createServer({ packageDir: older }).connect(serverSide)
    const client = new Client({ name: 'test', version: '0.0.0' })
    await client.connect(clientSide)
    const { tools } = await client.listTools()
    expect(tools.map((t: { name: string }) => t.name)).not.toContain('get_guide')
    expect(JSON.stringify(tools) + client.getInstructions()).not.toMatch(/guides?\b/i)
    const { resources } = await client.listResources()
    expect(resources.filter((r: { uri: string }) => r.uri.includes('guides'))).toEqual([])
    const { content } = await client.callTool({ name: 'search_guidance', arguments: { query: 'dark theme' } })
    expect(content[0].text).not.toContain('## Guides')
    await client.close()
    fs.rmSync(older, { recursive: true, force: true })
  })
})

describe('finding the installed package', () => {
  let project: string
  beforeAll(() => {
    // A product with the package installed, its entry in dist/ as published
    project = fs.mkdtempSync(path.join(os.tmpdir(), 'co-mcp-'))
    const pkg = path.join(project, 'node_modules/@common-origin/design-system')
    fs.mkdirSync(path.join(pkg, 'dist'), { recursive: true })
    fs.writeFileSync(path.join(pkg, 'package.json'), JSON.stringify({ name: '@common-origin/design-system', version: '4.0.0', main: 'dist/index.js' }))
    fs.writeFileSync(path.join(pkg, 'dist/index.js'), '')
  })
  afterAll(() => fs.rmSync(project, { recursive: true, force: true }))

  it("finds the package a project depends on, from the project's folder or below", () => {
    const dir = path.join(project, 'node_modules/@common-origin/design-system')
    expect(fs.realpathSync(findPackageDir(project))).toBe(fs.realpathSync(dir))
    fs.mkdirSync(path.join(project, 'src'), { recursive: true })
    expect(fs.realpathSync(findPackageDir(path.join(project, 'src')))).toBe(fs.realpathSync(dir))
  })

  it("says what to do when the project doesn't depend on it", () => {
    expect(() => findPackageDir(os.tmpdir())).toThrow(/Couldn't find @common-origin\/design-system .*--package-dir/)
  })

  it('names the files missing from a package older than 4.0', () => {
    expect(() => loadSource(path.join(project, 'node_modules/@common-origin/design-system'))).toThrow(/has no components\.json, COMPONENTS\.md.*4\.0 or later/)
  })
})

describe('the command', () => {
  it('serves over stdio, as npx starts it', async () => {
    const transport = new StdioClientTransport({ command: process.execPath, args: [path.join(__dirname, 'bin.cjs'), '--package-dir', ROOT], stderr: 'pipe' })
    const client = new Client({ name: 'test', version: '0.0.0' })
    await client.connect(transport)
    const { content } = await client.callTool({ name: 'get_component', arguments: { name: 'Button' } })
    expect(content[0].text).toBe(read('components/Button.md'))
    await client.close()
  }, 20000)

  it('fails with a message, not a crash, when it finds no package', () => {
    const { spawnSync } = require('child_process') // eslint-disable-line @typescript-eslint/no-require-imports
    const run = spawnSync(process.execPath, [path.join(__dirname, 'bin.cjs')], { cwd: os.tmpdir(), encoding: 'utf8' })
    expect(run.status).toBe(1)
    expect(run.stdout).toBe('')
    expect(run.stderr).toMatch(/^common-origin-mcp: Couldn't find @common-origin\/design-system/)
  })
})
