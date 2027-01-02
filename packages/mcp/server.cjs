'use strict'

// The Common Origin MCP server (decision 0067): tools, resources and a prompt over the generated
// files of the installed @common-origin/design-system.

const { McpServer, ResourceTemplate } = require('@modelcontextprotocol/sdk/server/mcp.js')
const { z } = require('zod')
const { loadSource } = require('./lib/source.cjs')
const { version } = require('./package.json')

const SCHEME = 'common-origin'
const uri = {
  components: `${SCHEME}://components`,
  component: (name) => `${SCHEME}://components/${name}`,
  tokens: `${SCHEME}://tokens`,
  tokenCategory: (category) => `${SCHEME}://tokens/${category}`,
  guides: `${SCHEME}://guides`,
  guide: (name) => `${SCHEME}://guides/${name}`,
  workflow: `${SCHEME}://workflow`,
}

const text = (body) => ({ content: [{ type: 'text', text: body }] })
const failure = (body) => ({ ...text(body), isError: true })
const markdown = (href, body) => ({ contents: [{ uri: href, mimeType: 'text/markdown', text: body }] })

/**
 * Builds the server over the package in `packageDir`. Throws if that package lacks the generated
 * files, so a misconfigured server fails at start rather than on its first call.
 */
function createServer({ packageDir }) {
  const source = loadSource(packageDir)
  // A package from before the guides has none, and the server then doesn't mention them
  const hasGuides = source.guides.length > 0
  // The skill's workflow, with the files it names mapped to what this server serves
  const workflow = () =>
    [
      `This MCP server serves the files the workflow below names, from the installed @common-origin/design-system ${source.version}: \`COMPONENTS.md\` is list_components or ${uri.components}, a component's entry is get_component, \`TOKENS.md\` is ${uri.tokens}, a token category's entry is get_tokens, ${hasGuides ? `\`GUIDES.md\` is ${uri.guides}, a guide is get_guide, and search_guidance finds them all` : 'and search_guidance finds both'}.`,
      source.skill(),
    ].join('\n\n')
  const server = new McpServer(
    { name: 'common-origin', title: 'Common Origin design system', version },
    {
      instructions: `Guidance for building UI with @common-origin/design-system ${source.version}, the version this project has installed. Before building UI, read the ${uri.workflow} resource and follow it. Before choosing a component, read its entry with get_component; before choosing a token, read its category with get_tokens.${hasGuides ? ` Before work a guide covers, read it with get_guide: ${uri.guides} lists them.` : ''}`,
    }
  )

  // Tools

  server.registerTool(
    'list_components',
    {
      title: 'List components',
      description: 'Every component in the design system, with its group and when to use it. Give a group to list only that group.',
      inputSchema: { group: z.enum(source.groups).optional().describe('Only the components in this group') },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    ({ group }) => {
      const listed = source.components.filter((c) => !group || c.group === group)
      const lines = source.groups
        .filter((g) => listed.some((c) => c.group === g))
        .map((g) => [`## ${g}`, ...listed.filter((c) => c.group === g).map((c) => `- ${c.name}: use it ${c.whenToUse}`)].join('\n'))
      return text(`${lines.join('\n\n')}\n\nRead a component's entry with get_component before using it.`)
    }
  )

  server.registerTool(
    'get_component',
    {
      title: 'Get a component',
      description:
        "A component's entry: when to use it and when not to, related components, its props, how it sits in a layout, accessibility notes and examples.",
      inputSchema: { name: z.string().describe('The component, such as Button or ListItem') },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    ({ name }) => {
      const component = source.findComponent(name)
      if (!component) {
        const near = source.search(name, 5).components.map((c) => c.name)
        return failure(`There's no component called ${name}.${near.length ? ` Closest: ${near.join(', ')}.` : ''} list_components lists them all.`)
      }
      return text(source.componentEntry(component))
    }
  )

  server.registerTool(
    'get_tokens',
    {
      title: 'Get a token category',
      description:
        "Every semantic token in one category: its use, value and CSS variable, and for a colour, what it's designed to sit on and its contrast there. The rules and naming grammar are in the common-origin://tokens resource.",
      inputSchema: { category: z.enum(source.categories).describe('The token category, such as color or space') },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    ({ category }) => text(source.tokenEntry(category))
  )

  if (hasGuides) {
    server.registerTool(
      'get_guide',
      {
        title: 'Get a guide',
        description: `How to use a part of the design system that no single component or token explains. ${source.guides.map((g) => `${g.name}: ${g.description}`).join(' ')}`,
        inputSchema: { name: z.enum(source.guides.map((g) => g.name)).describe('The guide') },
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      ({ name }) => text(source.guideEntry(name))
    )
  }

  server.registerTool(
    'search_guidance',
    {
      title: 'Search the guidance',
      description:
        `Finds components${hasGuides ? ', tokens and guides' : ' and tokens'} whose guidance matches a need, such as 'confirm before deleting' or 'space between sections'. Then read a component with get_component${hasGuides ? ", a token's category with get_tokens, or a guide with get_guide" : ", or a token's category with get_tokens"}.`,
      inputSchema: { query: z.string().min(1).describe('What the UI needs, in a few words') },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    ({ query }) => {
      const found = source.search(query)
      if (!found.components.length && !found.tokens.length && !found.guides.length) {
        return text(`Nothing in the guidance matches "${query}". Try other words, or list_components.`)
      }
      const parts = []
      if (found.components.length) {
        parts.push(['## Components', ...found.components.map((c) => `- ${c.name} (${c.group}): use it ${c.whenToUse} Don't use it ${c.whenNotToUse}`)].join('\n'))
      }
      if (found.tokens.length) {
        parts.push(['## Tokens', ...found.tokens.map((t) => `- \`${t.name}\` (\`${t.cssVariable}\`, ${t.category}): ${t.use}`)].join('\n'))
      }
      if (found.guides.length) {
        parts.push(['## Guides', ...found.guides.map((g) => `- ${g.name} (${g.title}): ${g.description}`)].join('\n'))
      }
      return text(parts.join('\n\n'))
    }
  )

  // Resources: the generated indexes and each entry

  server.registerResource(
    'components',
    uri.components,
    { title: 'Components', description: 'The component index: a line per component saying when to use it', mimeType: 'text/markdown' },
    (href) => markdown(href.href, source.componentIndex())
  )

  server.registerResource(
    'component',
    new ResourceTemplate(uri.component('{name}'), {
      list: () => ({
        resources: source.components.map((c) => ({ uri: uri.component(c.name), name: c.name, description: `Use it ${c.whenToUse}`, mimeType: 'text/markdown' })),
      }),
      complete: { name: (value) => source.components.map((c) => c.name).filter((n) => n.toLowerCase().startsWith(String(value).toLowerCase())) },
    }),
    { title: 'Component entry', description: "A component's entry", mimeType: 'text/markdown' },
    (href, { name }) => {
      const component = source.findComponent(name)
      if (!component) throw new Error(`There's no component called ${name}.`)
      return markdown(href.href, source.componentEntry(component))
    }
  )

  server.registerResource(
    'tokens',
    uri.tokens,
    { title: 'Tokens', description: 'The rules for tokens, the naming grammar and every token name by category', mimeType: 'text/markdown' },
    (href) => markdown(href.href, source.tokenIndex())
  )

  server.registerResource(
    'token-category',
    new ResourceTemplate(uri.tokenCategory('{category}'), {
      list: () => ({
        resources: source.categories.map((c) => ({ uri: uri.tokenCategory(c), name: `${c} tokens`, mimeType: 'text/markdown' })),
      }),
      complete: { category: (value) => source.categories.filter((c) => c.startsWith(String(value))) },
    }),
    { title: 'Token category', description: "One category's tokens", mimeType: 'text/markdown' },
    (href, { category }) => {
      if (!source.categories.includes(category)) throw new Error(`There's no token category called ${category}.`)
      return markdown(href.href, source.tokenEntry(category))
    }
  )

  if (hasGuides) {
    server.registerResource(
      'guides',
      uri.guides,
      { title: 'Guides', description: 'The guide index: a line per guide saying when to read it', mimeType: 'text/markdown' },
      (href) => markdown(href.href, source.guideIndex())
    )

    server.registerResource(
      'guide',
      new ResourceTemplate(uri.guide('{name}'), {
        list: () => ({
          resources: source.guides.map((g) => ({ uri: uri.guide(g.name), name: g.title, description: g.description, mimeType: 'text/markdown' })),
        }),
        complete: { name: (value) => source.guides.map((g) => g.name).filter((n) => n.startsWith(String(value))) },
      }),
      { title: 'Guide', description: 'How to use one part of the system', mimeType: 'text/markdown' },
      (href, { name }) => {
        if (!source.guides.some((g) => g.name === name)) throw new Error(`There's no guide called ${name}.`)
        return markdown(href.href, source.guideEntry(name))
      }
    )
  }

  // The workflow, as a resource an agent can read for itself, and as a prompt a person picks
  server.registerResource(
    'workflow',
    uri.workflow,
    {
      title: 'Workflow',
      description: 'How to build UI with the design system: what to read, the rules to keep and how to check the result. Read it before building.',
      mimeType: 'text/markdown',
    },
    (href) => markdown(href.href, workflow())
  )


  server.registerPrompt(
    'build-with-common-origin',
    {
      title: 'Build with Common Origin',
      description: 'How to build UI with the design system: what to read, the rules to keep and how to check the result.',
      argsSchema: { task: z.string().optional().describe('What to build or change') },
    },
    ({ task }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: task ? `${workflow()}\n\n## The task\n\n${task}` : workflow(),
          },
        },
      ],
    })
  )

  return server
}

module.exports = { createServer, uri }
