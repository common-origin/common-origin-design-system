/**
 * @jest-environment node
 */
// The component manifest (decision 0066): components.json and COMPONENTS.md are generated from
// the component source and the docs, and ship in the package for agents.
import fs from 'fs'
import path from 'path'
import { componentDocs } from './componentsData'
import { iconSet } from '../types/iconSet'

/* eslint-disable @typescript-eslint/no-require-imports -- the manifest scripts are CommonJS run by Node */
const { extractProps } = require('../../scripts/component-manifest/extractProps.cjs')
const { buildManifest, problems, agentFiles, propsById, PROPS_FILE, COMPONENT_DIR, NO_ALTERNATIVE } = require('../../scripts/component-manifest/manifest.cjs')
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

  it('lists exceptions only for components that have a docs page', () => {
    const pages = new Set(componentDocs.map((doc) => doc.name))
    expect(Object.keys(NO_ALTERNATIVE).filter((name) => !pages.has(name))).toEqual([])
  })

  it('reads literal defaults from the code, through forwardRef and a named function', () => {
    expect(sources.Button.defaults.size).toBe('large')
    expect(sources.AgentInput.defaults.placeholder).toBe('Ask a question')
  })

  describe('problems()', () => {
    // A small docs page and source, so each check can be broken on purpose
    const page = (overrides = {}) => ({
      id: 'thing',
      name: 'Thing',
      whenToUse: 'for a thing.',
      whenNotToUse: 'for another thing (use Other).',
      related: ['Other'],
      layout: { margin: 'none', width: 'fills' },
      props: [{ name: 'size', type: "'small' | 'large'", required: false, default: "'large'", description: '' }],
      ...overrides,
    })
    const layout = { margin: 'none', width: 'hugs' }
    const other = { id: 'other', name: 'Other', whenToUse: 'for x.', whenNotToUse: 'for y (use Thing).', related: ['Thing'], layout, props: [] }
    const source = {
      Thing: { props: [{ name: 'size', type: "'small' | 'large'", required: false }], accepts: ['size'], defaults: { size: 'large' } },
      Other: { props: [], accepts: [], defaults: {} },
    }

    it('passes a page that agrees with its source', () => {
      expect(problems([page(), other], source)).toEqual([])
    })

    it('fails a documented default that the code contradicts', () => {
      const docs = [page({ props: [{ name: 'size', type: "'small' | 'large'", required: false, default: 'small', description: '' }] }), other]
      expect(problems(docs, source)).toEqual(['Thing (thing): prop `size` defaults to `large` in the code but is documented as `small`'])
    })

    it('fails a page with no layout, or a blank part of one', () => {
      expect(problems([page({ layout: undefined }), other], source)).toEqual([
        'Thing (thing): `layout.margin` is missing',
        'Thing (thing): `layout.width` is missing',
      ])
      expect(problems([page({ layout: { margin: ' ', width: 'fills' } }), other], source)).toEqual(['Thing (thing): `layout.margin` is missing'])
    })

    it('fails an exception once its component names an alternative', () => {
      const ai = { id: 'ai-label', name: 'AILabel', whenToUse: 'for x.', whenNotToUse: 'for y (use Thing).', related: ['Thing'], layout, props: [] }
      const withAi = { ...source, AILabel: { props: [], accepts: [], defaults: {} } }
      expect(problems([page(), other, ai], withAi)).toEqual([
        'AILabel: its `whenNotToUse` now names an alternative, so remove it from NO_ALTERNATIVE',
      ])
    })

    it('fails a whenNotToUse that names no other component', () => {
      expect(problems([page({ whenNotToUse: 'for another thing.' }), other], source)).toEqual([
        'Thing (thing): `whenNotToUse` names no other component as the alternative',
      ])
    })
  })

  it('lists every icon name that Icon draws, in Icon\'s entry', () => {
    const manifest = buildManifest(componentDocs, sources)
    const names = Object.keys(iconSet).sort()
    expect(manifest.icons.map((i: { name: string }) => i.name).sort()).toEqual(names)
    const entry = agentFiles(manifest)[`${COMPONENT_DIR}/Icon.md`]
    expect(names.filter((name) => !entry.includes(`| \`${name}\` |`))).toEqual([])
    expect(agentFiles(manifest)[`${COMPONENT_DIR}/Button.md`]).toContain('[`IconName`](Icon.md#icon-names)')
  })

  it('says which element a component passes its other attributes to (#458)', () => {
    expect(sources.Checkbox.element).toBe('input')
    expect(sources.Container.element).toBe('div')
    const files = agentFiles(buildManifest(componentDocs, sources))
    expect(files[`${COMPONENT_DIR}/Checkbox.md`]).toContain('any other attribute of `<input>`, such as `aria-label`, is passed to the `<input>` it renders')
    // A row the docs write wins over the element the types give
    expect(files[`${COMPONENT_DIR}/Container.md`]).toContain('Other props (`React.HTMLAttributes<HTMLDivElement>`)')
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
