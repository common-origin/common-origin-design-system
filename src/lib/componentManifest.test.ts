/**
 * @jest-environment node
 */
// The component manifest (decision 0066): components.json and COMPONENTS.md are generated from
// the component source and the docs, and ship in the package for agents.
import fs from 'fs'
import path from 'path'
import { componentDocs } from './componentsData'

/* eslint-disable @typescript-eslint/no-require-imports -- the manifest scripts are CommonJS run by Node */
const { extractProps } = require('../../scripts/component-manifest/extractProps.cjs')
const { buildManifest, problems, agentFiles, propsById, PROPS_FILE, COMPONENT_DIR } = require('../../scripts/component-manifest/manifest.cjs')
/* eslint-enable @typescript-eslint/no-require-imports */

const root = path.join(__dirname, '../..')
const sources = extractProps(root)

describe('component manifest', () => {
  it('finds no disagreement between the docs and the source', () => {
    // Each line names the component and the prop or field to fix
    expect(problems(componentDocs, sources)).toEqual([])
  })

  it('documents every exported component', () => {
    const documented = new Set(componentDocs.map((doc) => doc.component || doc.name))
    // Parts documented on another component's page, and internal building blocks
    const elsewhere = ['MenuItem', 'MenuItemRadio', 'MenuItemCheckbox', 'MenuGroup', 'MenuDivider', 'StyledInputBase', 'StyledTextAreaBase']
    const undocumented = Object.keys(sources).filter((name) => !documented.has(name) && !elsewhere.includes(name))
    expect(undocumented).toEqual([])
  })

  it('keeps a long union under its alias name', () => {
    const icon = sources.Icon.props.find((p: { name: string }) => p.name === 'name')
    expect(icon.type).toBe('IconName')
  })

  it('takes prop types from the source, not the docs', () => {
    const manifest = buildManifest(componentDocs, sources)
    const badge = manifest.components.find((c: { name: string }) => c.name === 'Badge')
    const variant = badge.props.find((p: { name: string }) => p.name === 'variant')
    expect(variant.type).toBe('"default" | "accent"')
  })

  it('is up to date: run npm run build:components and commit the result', () => {
    const manifest = buildManifest(componentDocs, sources)
    const committed = JSON.parse(fs.readFileSync(path.join(root, 'components.json'), 'utf8'))
    expect(committed).toEqual(JSON.parse(JSON.stringify(manifest)))
    const files = agentFiles(manifest)
    for (const [file, content] of Object.entries(files)) {
      expect(fs.readFileSync(path.join(root, file), 'utf8')).toBe(content)
    }
    // No file is left from a component that was renamed or removed
    const written = fs.readdirSync(path.join(root, COMPONENT_DIR)).filter((name) => name.endsWith('.md')).map((name) => `${COMPONENT_DIR}/${name}`)
    expect(written.sort()).toEqual(Object.keys(files).filter((file) => file.startsWith(`${COMPONENT_DIR}/`)).sort())
    const props = JSON.parse(fs.readFileSync(path.join(root, PROPS_FILE), 'utf8'))
    expect(props).toEqual(JSON.parse(JSON.stringify(propsById(manifest))))
  })
})
