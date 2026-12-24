import type { ComponentDocumentation } from '@/lib/docgen/types'
import { SearchField } from './SearchField'
import { Stack } from '../../atoms/Stack/Stack'
import { Typography } from '../../atoms/Typography/Typography'
import { useEffect, useState } from 'react'
import type { Suggestion } from './SearchField'

export const searchFieldDocs: ComponentDocumentation = {
  id: 'search-field',
  name: 'SearchField',
  description: 'A search input with autocomplete, suggestions, and recent searches. Includes full keyboard navigation support.',
  category: 'Inputs',
  tier: 'Molecule',
  whenToUse: "for search, with suggestions and recent searches as the user types.",
  whenNotToUse: "for a plain text value (use TextField) or a message to an agent (use AgentInput).",
  related: ["TextField", "Dropdown"],
  layout: {
    margin: 'none',
    width: 'fills',
  },
  
  props: [
    {
      name: 'value',
      type: 'string',
      required: true,
      description: 'Current search value (controlled component)'
    },
    {
      name: 'onChange',
      type: '(value: string) => void',
      required: true,
      description: 'Called on every keystroke with the new value. It isn\'t debounced, so debounce your own handler if a search is costly.'
    },
    {
      name: 'suggestions',
      type: 'Suggestion[]',
      required: false,
      description: 'Array of suggestion objects to display when user types. Each suggestion has id, label, optional description and category.'
    },
    {
      name: 'showRecentSearches',
      type: 'boolean',
      required: false,
      default: 'true',
      description: 'Whether to show recent searches when input is empty'
    },
    {
      name: 'recentSearches',
      type: 'string[]',
      required: false,
      description: 'Array of recent search terms to display when input is empty'
    },
    {
      name: 'onSuggestionSelect',
      type: '(suggestion: Suggestion | string) => void',
      required: false,
      description: 'Callback when a suggestion or recent search is selected. Receives either a Suggestion object or string.'
    },
    {
      name: 'onClearRecentSearches',
      type: '() => void',
      required: false,
      description: 'Callback to clear recent searches. When provided, shows "Clear recent searches" button.'
    },
    {
      name: 'debounceMs',
      type: 'number',
      required: false,
      description: 'Deprecated, and removed in the next major version. It has no effect: onChange fires on every keystroke, so debounce your own handler (see the Debounced Search example).'
    },
    {
      name: 'placeholder',
      type: 'string',
      required: false,
      default: '"Search..."',
      description: 'Placeholder text shown when input is empty'
    },
    {
      name: 'disabled',
      type: 'boolean',
      required: false,
      default: 'false',
      description: 'Whether the search field is disabled'
    },
    {
      name: 'loading',
      type: 'boolean',
      required: false,
      default: 'false',
      description: 'Whether to show loading indicator (refresh icon)'
    },
    {
      name: 'aria-label',
      type: 'string',
      required: false,
      default: '"Search"',
      description: 'Names the field for screen readers. SearchField has no visible label: for one, give visible text an id and pass aria-labelledby, which goes to the input with the other input attributes.'
    },
    {
      name: 'data-testid',
      type: 'string',
      required: false,
      description: 'Test identifier for automated testing'
    }
  ],
  
  tokens: [
    'semantic.size.menu.maxHeight',
    'semantic.layer.dropdown',
    'semantic.space.200',
    'semantic.space.300',
    'semantic.surface.overlay',
    'semantic.color.fill.muted',
    'semantic.color.fill.accent-muted',
    'semantic.color.border.default',
    'semantic.color.border.accent',
    'semantic.color.border.input-hover',
    'semantic.color.border.focus',
    'semantic.color.text.default',
    'semantic.color.text.muted',
    'semantic.color.text.disabled',
    'semantic.color.text.accent',
    'semantic.color.icon.muted',
    'semantic.color.icon.default',
    'semantic.border.width.thin',
    'semantic.border.width.thick',
    'semantic.radius.sm',
    'semantic.radius.md',
    'semantic.typography.body',
    'semantic.typography.caption',
    'component.searchField.sectionHeader.typography',
    'semantic.typography.small',
    'semantic.elevation.floating',
    // Motion
    'semantic.motion.transition.feedback',
    'semantic.motion.duration.moderate',
    'semantic.motion.easing.standard',
    // Input box, shared with the text inputs
    'component.input.default.backgroundColor',
    'component.input.default.borderColor',
    'semantic.size.control.lg', // Minimum height (decision 0034)
    'component.input.default.borderRadius',
    'semantic.radius.sm',
    'component.input.default.borderWidth',
    'component.input.hover.borderColor',
    'component.input.focus.borderColor',
    'component.input.focus.outline',
    'semantic.border.focusOffset',
    'component.input.disabled.backgroundColor',
    'component.input.disabled.borderColor',
    'semantic.space.100',
  ],
  
  examples: [
    {
      name: 'Basic Search with Suggestions',
      description: 'Search field with autocomplete suggestions showing label and description',
      code: `const [search, setSearch] = useState('')
const suggestions = [
  { id: '1', label: 'Apple', description: 'A sweet fruit', category: 'Fruit' },
  { id: '2', label: 'Banana', description: 'A yellow fruit', category: 'Fruit' },
  { id: '3', label: 'Carrot', description: 'A root vegetable', category: 'Vegetable' }
]

<SearchField
  value={search}
  onChange={setSearch}
  suggestions={suggestions}
  onSuggestionSelect={(item) => {
    console.log('Selected:', item)
  }}
/>`,
      renderComponent: () => {
        const BasicUsageExample = () => {
          const [search, setSearch] = useState('')
          const suggestions: Suggestion[] = [
            { id: '1', label: 'Apple', description: 'A sweet fruit', category: 'Fruit' },
            { id: '2', label: 'Banana', description: 'A yellow fruit', category: 'Fruit' },
            { id: '3', label: 'Carrot', description: 'A root vegetable', category: 'Vegetable' }
          ]
          
          return (
            <SearchField
              value={search}
              onChange={setSearch}
              suggestions={suggestions}
              onSuggestionSelect={(item) => {
                if (typeof item === 'string') {
                  setSearch(item)
                } else {
                  setSearch(item.label)
                }
              }}
            />
          )
        }
        return <BasicUsageExample />
      }
    },
    {
      name: 'Recent Searches',
      description: 'Showing recent search history when input is empty',
      code: `const [search, setSearch] = useState('')
const recentSearches = ['coffee', 'tea', 'chocolate']

<SearchField
  value={search}
  onChange={setSearch}
  recentSearches={recentSearches}
  showRecentSearches={true}
  onClearRecentSearches={() => {
    // Clear recent searches from storage
  }}
/>`,
      renderComponent: () => {
        const RecentSearchesExample = () => {
          const [search, setSearch] = useState('')
          const [recent, setRecent] = useState(['coffee', 'tea', 'chocolate'])
          
          return (
            <div>
              <Stack direction="column" gap="sm">
                <Typography variant="body">
                  Clear the search to see recent searches
                </Typography>
              </Stack>
              <SearchField
                value={search}
                onChange={setSearch}
                recentSearches={recent}
                showRecentSearches={true}
                onClearRecentSearches={() => setRecent([])}
                onSuggestionSelect={(item) => {
                  setSearch(typeof item === 'string' ? item : item.label)
                }}
              />
            </div>
          )
        }
        return <RecentSearchesExample />
      }
    },
    {
      name: 'Debounced Search with Loading',
      description: 'onChange fires on every keystroke, so debounce the costly call yourself: here the search waits 300 ms after typing stops, and shows the loading indicator while it runs.',
      code: `const [search, setSearch] = useState('')
const [loading, setLoading] = useState(false)
const [suggestions, setSuggestions] = useState([])

useEffect(() => {
  setLoading(false)
  if (search.length < 2) {
    setSuggestions([])
    return
  }
  // Wait until typing stops. A later key cancels the wait, and an answer
  // that comes back after one is ignored, so old text never wins
  let cancelled = false
  const timer = setTimeout(async () => {
    setLoading(true)
    const results = await searchProducts(search)
    if (cancelled) return
    setSuggestions(results)
    setLoading(false)
  }, 300)
  return () => {
    cancelled = true
    clearTimeout(timer)
  }
}, [search])

<SearchField
  value={search}
  onChange={setSearch}
  suggestions={suggestions}
  loading={loading}
/>`,
      renderComponent: () => {
        const DebouncedSearchExample = () => {
          const [search, setSearch] = useState('')
          const [loading, setLoading] = useState(false)
          const [suggestions, setSuggestions] = useState<Suggestion[]>([])

          useEffect(() => {
            setLoading(false)
            if (search.length < 2) {
              setSuggestions([])
              return undefined
            }
            let answer: ReturnType<typeof setTimeout> | undefined
            const timer = setTimeout(() => {
              setLoading(true)
              // Stands in for the search request
              answer = setTimeout(() => {
                setSuggestions([{ id: '1', label: `Result for "${search}"`, description: 'Search result' }])
                setLoading(false)
              }, 500)
            }, 300)
            return () => {
              clearTimeout(timer)
              if (answer) clearTimeout(answer)
            }
          }, [search])

          return (
            <div>
              <div style={{ marginBottom: '8px' }}>
                <Typography variant="caption" color="subdued">
                  Type at least 2 characters to see results
                </Typography>
              </div>
              <SearchField
                value={search}
                onChange={setSearch}
                suggestions={suggestions}
                loading={loading}
                placeholder="Search products..."
              />
            </div>
          )
        }
        return <DebouncedSearchExample />
      }
    },
    {
      name: 'Keyboard Navigation',
      description: 'Full keyboard support with arrow keys, Enter, and Escape',
      code: `<SearchField
  value={search}
  onChange={setSearch}
  suggestions={suggestions}
  onSuggestionSelect={(item) => {
    // Handle selection
  }}
/>

// Keyboard shortcuts:
// - ArrowDown: Navigate to next suggestion
// - ArrowUp: Navigate to previous suggestion  
// - Enter: Select highlighted suggestion
// - Escape: Close suggestions dropdown`,
      renderComponent: () => {
        const KeyboardNavigationExample = () => {
          const [search, setSearch] = useState('')
          const fruits: Suggestion[] = [
            { id: '1', label: 'Apple', description: 'Use arrows to navigate' },
            { id: '2', label: 'Banana', description: 'Press Enter to select' },
            { id: '3', label: 'Cherry', description: 'Press Escape to close' },
            { id: '4', label: 'Date', description: 'Fully accessible' }
          ]
          
          return (
            <div>
              <div style={{ marginBottom: '8px' }}>
                <Typography variant="caption" color="subdued">
                  Focus and use arrow keys, Enter, or Escape
                </Typography>
              </div>
              <SearchField
                value={search}
                onChange={setSearch}
                suggestions={fruits}
                onSuggestionSelect={(item) => {
                  if (typeof item !== 'string') {
                    setSearch(item.label)
                  }
                }}
              />
            </div>
          )
        }
        return <KeyboardNavigationExample />
      }
    },
    {
      name: 'Disabled State',
      description: 'Search field in disabled state',
      code: `<SearchField
  value="Cannot edit this"
  onChange={() => {}}
  disabled={true}
/>`,
      renderComponent: () => (
        <SearchField
          value="Cannot edit this"
          onChange={() => {}}
          disabled={true}
        />
      )
    }
  ],
  
  accessibility: {
    notes: [
      'Implements WAI-ARIA combobox pattern with role="combobox"',
      'Suggestions listbox has role="listbox" with individual role="option" items',
      'Suggestion items rendered using ListItem component with role="option" for consistent accessibility',
      'Uses aria-activedescendant to announce highlighted suggestion',
      'aria-expanded indicates when suggestions dropdown is open',
      'aria-autocomplete="list" indicates autocomplete behavior',
      'Clear button uses IconButton component with aria-label="Clear search" for screen readers',
      'Loading indicator announced with aria-label="Loading"',
      'Full keyboard navigation with arrow keys, Enter, and Escape',
      'Focus remains on input during keyboard navigation (aria-activedescendant pattern)',
      'Recent searches announced as "Recent Searches" section header'
    ],
    keyboardNavigation: 'ArrowDown and ArrowUp navigate suggestions, Enter selects highlighted suggestion, Escape closes dropdown',
    screenReader: 'Announces "Search combobox", suggestions count, highlighted suggestion via aria-activedescendant, and selection changes'
  },
  
  anatomy: {
    description: 'SearchField consists of an input wrapper with search icon, text input, optional loading indicator, clear button, and suggestions dropdown.',
    parts: [
      {
        name: 'Search Container',
        description: 'Root wrapper providing positioning context for absolute dropdown',
        tokens: []
      },
      {
        name: 'Input Wrapper',
        description: 'Visual container with border, padding, background, and focus states',
        tokens: [
          'component.input.default.backgroundColor',
          'component.input.default.borderWidth',
          'component.input.default.borderColor',
          'component.input.default.borderRadius',
          'semantic.radius.sm',
          'component.input.hover.borderColor',
          'component.input.focus.borderColor',
          'component.input.focus.outline',
          'semantic.border.focusOffset',
          'component.input.disabled.backgroundColor',
          'component.input.disabled.borderColor',
          'semantic.size.control.lg',
          'semantic.space.inset.md',
          'semantic.motion.duration.moderate',
          'semantic.motion.easing.standard'
        ]
      },
      {
        name: 'Search Icon',
        description: 'Leading search icon (decorative, aria-hidden)',
        tokens: ['semantic.color.icon.muted']
      },
      {
        name: 'Text Input',
        description: 'Input element with combobox role and ARIA attributes',
        tokens: [
          'semantic.typography.body',
          'semantic.color.text.default'
        ]
      },
      {
        name: 'Loading Indicator',
        description: 'Optional refresh icon shown during async operations',
        tokens: ['semantic.color.icon.muted']
      },
      {
        name: 'Clear Button',
        description: 'IconButton component with "naked" variant to clear search value',
        tokens: []
      },
      {
        name: 'Suggestions Listbox',
        description: 'Dropdown container with scrollable list of suggestions',
        tokens: [
          'semantic.surface.overlay',
          'semantic.color.border.default',
          'semantic.radius.md',
          'semantic.elevation.floating'
        ]
      },
      {
        name: 'Suggestion Item',
        description: 'ListItem component with role="option", showing primary text and optional secondary description. The highlighted (keyboard-focused) suggestion is grey, background.surface, not the light-blue selected treatment (decision 0029).',
        tokens: []
      },
      {
        name: 'Recent Searches Section',
        description: 'Header and items for recent search history',
        tokens: [
          'semantic.color.text.muted',
          'component.searchField.sectionHeader.typography',
        ]
      }
    ]
  }
}
