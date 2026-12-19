import Head from 'next/head'
import { Button, Checkbox, IconButton, List, ListItem, Menu, MenuItem, SearchField, Stack, TabBar } from '../../src/components'
import { DensityPreview } from '../../src/page-components/DensityPreview'

// Test fixture for e2e/density.spec.ts (#191): both density contexts side by side, a default
// region nested inside a compact one and a compact region inside a default one, a Button outside
// every region, and in each context a list row, a two-line row, a Checkbox row, tabs, a search
// field and a menu on the one height scale (decision 0061). Not part of the docs navigation, and
// not indexed.
export default function DensityFixture() {
  return (
    <>
      <Head>
        <title>Density fixture</title>
        <meta name="robots" content="noindex" />
      </Head>
      <main style={{ padding: 24 }}>
        <Stack direction="column" gap="lg">
          <div data-outside>
            <Button size="medium" variant="secondary">Outside</Button>
          </div>
          <Stack direction="row" gap="lg" alignItems="flex-start">
            <DensityPreview density="compact" />
            <DensityPreview density="default" />
          </Stack>
          <Stack direction="row" gap="lg" alignItems="flex-start">
            {(['compact', 'default'] as const).map((density) => (
              <div key={density} data-co-density={density} data-rows={density} style={{ width: 320 }}>
                <List>
                  <ListItem primary="Groceries" data-testid="row-list" />
                </List>
                <List>
                  <ListItem primary="Corner Store" secondary="7 November" data-testid="row-two-line" />
                </List>
                {/* One height scale (decision 0061): a Checkbox row, tabs, a search field and a menu */}
                <Checkbox label={`Remember me ${density}`} />
                <TabBar tabs={[{ id: 'a', label: 'One' }, { id: 'b', label: 'Two' }]} activeTab="a" onTabChange={() => {}} />
                <SearchField value="" onChange={() => {}} placeholder={`Search ${density}`} />
                <Menu trigger={<Button size="small" variant="secondary">{`Actions ${density}`}</Button>}>
                  <MenuItem onSelect={() => {}}>Rename</MenuItem>
                </Menu>
              </div>
            ))}
          </Stack>
          <div data-co-density="compact">
            <div data-co-density="default" data-nested-reset>
              <Button size="medium" variant="secondary">Nested default</Button>
            </div>
          </div>
          {/* compact inside default: compact's values reach everything inside it */}
          <div data-co-density="default">
            <div data-co-density="compact" data-nested-compact>
              <IconButton variant="secondary" size="small" iconName="search" aria-label="Nested search" />
            </div>
          </div>
        </Stack>
      </main>
    </>
  )
}
