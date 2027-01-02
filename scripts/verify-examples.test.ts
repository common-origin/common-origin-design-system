/**
 * @jest-environment node
 */
// The check that docs examples compile (#491): each kind of mistake is caught, in each way the
// docs write an example. `npm run verify:examples` runs it on the real ones.

/* eslint-disable @typescript-eslint/no-require-imports */
const { checkExamples } = require('./verify-examples.cjs')
/* eslint-enable @typescript-eslint/no-require-imports */

type Problem = { name: string; line: number; message: string }

const good = {
  jsx: `<Stack gap="md">\n  <Button variant="primary" onClick={save}>Save</Button>\n</Stack>`,
  'jsx siblings': `{/* A comment */}\n<Button variant="primary">A</Button>\n\n<Button variant="primary">B</Button>`,
  'declarations, then jsx': `const [open, setOpen] = useState(false)\n\n<Modal isOpen={open} onClose={() => setOpen(false)} title="Hi">Hi</Modal>`,
  'a body with a return': `const [on, setOn] = React.useState(false)\nreturn (\n  <FilterChip selected={on} onClick={() => setOn(!on)}>On</FilterChip>\n)`,
  'a module': `import { Button } from '@common-origin/design-system'\n\nexport const Save = () => <Button variant="primary">Save</Button>`,
  'a module that declares a name the DOM also has': `import { Button } from '@common-origin/design-system'\n\nconst open = true\nconst { name } = { name: 'Save' }\nexport const Save = () => <Button variant="primary" disabled={open}>{name}</Button>`,
}
const bad: Record<string, { code: string; line: number; message: RegExp }> = {
  'an icon that does not exist': { code: `<IconButton\n  variant="naked"\n  iconName="plus"\n  aria-label="Add"\n/>`, line: 3, message: /"plus"/ },
  'a prop that does not exist': { code: `<Stack gap="md" style={{ height: 80 }}>A</Stack>`, line: 1, message: /'style' does not exist/ },
  'a value a prop does not take': { code: `<Typography variant="body2">A</Typography>`, line: 1, message: /"body2"/ },
  'a missing required prop': { code: `<IconButton variant="naked" iconName="add" />`, line: 1, message: /aria-label/ },
  'a component that does not exist': { code: `<Stack>\n  <Accordion />\n</Stack>`, line: 2, message: /Accordion/ },
  'an import the package does not export': { code: `import { Nope } from '@common-origin/design-system'\n\nexport const a = Nope`, line: 1, message: /Nope/ },
  'an abbreviation that is not code': { code: `<Checkbox label="A" onChange={…} />`, line: 1, message: /Invalid character/ },
  'a mistake after declarations': { code: `const [open] = useState(false)\n\n<Modal isOpen={open} onClose={close} title="Hi" nope>Hi</Modal>`, line: 3, message: /nope/ },
}

describe('verify-examples', () => {
  let problems: Problem[]
  beforeAll(() => {
    // One program for all of them: compiling the package's types is the slow part
    const examples = [
      ...Object.entries(good).map(([name, code]) => ({ component: 'Test', name, code })),
      ...Object.entries(bad).map(([name, { code }]) => ({ component: 'Test', name, code })),
    ]
    problems = checkExamples(examples)
  }, 60_000)

  it.each(Object.keys(good))('accepts %s', name => {
    expect(problems.filter(problem => problem.name === name)).toEqual([])
  })

  it.each(Object.entries(bad))('reports %s, with its line', (name, { line, message }) => {
    const found = problems.filter(problem => problem.name === name)
    expect(found.map(problem => problem.message).join('\n')).toMatch(message)
    expect(found.map(problem => problem.line)).toContain(line)
  })
})
