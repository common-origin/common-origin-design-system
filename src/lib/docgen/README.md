# Component documentation types

`types.ts` defines `ComponentDocumentation`, the shape of every component's `.docs.tsx` file. The docs site (`pages/components.tsx`) renders these objects after `src/lib/componentsData.ts` registers them.

Descriptions, tokens, examples, accessibility, anatomy and the agent guidance (`whenToUse`, `whenNotToUse`, `related`) are written by hand in each `.docs.tsx`. Each prop's type and whether it's required come from the TypeScript source: `npm run build:components` reads them, checks them against the docs, and writes the component manifest (`components.json` and `COMPONENTS.md`, decision 0066), which the docs site's prop tables read. When you change a component's props, update its `.docs.tsx` and rebuild the manifest in the same change.

## Adding docs for a component

The full requirements for each section are in [DOCUMENTATION_STANDARDS.md](../../../.github/DOCUMENTATION_STANDARDS.md).


1. Create `Name.docs.tsx` next to the component, exporting a `ComponentDocumentation`:

   ```tsx
   import { ComponentDocumentation } from '../../../lib/docgen/types'
   import { Name } from './Name'

   export const nameDocs: ComponentDocumentation = {
     id: 'name',            // kebab-case; used in the docs-site URL
     name: 'Name',
     description: '…',
     category: 'Inputs',    // the docs-site group, by purpose: one of COMPONENT_GROUPS in src/lib/componentGroups.ts (decision 0057)
     tier: 'Molecule',      // the folder it's in: 'Atom', 'Molecule', 'Organism' or 'Layout'
     parentId: 'parent-id', // optional: lists the page straight after its parent, in the parent's group, e.g. ListItem after List
     whenToUse: 'for …',    // finishes "Use it…": the job it does (decision 0066)
     whenNotToUse: 'for … (use Other).', // where it's the wrong choice, naming the alternative
     related: ['Other'],    // names of related components with docs pages
     props: [/* every public prop: name, type, required, default and what it does */],
     tokens: [/* exact token paths the component uses */],
     examples: [/* at least three, starting with basic usage: code plus renderComponent */],
     accessibility: { notes: [/* … */] },
     anatomy: { description: '…', parts: [/* … */] }
   }
   ```

2. Register it in `src/lib/componentsData.ts`: import it, and add it to `componentDocs`.
3. Run `npm run build:components` and commit `components.json`, `COMPONENTS.md`, `components/` and `src/lib/componentProps.json`.
