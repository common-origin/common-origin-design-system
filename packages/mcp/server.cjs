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
  // The skill's workflow, with the files it names mapped to what this server serves
  const workflow = () =>
    [
      `This MCP server serves the files the workflow below names, from the installed @common-origin/design-system ${source.version}: \`COMPONENTS.md\` is list_components or ${uri.components}, a component's entry is get_component, \`TOKENS.md\` is ${uri.tokens}, a token category's entry is get_tokens, and search_guidance finds both.`,
      source.skill(),
    ].join('\n\n')
  const server = new McpServer(
    { name: 'common-origin', title: 'Common Origin design system', version },
    {
      instructions: `Guidance for building UI with @common-origin/design-system ${source.version}, the version this project has installed. Before building UI, read the ${uri.workflow} resource and follow it. Before choosing a component, read its entry with get_component; before choosing a token, read its category with get_tokens.`,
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

  server.registerTool(
    'search_guidance',
    {
      title: 'Search the guidance',
      description:
        "Finds components and tokens whose guidance matches a need, such as 'confirm before deleting' or 'space between sections'. Then read a component with get_component, or a token's category with get_tokens.",
      inputSchema: { query: z.string().min(1).describe('What the UI needs, in a few words') },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    ({ query }) => {
      const found = source.search(query)
      if (!found.components.length && !found.tokens.length) {
        return text(`Nothing in the guidance matches "${query}". Try other words, or list_components.`)
      }
      const parts = []
      if (found.components.length) {
        parts.push(['## Components', ...found.components.map((c) => `- ${c.name} (${c.group}): use it ${c.whenToUse} Don't use it ${c.whenNotToUse}`)].join('\n'))
      }
      if (found.tokens.length) {
        parts.push(['## Tokens', ...found.tokens.map((t) => `- \`${t.name}\` (\`${t.cssVariable}\`, ${t.category}): ${t.use}`)].join('\n'))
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
