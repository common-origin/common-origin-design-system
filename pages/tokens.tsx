import Head from 'next/head'
import Link from 'next/link'
import { darkModeGuide } from '../src/lib/docgen/darkModeGuide'
import { typographyGuide } from '../src/lib/docgen/typographyGuide'
import styled from 'styled-components'
import { Fragment } from 'react'
import { useRouter } from 'next/router'
import { useRouterReady } from '../src/page-components/useRouterReady'
import { DocsSidebar } from '../src/page-components/DocsSidebar'
import {
  Avatar,
  Box,
  Breadcrumbs,
  Container,
  Icon,
  Layout,
  Navigation,
  Typography,
  Stack,
  Chip,
} from '../src/page-components'
import tokens from '@/styles/tokens.json'
// Styles read the CSS-variable mirror, so the page follows the theme (#360); `tokens` is the data it lists
import styleTokens from '@/lib/cssTokens'
import darkTokens from '@/styles/tokens.theme-dark.json'
import phoneTokens from '@/styles/tokens.screen-phone.json'
import { textStyle, type TextStyleName } from '@/lib/styleUtils'
import semanticSource from '@/tokens/semantic/index.json'
import { measure } from '@/tokens/pairings'

// The token source carries each token's description, deprecation and pairings (decision 0033,
// #203). The page shows every semantic token with its description, any deprecation with its
// replacement, and a colour's pairings with their contrast, computed from the tokens in each theme.
type SourceNode = { [key: string]: SourceNode | string | undefined }
const sourceAt = (path: string) =>
  path.split('.').reduce<SourceNode | undefined>((node, key) => node?.[key] as SourceNode | undefined, semanticSource as unknown as SourceNode)
/** The tokens of a group, without nested groups */
const ownTokens = (group: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(group).filter(([, value]) => typeof value === 'string'))

type PairingRow = { on: string; floor: number; light: number; dark: number }
const pairingsByToken = (() => {
  const light = measure(tokens)
  const dark = measure(darkTokens)
  const byToken = new Map<string, PairingRow[]>()
  light.forEach((pairing, i) => {
    const row = { on: pairing.on, floor: pairing.floor, light: pairing.ratio, dark: dark[i].ratio }
    byToken.set(pairing.token, [...(byToken.get(pairing.token) ?? []), row])
  })
  return byToken
})()
const shortName = (path: string) => path.replace(/^semantic\./, '')
const ratio = (value: number) => `${value.toFixed(2)}:1`

const { base: { breakpoint }, semantic: { color, border } } = styleTokens

const TokensLayout = styled.div`
  display: flex;
  min-height: 100vh;

  /* Narrow screens: the sidebar's Sheet button sits above the content */
  @media (max-width: ${breakpoint.md}) {
    flex-direction: column;
  }
`

const MainContent = styled.main`
  flex: 1;
  padding: ${tokens.semantic.space[600]};
  overflow-x: auto;
  
  @media (max-width: ${breakpoint.md}) {
    padding: ${tokens.semantic.space[400]};
  }
`

const TokenTable = styled.table`
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  margin-top: ${tokens.semantic.space[400]};
  border-radius: ${tokens.base.border.radius[3]};
  overflow: hidden;
  border: ${border.default};
  background-color: transparent;
`

const TableHeader = styled.th`
  background-color: ${styleTokens.semantic.surface.base};
  border-bottom: ${border.default};
  padding: ${tokens.semantic.space[300]};
  text-align: left;
  font: ${tokens.semantic.typography.labelMedium};
  color: ${color.text.default};
  
  &:not(:last-child) {
    border-right: ${border.default};
  }
  
  @media (max-width: ${breakpoint.md}) {
    padding: ${tokens.semantic.space[200]};
    font: ${tokens.semantic.typography.labelMedium};
  }
`

const TableRow = styled.tr`
  &:not(:last-child) td {
    border-bottom: ${border.default};
  }
`

const TableCell = styled.td`
  padding: ${tokens.semantic.space[300]};
  vertical-align: top;
  
  &:not(:last-child) {
    border-right: ${border.default};
  }
  
  @media (max-width: ${breakpoint.md}) {
    padding: ${tokens.semantic.space[200]};
  }
`

const TokenValue = styled.span`
  font: ${tokens.semantic.typography.caption};
  color: ${color.text.muted};
`

const ColorSwatch = styled.div<{ $color: string }>`
  width: 40px;
  height: 40px;
  background-color: ${props => props.$color};
  border: ${border.default};
  border-radius: ${tokens.base.border.radius[2]};
  display: inline-block;
  margin-right: ${tokens.semantic.space[200]};
  vertical-align: middle;
  box-shadow: ${styleTokens.base.shadow[1]};
  
  @media (max-width: ${breakpoint.md}) {
    width: 32px;
    height: 32px;
  }
`

// A swatch in one theme (#360): a small ground in that theme's raised surface, with the token's own
// CSS variable on it, so translucent fills show as they render in that theme
const ThemedSwatchGround = styled.div`
  display: inline-flex;
  align-items: center;
  padding: ${tokens.semantic.space[100]};
  border-radius: ${tokens.base.border.radius[2]};
  background-color: var(--co-semantic-surface-raised);
  border: ${border.default};
`

const ThemeValue = styled.div`
  display: flex;
  align-items: center;
  gap: ${tokens.semantic.space[200]};
`

const darkValueAt = (path: string): string | undefined => {
  const value = path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown> | undefined)?.[key], darkTokens)
  return typeof value === 'string' ? value : undefined
}

const ThemedColor = ({ theme, path, value }: { theme: 'light' | 'dark'; path: string; value?: string }) => (
  <ThemeValue>
    <ThemedSwatchGround data-co-theme={theme}>
      <ColorSwatch $color={`var(--co-${path.replace(/\./g, '-')})`} style={{ marginRight: 0 }} />
    </ThemedSwatchGround>
    <TokenValue>{value ?? '—'}</TokenValue>
  </ThemeValue>
)

const PairingTable = styled.table`
  border-collapse: collapse;
  margin-top: ${tokens.semantic.space[100]};
  font: ${tokens.semantic.typography.caption};
  color: ${color.text.muted};

  caption {
    text-align: left;
    padding-bottom: ${tokens.semantic.space[100]};
  }

  th,
  td {
    text-align: left;
    padding: 0 ${tokens.semantic.space[300]} 0 0;
    font: ${tokens.semantic.typography.caption};
  }

  /* The token table's row borders reach any td inside it; this outweighs that selector */
  &&& th,
  &&& td {
    border: none;
  }

  th {
    font-weight: ${tokens.semantic.fontWeight.medium};
  }

  td {
    font-variant-numeric: tabular-nums;
  }
`

/**
 * A token's notes from the source: its description, any deprecation with its replacement, and for
 * a colour, what it pairs with and the contrast in each theme
 */
const TokenNotes = ({ path }: { path: string }) => {
  const source = sourceAt(path)
  const description = source?.$description
  const deprecated = source?.$deprecated
  const extensions = (source?.$extensions as SourceNode | undefined)?.['studio.commonorigin'] as SourceNode | undefined
  const replacedBy = extensions?.replacedBy
  const pairs = pairingsByToken.get(path)
  return (
    <Stack direction="column" gap="xs">
      {typeof description === 'string' && <TokenValue>{description}</TokenValue>}
      {deprecated !== undefined && (
        <TokenValue>
          <strong>Deprecated.</strong> {typeof deprecated === 'string' ? deprecated : ''}
          {typeof replacedBy === 'string' && <> Use <code>{shortName(replacedBy)}</code>.</>}
        </TokenValue>
      )}
      {pairs && (
        <PairingTable>
          <caption>Pairs with, at {pairs[0].floor}:1 or more</caption>
          <thead>
            <tr>
              <th scope="col">On</th>
              <th scope="col">Light</th>
              <th scope="col">Dark</th>
            </tr>
          </thead>
          <tbody>
            {pairs.map((pair) => (
              <tr key={pair.on}>
                <th scope="row"><code>{shortName(pair.on)}</code></th>
                <td>{ratio(pair.light)}</td>
                <td>{ratio(pair.dark)}</td>
              </tr>
            ))}
          </tbody>
        </PairingTable>
      )}
    </Stack>
  )
}

const SpacingSwatch = styled.div<{ $size: string }>`
  width: ${props => props.$size};
  height: ${tokens.semantic.space[400]};
  background-color: ${color.fill.accent};
  border-radius: ${tokens.base.border.radius[1]};
  display: inline-block;
  margin-right: ${tokens.semantic.space[200]};
  vertical-align: middle;
  box-shadow: ${styleTokens.base.shadow[1]};
`

// The whole style, with its letter spacing, from the CSS variables: it changes size on phones, as in a product
const FontSample = styled.div<{ $style: TextStyleName }>`
  ${props => textStyle(props.$style)}
  margin: ${tokens.semantic.space[100]} 0;
  color: ${color.text.default};
`

const BorderSample = styled.div<{ $border: string }>`
  border: ${props => props.$border};
  padding: ${tokens.semantic.space[200]};
  border-radius: ${tokens.base.border.radius[2]};
  background-color: ${styleTokens.semantic.surface.raised};
  display: inline-block;
  margin-right: ${tokens.semantic.space[200]};
  min-width: 100px;
  text-align: center;
  font: ${tokens.semantic.typography.caption};
  color: ${color.text.muted};
`

const BorderRadiusSample = styled.div<{ $radius: string }>`
  border: ${border.default};
  padding: ${tokens.semantic.space[200]};
  border-radius: ${props => props.$radius};
  background-color: ${styleTokens.semantic.surface.raised};
  display: inline-block;
  margin-right: ${tokens.semantic.space[200]};
  min-width: 60px;
  min-height: 60px;
  text-align: center;
  font: ${tokens.semantic.typography.caption};
  color: ${color.text.muted};
  display: flex;
  align-items: center;
  justify-content: center;
`

const ShadowSample = styled.div<{ $shadow: string }>`
  box-shadow: ${props => props.$shadow};
  padding: ${tokens.semantic.space[300]};
  border-radius: ${tokens.base.border.radius[2]};
  background-color: ${styleTokens.semantic.surface.raised};
  display: inline-block;
  margin-right: ${tokens.semantic.space[200]};
  min-width: 100px;
  text-align: center;
  font: ${tokens.semantic.typography.caption};
  color: ${color.text.muted};
`

const ElevationSample = styled.div<{ $elevation: string }>`
  box-shadow: ${props => props.$elevation};
  padding: ${tokens.semantic.space[400]};
  border-radius: ${tokens.semantic.radius.md};
  background-color: ${styleTokens.semantic.surface.raised};
  display: inline-block;
  margin-right: ${tokens.semantic.space[200]};
  min-width: 80px;
  min-height: 60px;
  text-align: center;
  font: ${tokens.semantic.typography.caption};
  color: ${color.text.muted};
  display: flex;
  align-items: center;
  justify-content: center;
`

const MotionSample = styled.div<{ $transition: string }>`
  transition: ${props => props.$transition};
  padding: ${tokens.semantic.space[200]};
  border-radius: ${tokens.base.border.radius[2]};
  background-color: ${color.fill.accent};
  color: ${color.text['on-fill']};
  display: inline-block;
  margin-right: ${tokens.semantic.space[200]};
  cursor: pointer;
  font: ${tokens.semantic.typography.caption};
  
  &:hover {
    transform: translateY(-2px);
    background-color: ${color.fill['accent-hover']};
  }
`

const AvatarSizeSample = styled.div<{ $size: string }>`
  width: ${props => props.$size};
  height: ${props => props.$size};
  background-color: ${color.fill.accent};
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-right: ${tokens.semantic.space[200]};
  vertical-align: middle;
  box-shadow: ${styleTokens.base.shadow[1]};
  color: ${color.text['on-fill']};
  font: ${tokens.semantic.typography.caption};
  
  &::after {
    content: 'CO';
    font-size: calc(${props => props.$size} * 0.5);
  }
`

const OpacitySample = styled.div<{ $opacity: string }>`
  opacity: ${props => props.$opacity};
  padding: ${tokens.semantic.space[200]};
  border-radius: ${tokens.base.border.radius[2]};
  background-color: ${color.fill.emphasis};
  color: ${color.text.inverse};
  display: inline-block;
  margin-right: ${tokens.semantic.space[200]};
  min-width: 80px;
  text-align: center;
  font: ${tokens.semantic.typography.caption};
`

// Contains the z-index examples in their own stacking context, so a sample at
// e.g. 1020 can't paint over the page's sticky bar or the mobile menu.
const ZIndexExamples = styled.div`
  isolation: isolate;
`

const ZIndexSample = styled.div<{ $zIndex: string }>`
  position: relative;
  z-index: ${props => props.$zIndex};
  padding: ${tokens.semantic.space[200]};
  border-radius: ${tokens.base.border.radius[2]};
  background-color: ${color.fill.accent};
  color: ${color.text['on-fill']};
  display: inline-block;
  margin-right: ${tokens.semantic.space[200]};
  min-width: 60px;
  text-align: center;
  font: ${tokens.semantic.typography.caption};
`

// Helper function to render color tokens as table, with each token's value in both themes (#360)
const renderColorTokensTable = (colorTokens: any, categoryName: string, idPrefix: string, path?: string) => {
  return (
    <Box mb="7xl">
      <Typography variant="h3" color="default">{categoryName}</Typography>
      <TokenTable>
        <thead>
          <tr>
            <TableHeader>Token Name</TableHeader>
            <TableHeader>Light</TableHeader>
            <TableHeader>Dark</TableHeader>
            <TableHeader>Usage</TableHeader>
          </tr>
        </thead>
        <tbody>
          {Object.entries(colorTokens).map(([key, value]) => {
            const tokenPath = path ? `${path}.${key}` : `semantic.color.${idPrefix.replace('color-', '')}.${key}`
            return (
              <TableRow key={key}>
                <TableCell>
                  <Chip title={path ? `${path.replace(/^semantic\./, '')}.${key}` : `color.${idPrefix.replace('color-', '')}.${key}`} variant="default" />
                </TableCell>
                <TableCell>
                  <ThemedColor theme="light" path={tokenPath} value={value as string} />
                </TableCell>
                <TableCell>
                  <ThemedColor theme="dark" path={tokenPath} value={darkValueAt(tokenPath)} />
                </TableCell>
                <TableCell>
                  <TokenNotes path={tokenPath} />
                </TableCell>
              </TableRow>
            )
          })}
        </tbody>
      </TokenTable>
    </Box>
  )
}

// Helper function to render base color tokens as table
const renderBaseColorTokensTable = (colorTokens: any, categoryName: string, idPrefix: string) => {
  return (
    <Box mb="7xl">
      <Typography variant="h3" color="default">{categoryName}</Typography>
      <TokenTable>
        <thead>
          <tr>
            <TableHeader>Token Name</TableHeader>
            <TableHeader>Value</TableHeader>
            <TableHeader style={{ width: '80px' }}>Example</TableHeader>
          </tr>
        </thead>
        <tbody>
          {Object.entries(colorTokens).map(([key, value]) => (
            <TableRow key={key}>
              <TableCell>
                <Chip title={`color.${idPrefix.replace('color-', '')}.${key}`} variant="default" />
              </TableCell>
              <TableCell>
                <TokenValue>{value as string}</TokenValue>
              </TableCell>
              <TableCell>
                <ColorSwatch $color={value as string} />
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </TokenTable>
    </Box>
  )
}

// Helper function to render spacing tokens as table
const renderSpacingTokensTable = (spacingTokens: any, title: string, path: string) => {
  return (
    <Box mb="7xl">
      <Typography variant="h3" color="default">{title}</Typography>
      <TokenTable>
        <thead>
          <tr>
            <TableHeader>Token Name</TableHeader>
            <TableHeader>Value</TableHeader>
            <TableHeader>Usage</TableHeader>
            <TableHeader style={{ width: '120px' }}>Example</TableHeader>
          </tr>
        </thead>
        <tbody>
          {Object.entries(spacingTokens).map(([key, value]) => (
            <TableRow key={key}>
              <TableCell>
                <Chip title={`${path.replace(/^semantic\./, '')}.${key}`} variant="default" />
              </TableCell>
              <TableCell>
                <TokenValue>{value as string}</TokenValue>
              </TableCell>
              <TableCell>
                <TokenNotes path={`${path}.${key}`} />
              </TableCell>
              <TableCell>
                <SpacingSwatch $size={value as string} />
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </TokenTable>
    </Box>
  )
}

// Helper function to render icon size tokens as table
const renderIconSizeTokensTable = (iconSizeTokens: any) => {
  return (
    <Box mb="7xl">
      <Typography variant="h3" color="default">Icon Sizes</Typography>
      <TokenTable>
        <thead>
          <tr>
            <TableHeader>Token Name</TableHeader>
            <TableHeader>Value</TableHeader>
            <TableHeader>Usage</TableHeader>
            <TableHeader style={{ width: '120px' }}>Example</TableHeader>
          </tr>
        </thead>
        <tbody>
          {Object.entries(iconSizeTokens).map(([key, value]) => (
            <TableRow key={key}>
              <TableCell>
                <Chip title={`semantic.size.icon.${key}`} variant="default" />
              </TableCell>
              <TableCell>
                <TokenValue>{value as string}</TokenValue>
              </TableCell>
              <TableCell>
                <TokenNotes path={`semantic.size.icon.${key}`} />
              </TableCell>
              <TableCell>
                <Icon size={key as 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'} name="message" iconColor="default" />
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </TokenTable>
    </Box>
  )
}

// Helper function to render typography tokens as table
const renderTypographyTokensTable = (typographyTokens: Record<string, unknown>) => {
  const phone: Record<string, unknown> = phoneTokens.semantic.typography
  return (
    <Box mb="7xl">
      <Typography variant="h3" color="default">Typography</Typography>
      <TokenTable>
        <thead>
          <tr>
            <TableHeader>Token Name</TableHeader>
            <TableHeader>Value</TableHeader>
            <TableHeader>On Phones</TableHeader>
            <TableHeader>Usage</TableHeader>
            <TableHeader>Example</TableHeader>
          </tr>
        </thead>
        <tbody>
          {Object.entries(typographyTokens).map(([key, value]) => (
            <TableRow key={key}>
              <TableCell>
                <Chip title={`typography.${key}`} variant="default" />
              </TableCell>
              <TableCell>
                <TokenValue>{value as string}</TokenValue>
              </TableCell>
              <TableCell>
                <TokenValue>{phone[key] === value ? 'No change' : (phone[key] as string)}</TokenValue>
              </TableCell>
              <TableCell>
                <TokenNotes path={`semantic.typography.${key}`} />
              </TableCell>
              <TableCell>
                <FontSample $style={key as TextStyleName}>
                  Aa Bb Cc
                </FontSample>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </TokenTable>
    </Box>
  )
}

// Helper function to render border tokens as table
const renderBorderTokensTable = (borderTokens: Record<string, unknown>, radiusTokens?: Record<string, string>) => {
  const stringTokens = Object.entries(borderTokens)
  
  return (
    <>
      <Box mb="7xl">
        <Typography variant="h3" color="default">Border</Typography>
        <TokenTable>
          <thead>
            <tr>
              <TableHeader>Token Name</TableHeader>
              <TableHeader>Value</TableHeader>
              <TableHeader>Usage</TableHeader>
              <TableHeader style={{ width: '150px' }}>Example</TableHeader>
            </tr>
          </thead>
          <tbody>
            {stringTokens.map(([key, value]) => (
              <TableRow key={key}>
                <TableCell>
                  <Chip title={`border.${key}`} variant="default" />
                </TableCell>
                <TableCell>
                  <TokenValue>{value as string}</TokenValue>
                </TableCell>
                <TableCell>
                  <TokenNotes path={`semantic.border.${key}`} />
                </TableCell>
                <TableCell>
                  <BorderSample $border={value as string}>
                    Sample
                  </BorderSample>
                </TableCell>
              </TableRow>
            ))}
          </tbody>
        </TokenTable>
      </Box>
      
      {radiusTokens && (
        <Box mb="7xl">
          <Typography variant="h3" color="default">Radius</Typography>
          <TokenTable>
            <thead>
              <tr>
                <TableHeader>Token Name</TableHeader>
                <TableHeader>Value</TableHeader>
                <TableHeader style={{ width: '150px' }}>Example</TableHeader>
              </tr>
            </thead>
            <tbody>
              {Object.entries(radiusTokens).map(([key, value]) => (
                <TableRow key={key}>
                  <TableCell>
                    <Chip title={`radius.${key}`} variant="default" />
                  </TableCell>
                  <TableCell>
                    <TokenValue>{value}</TokenValue>
                  </TableCell>
                  <TableCell>
                    <BorderRadiusSample $radius={value}>
                      Sample
                    </BorderRadiusSample>
                  </TableCell>
                </TableRow>
              ))}
            </tbody>
          </TokenTable>
        </Box>
      )}
    </>
  )
}

// Helper function to render generic tokens as table
const renderGenericTokensTable = (tokenObj: any, categoryName: string, prefix: string) => {
  return (
    <Box mb="7xl">
      <Typography variant="h3" color="default">{categoryName}</Typography>
      <TokenTable>
        <thead>
          <tr>
            <TableHeader>Token Name</TableHeader>
            <TableHeader>Value</TableHeader>
            <TableHeader>Usage</TableHeader>
          </tr>
        </thead>
        <tbody>
          {Object.entries(tokenObj).map(([key, value]) => (
            <TableRow key={key}>
              <TableCell>
                <Chip title={`${prefix}.${key}`} variant="default" />
              </TableCell>
              <TableCell>
                <TokenValue>{value as string}</TokenValue>
              </TableCell>
              <TableCell>
                <TokenNotes path={`${prefix.startsWith('semantic.') ? prefix : `semantic.${prefix}`}.${key}`} />
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </TokenTable>
    </Box>
  )
}

// Helper function to render shadow tokens as table
const renderShadowTokensTable = (shadowTokens: any) => {
  return (
    <Box mb="7xl">
      <Typography variant="h3" color="default">Shadow</Typography>
      <TokenTable>
        <thead>
          <tr>
            <TableHeader>Token Name</TableHeader>
            <TableHeader>Value</TableHeader>
            <TableHeader>Usage</TableHeader>
            <TableHeader style={{ width: '150px' }}>Example</TableHeader>
          </tr>
        </thead>
        <tbody>
          {Object.entries(shadowTokens).map(([key, value]) => (
            <TableRow key={key}>
              <TableCell>
                <Chip title={`shadow.${key}`} variant="default" />
              </TableCell>
              <TableCell>
                <TokenValue>{value as string}</TokenValue>
              </TableCell>
              <TableCell>
                <TokenValue>{getShadowUsageDescription(key)}</TokenValue>
              </TableCell>
              <TableCell>
                <ShadowSample $shadow={value as string}>
                  Shadow
                </ShadowSample>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </TokenTable>
    </Box>
  )
}

// Helper function to render elevation tokens as table
const renderElevationTokensTable = (elevationTokens: any) => {
  return (
    <Box mb="7xl">
      <Typography variant="h3" color="default">Elevation</Typography>
      <TokenTable>
        <thead>
          <tr>
            <TableHeader>Token Name</TableHeader>
            <TableHeader>Value</TableHeader>
            <TableHeader>Usage</TableHeader>
            <TableHeader style={{ width: '150px' }}>Example</TableHeader>
          </tr>
        </thead>
        <tbody>
          {Object.entries(elevationTokens).map(([key, value]) => (
            <TableRow key={key}>
              <TableCell>
                <Chip title={`elevation.${key}`} variant="default" />
              </TableCell>
              <TableCell>
                <TokenValue>{value as string}</TokenValue>
              </TableCell>
              <TableCell>
                <TokenNotes path={`semantic.elevation.${key}`} />
              </TableCell>
              <TableCell>
                <ElevationSample $elevation={value as string}>
                  {key}
                </ElevationSample>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </TokenTable>
    </Box>
  )
}

// Helper function to render motion tokens as table
const renderMotionTokensTable = (motionTokens: any) => {
  return (
    <Box mb="7xl">
      <Typography variant="h3" color="default">Speed</Typography>
      <TokenTable>
        <thead>
          <tr>
            <TableHeader>Token Name</TableHeader>
            <TableHeader>Value</TableHeader>
            <TableHeader>Usage</TableHeader>
            <TableHeader style={{ width: '150px' }}>Example</TableHeader>
          </tr>
        </thead>
        <tbody>
          {Object.entries(motionTokens).map(([key, value]) => (
            <TableRow key={key}>
              <TableCell>
                <Chip title={`motion.transition.${key}`} variant="default" />
              </TableCell>
              <TableCell>
                <TokenValue>{value as string}</TokenValue>
              </TableCell>
              <TableCell>
                <TokenNotes path={`semantic.motion.transition.${key}`} />
              </TableCell>
              <TableCell>
                <MotionSample $transition={value as string}>
                  Hover me
                </MotionSample>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </TokenTable>
    </Box>
  )
}

// Helper function to render avatar size tokens as table
const renderAvatarSizeTokensTable = (avatarSizeTokens: any) => {
  return (
    <Box mb="7xl">
      <Typography variant="h3" color="default">Avatar Sizes</Typography>
      <TokenTable>
        <thead>
          <tr>
            <TableHeader>Token Name</TableHeader>
            <TableHeader>Value</TableHeader>
            <TableHeader>Usage</TableHeader>
            <TableHeader style={{ width: '120px' }}>Example</TableHeader>
          </tr>
        </thead>
        <tbody>
          {Object.entries(avatarSizeTokens).map(([key, value]) => (
            <TableRow key={key}>
              <TableCell>
                <Chip title={`semantic.size.avatar.${key}`} variant="default" />
              </TableCell>
              <TableCell>
                <TokenValue>{value as string}</TokenValue>
              </TableCell>
              <TableCell>
                <TokenNotes path={`semantic.size.avatar.${key}`} />
              </TableCell>
              <TableCell>
                <Avatar size={key as 'xs' | 'sm' | 'md' | 'lg' | 'xl'} name="C O" />
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </TokenTable>
    </Box>
  )
}

// Helper function to render opacity tokens as table
const renderOpacityTokensTable = (opacityTokens: any) => {
  return (
    <Box mb="7xl">
      <Typography variant="h3" color="default">Opacity</Typography>
      <TokenTable>
        <thead>
          <tr>
            <TableHeader>Token Name</TableHeader>
            <TableHeader>Value</TableHeader>
            <TableHeader>Usage</TableHeader>
            <TableHeader style={{ width: '120px' }}>Example</TableHeader>
          </tr>
        </thead>
        <tbody>
          {Object.entries(opacityTokens).map(([key, value]) => (
            <TableRow key={key}>
              <TableCell>
                <Chip title={`opacity.${key}`} variant="default" />
              </TableCell>
              <TableCell>
                <TokenValue>{value as string}</TokenValue>
              </TableCell>
              <TableCell>
                <TokenValue>{getOpacityUsageDescription(key)}</TokenValue>
              </TableCell>
              <TableCell>
                <OpacitySample $opacity={value as string}>
                  {Math.round(parseFloat(value as string) * 100)}%
                </OpacitySample>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </TokenTable>
    </Box>
  )
}

// Helper function to render z-index tokens as table
const renderZIndexTokensTable = (zIndexTokens: any, title = 'Z-Index', prefix = 'zIndex') => {
  return (
    <Box mb="7xl">
      <Typography variant="h3" color="default">{title}</Typography>
      <ZIndexExamples>
      <TokenTable>
        <thead>
          <tr>
            <TableHeader>Token Name</TableHeader>
            <TableHeader>Value</TableHeader>
            <TableHeader>Usage</TableHeader>
            <TableHeader style={{ width: '120px' }}>Example</TableHeader>
          </tr>
        </thead>
        <tbody>
          {Object.entries(zIndexTokens).map(([key, value]) => (
            <TableRow key={key}>
              <TableCell>
                <Chip title={`${prefix}.${key}`} variant="default" />
              </TableCell>
              <TableCell>
                <TokenValue>{value as string}</TokenValue>
              </TableCell>
              <TableCell>
                <TokenNotes path={`${prefix}.${key}`} />
              </TableCell>
              <TableCell>
                <ZIndexSample $zIndex={value as string}>
                  {value as string}
                </ZIndexSample>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </TokenTable>
      </ZIndexExamples>
    </Box>
  )
}


// Usage description helpers
const getShadowUsageDescription = (key: string): string => {
  const descriptions: Record<string, string> = {
    '1': 'Subtle elevation (cards)',
    '2': 'Low elevation (buttons)',
    '3': 'Medium elevation (dropdowns)',
    '4': 'High elevation (modals)',
    '5': 'Very high elevation (overlays)',
    '6': 'Maximum elevation (tooltips)',
    'none': 'No shadow'
  }
  
  return descriptions[key] || 'Shadow effect'
}

const getOpacityUsageDescription = (key: string): string => {
  const descriptions: Record<string, string> = {
    '0': 'Completely transparent',
    '5': 'Very faint transparency',
    '10': 'Subtle transparency',
    '20': 'Light transparency',
    '25': 'Quarter opacity',
    '30': 'Light to medium transparency',
    '40': 'Medium transparency',
    '50': 'Half opacity',
    '60': 'Medium to strong transparency',
    '70': 'Strong transparency',
    '75': 'Three-quarter opacity',
    '80': 'Strong opacity',
    '90': 'Very strong opacity',
    '95': 'Nearly opaque',
    '100': 'Completely opaque'
  }
  
  return descriptions[key] || 'Opacity level'
}

// One table on a tab: `type` picks the render helper, the other fields are its inputs
type TokenSection = {
  id: string
  type: string
  title: string
  data: Record<string, unknown>
  path?: string
  prefix?: string
  radius?: Record<string, string>
}

export default function Tokens() {
  const router = useRouter()
  const routerReady = useRouterReady()

  // Only semantic category tokens are displayed
  const navigationTabs = [
    {
      id: 'border',
      intent: "Borders separate content and mark edges. A divider uses the default border, which is quiet (1.53:1). A control's edge uses the input border, which is at least 3:1, so it shows where the control is. There is one near-black focus ring. Radius matches the size of the object: small controls, cards, then modals.",
      docs: 'https://github.com/common-origin/common-origin-design-system/blob/main/docs/tokens/semantic.md#border',
      label: 'Border',
      isHeader: true,
      content: [
        { id: 'border-styles', type: 'border', data: ownTokens(tokens.semantic.border), radius: tokens.semantic.radius, title: 'Border Style' },
      ]
    },
    {
      id: 'elevation',
      intent: 'Elevation lifts a surface off the page, and each level pairs with a surface. Layers set stacking order by name, so menus, sheets and modals stack correctly without numbers.',
      docs: 'https://github.com/common-origin/common-origin-design-system/blob/main/docs/tokens/semantic.md#elevation-and-layer',
      label: 'Elevation',
      isHeader: true,
      content: [
        { id: 'elevation-levels', type: 'elevation', data: tokens.semantic.elevation, title: 'Elevation' },
        { id: 'layers', type: 'z-index', data: tokens.semantic.layer, title: 'Layers', prefix: 'semantic.layer' },
      ]
    },
    {
      id: 'color',
      intent: 'Colour carries meaning, never decoration. Each role hue means one thing everywhere: accent, success, warning, serious, danger and AI, plus neutral grey. Tokens are split by what they paint: text, icon, border, fill and surface. Text has two levels, primary and secondary, and emphasis comes from weight, not a darker colour. Status always adds text and a shape or symbol.',
      docs: 'https://github.com/common-origin/common-origin-design-system/blob/main/docs/tokens/semantic.md#colour',
      label: 'Color',
      isHeader: true,
      content: [
        { id: 'surface', type: 'color', data: tokens.semantic.surface, title: 'Surface', path: 'semantic.surface' },
        { id: 'color-text', type: 'color', data: ownTokens(tokens.semantic.color.text), title: 'Text', path: 'semantic.color.text' },
        { id: 'color-fill', type: 'color', data: ownTokens(tokens.semantic.color.fill), title: 'Fill', path: 'semantic.color.fill' },
        { id: 'color-border', type: 'color', data: ownTokens(tokens.semantic.color.border), title: 'Border', path: 'semantic.color.border' },
        { id: 'color-icon', type: 'color', data: ownTokens(tokens.semantic.color.icon), title: 'Icon', path: 'semantic.color.icon' },
        { id: 'color-category', type: 'color', data: ownTokens(tokens.semantic.color.category), title: 'Category', path: 'semantic.color.category' },
        { id: 'color-data', type: 'color', data: ownTokens(tokens.semantic.color.data), title: 'Data', path: 'semantic.color.data' },
        { id: 'color-data-categorical', type: 'color', data: ownTokens(tokens.semantic.color.data.categorical), title: 'Data: categorical', path: 'semantic.color.data.categorical' },
        { id: 'color-data-diverging', type: 'color', data: ownTokens(tokens.semantic.color.data.diverging.balance), title: 'Data: diverging', path: 'semantic.color.data.diverging.balance' },
        { id: 'color-data-sequential', type: 'color', data: ownTokens(tokens.semantic.color.data.sequential.periwinkle), title: 'Data: sequential', path: 'semantic.color.data.sequential.periwinkle' },
      ]
    },
    {
      id: 'motion',
      intent: "Motion explains change. It's quick, eased and never decorative. Durations run from instant to 300ms, curves are named by their job (standard, decelerate, accelerate), and transitions name the properties they animate.",
      docs: 'https://github.com/common-origin/common-origin-design-system/blob/main/docs/tokens/semantic.md#motion',
      label: 'Motion',
      isHeader: true,
      content: [
        { id: 'motion-transition', type: 'motion', data: ownTokens(tokens.semantic.motion.transition), title: 'Transition' },
        { id: 'motion-duration', type: 'generic', data: ownTokens(tokens.semantic.motion.duration), title: 'Duration', prefix: 'motion.duration' },
        { id: 'motion-easing', type: 'generic', data: ownTokens(tokens.semantic.motion.easing), title: 'Easing', prefix: 'motion.easing' },
        { id: 'motion-distance', type: 'generic', data: tokens.semantic.motion.distance, title: 'Distance', prefix: 'motion.distance' },
      ]
    },
    {
      id: 'size',
      intent: 'Sizes come from one 4px scale, plus named roles shared across components: control heights (32, 40 and 48px), label heights, icons, avatars and overlays. Small controls keep a 24px hit area, and touch rows a 44px one.',
      docs: 'https://github.com/common-origin/common-origin-design-system/blob/main/docs/tokens/semantic.md#size',
      label: 'Size',
      isHeader: true,
      content: [
        { id: 'icon-sizes', type: 'icon-size', data: tokens.semantic.size.icon, title: 'Icon Sizes' },
        { id: 'avatar-sizes', type: 'avatar-size', data: tokens.semantic.size.avatar, title: 'Avatar Sizes' },
      ]
    },
    {
      id: 'spacing',
      intent: "Space comes from one 4px scale: small steps inside groups, larger ones between sections. Inset tokens are the padding inside components, and they're what density changes. Components have no spacing tokens of their own.",
      docs: 'https://github.com/common-origin/common-origin-design-system/blob/main/docs/tokens/semantic.md#space',
      label: 'Spacing',
      isHeader: true,
      content: [
        { id: 'space', type: 'spacing', data: ownTokens(tokens.semantic.space), title: 'Space', path: 'semantic.space' },
        { id: 'space-inset', type: 'spacing', data: tokens.semantic.space.inset, title: 'Inset', path: 'semantic.space.inset' },
      ]
    },
    {
      id: 'typography',
      intent: 'Use a complete text style wherever one fits, with heading levels that follow the page outline. On screens narrower than 768px, display and the headings each drop one step on the type scale, through tokens.css. The named parts (sizes, weights, line heights) build the styles: use a style unchanged, not its parts. Hierarchy comes from weight and scale, not colour.',
      docs: 'https://github.com/common-origin/common-origin-design-system/blob/main/docs/tokens/semantic.md#typography',
      label: 'Typography',
      isHeader: true,
      content: [
        { id: 'semantic-typography', type: 'typography', data: ownTokens(tokens.semantic.typography), title: 'Typography Style' },
        { id: 'semantic-font-weight', type: 'generic', data: tokens.semantic.fontWeight, title: 'Font Weight', prefix: 'semantic.fontWeight' },
      ]
    },
  ]

  // The category shown comes from the URL, so every category has a link (#332)
  const requested = typeof router.query.tab === 'string' ? router.query.tab : undefined
  const activeTab = navigationTabs.some((tab) => tab.id === requested) ? (requested as string) : 'border'
  // The page is prerendered without its query, so wait for the router rather than flash the first
  // category before a deep link's
  const activeTabData = routerReady ? navigationTabs.find(tab => tab.id === activeTab) : undefined

  const sidebarSections = [
    { items: navigationTabs.map((tab) => ({ id: tab.id, label: tab.label, url: `/tokens?tab=${tab.id}` })) },
  ]

  const renderSection = (item: TokenSection) => {
    switch (item.type) {
      case 'color':
        return renderColorTokensTable(item.data, item.title, item.id, item.path)
      case 'base-color':
        return renderBaseColorTokensTable(item.data, item.title, item.id)
      case 'typography':
        return renderTypographyTokensTable(item.data)
      case 'border':
        return renderBorderTokensTable(item.data, item.radius)
      case 'elevation':
        return renderElevationTokensTable(item.data)
      case 'spacing':
        return renderSpacingTokensTable(item.data, item.title, item.path ?? '')
      case 'icon-size':
        return renderIconSizeTokensTable(item.data)
      case 'avatar-size':
        return renderAvatarSizeTokensTable(item.data)
      case 'shadow':
        return renderShadowTokensTable(item.data)
      case 'motion':
        return renderMotionTokensTable(item.data)
      case 'opacity':
        return renderOpacityTokensTable(item.data)
      case 'z-index':
        return renderZIndexTokensTable(item.data, item.title, item.prefix)
      case 'generic':
        return renderGenericTokensTable(item.data, item.title, item.prefix ?? '')
      default:
        return null
    }
  }

  // Key each section here, so a render helper never needs to set its own key
  const renderTabContent = (content: TokenSection[]) =>
    content.map((item) => <Fragment key={item.id}>{renderSection(item)}</Fragment>)

  return (
    <>
      <Layout>
        <Head>
          <title>Design Tokens - Common Origin</title>
        </Head>
        <Navigation />
        <Breadcrumbs breadcrumbs={[{ label: 'Home', url: '/' }, { label: 'Tokens', url: '/tokens' }]} />
        
        <section>
          <Container>
            
            <TokensLayout>
              <DocsSidebar label="Token categories" sections={sidebarSections} currentId={routerReady ? activeTab : ''} />

              <MainContent>
                <Box my="4xl">
                  <Typography variant="h1">Design Tokens</Typography>
                  <Box mt="md">
                    <Stack direction="column" gap="sm">
                      <Typography variant="body">
                        Tokens are the named decisions the system is built from, in three tiers. Base tokens are the raw palette and scales. Semantic tokens say what a value is for, and they're what components read. Component tokens hold a component&apos;s own departures. This page lists the semantic tokens.
                      </Typography>
                      <Typography variant="body" color="subdued">
                        For the theory behind them (the tiers, the naming grammar and how the colour ramps work), read the{' '}
                        <a href="https://github.com/common-origin/common-origin-design-system/blob/main/docs/tokens/README.md">token documentation</a>.
                      </Typography>
                    </Stack>
                  </Box>
                </Box>

                {activeTabData?.intent && (
                  <Box mb="2xl">
                    <Stack direction="column" gap="xs">
                      <Typography variant="body">{activeTabData.intent}</Typography>
                      <Typography variant="small" color="subdued">
                        <a href={activeTabData.docs}>How to choose {activeTabData.label.toLowerCase()} tokens</a>
                      </Typography>
                      {activeTabData.id === 'typography' && (
                        <Typography variant="small" color="subdued">
                          <Link href={typographyGuide.href}>{typographyGuide.label}</Link>
                        </Typography>
                      )}
                      {activeTabData.id === 'color' && (
                        <>
                          <Typography variant="small" color="subdued">
                            <Link href={darkModeGuide.href}>{darkModeGuide.label}</Link>
                          </Typography>
                          <Typography variant="small" color="subdued">
                            Each colour lists what it&apos;s designed to sit on, with the contrast in each theme, computed from the tokens. Over a translucent fill, it&apos;s the lowest over the three surfaces.
                          </Typography>
                        </>
                      )}
                    </Stack>
                  </Box>
                )}

                {/* Render active tab content */}
                {activeTabData && renderTabContent(activeTabData.content)}
              </MainContent>
            </TokensLayout>
          </Container>
        </section>
      </Layout>
    </>
  )
}
