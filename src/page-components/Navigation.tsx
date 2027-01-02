import React, { useState } from 'react'
import { useRouter } from 'next/router'
import styled from 'styled-components'
import Link from 'next/link'
import { Container } from '../components/atoms/Container'
import { IconButton } from '../components/atoms/IconButton'
import { Typography } from '../components/atoms/Typography'
import { Stack } from '../components/atoms/Stack'
import { ThemedLogo } from './ThemedLogo'
import { ThemeMenu } from './ThemeMenu'
import tokens from '@/lib/cssTokens'

const { semantic: { border, color, space } } = tokens

const NavigationWrapper = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: ${border.default};

  @media (min-width: ${tokens.base.breakpoint.md}) {
    justify-content: flex-start;
  }
`

const MobileNavWrapper = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: ${space[400]} 0;
  width: 100%;
  z-index: ${tokens.semantic.layer.sticky};

  @media (min-width: ${tokens.base.breakpoint.md}) {
    display: none;
  }
`

const NavigationWrapperDefault = styled.div`
  background-color: ${tokens.semantic.surface.base};
  transition: all 0.3s ease-in-out;
  display: none;
  z-index: ${tokens.semantic.layer.sticky};
  width: 100%;

  @media (min-width: ${tokens.base.breakpoint.md}) {
    display: flex;
  }
`

const LogoLink = styled(Link)<{ $isActive: boolean }>`
  margin-right: auto;
  text-decoration: ${props => props.$isActive ? 'underline' : 'none'};
  
  @media (max-width: calc(${tokens.base.breakpoint.md} - 1px)) {
    margin-right: 0;
  }
`

const DesktopNav = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  width: 100%;
`

const DesktopNavMenu = styled.nav`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  height: 100%;
`

const DesktopNavLink = styled(Link)<{ $isActive: boolean }>`
  /* Tighter on small desktops and tablets, so every link fits beside the logo */
  padding: ${space[600]} ${space[400]};

  @media (min-width: ${tokens.base.breakpoint.lg}) {
    padding: ${space[600]} ${space[1200]};
  }

  border-left: ${border.default};
  background-color: ${tokens.semantic.surface.base};
  transition: background-color 0.15s ease-in-out;
  text-decoration: ${props => props.$isActive ? 'underline' : 'none'};

  &:last-child {
    border-right: ${border.default};
  }

  &:hover {
    background-color: ${color.fill.muted};
  }
`

const MobileNav = styled.nav`
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  width: 100%;
  z-index: ${tokens.semantic.layer.sticky};
`

const SidePanel = styled.div<{ $isOpen: boolean }>`
  position: fixed;
  top: 0;
  right: 0;
  height: 100%;
  width: 100vw;
  background-color: ${tokens.semantic.surface.base};
  transform: ${({ $isOpen }) => ($isOpen ? 'translateX(0)' : 'translateX(100%)')};
  transition: transform 0.15s ease-in-out;
  z-index: ${tokens.semantic.layer.overlay};

  @media (min-width: ${tokens.base.breakpoint.md}) {
    display: none;
  }
`

const MobileMenuItems = styled.nav`
  display: flex;
  flex-direction: column;
  position: relative;
`

const MobileNavLink = styled(Link)<{ $isActive: boolean }>`
  padding: ${space[200]} 0;
  margin-bottom: ${space[400]};
  text-decoration: ${props => props.$isActive ? 'underline' : 'none'};
  color: ${color.text.default};

  &:hover {
    text-decoration: underline;
  }
`

const MobileCloseButton = styled(IconButton)`
  position: absolute;
  right: 0;
  top: ${space[400]};
`

export const Navigation: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const router = useRouter()
  // The route, not asPath: asPath carries the query (/components?component=…) on the client but
  // not in the prerendered HTML, so the active link would differ at hydration (#368)
  const { pathname } = router
  const inGuides = pathname.startsWith('/guides')

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  return (
    <NavigationWrapper>
      <MobileNavWrapper>
        <Container>
          <MobileNav>
            <LogoLink href="/" $isActive={pathname === '/'}>
              <ThemedLogo alt="Common Origin Logo" />
            </LogoLink>
            <Stack direction="row" gap="xs" alignItems="center">
              <ThemeMenu />
              <IconButton onClick={toggleMenu} iconName="menu" variant="naked" size="large" aria-label="Toggle navigation menu" />
            </Stack>
          </MobileNav>
        </Container>
      </MobileNavWrapper>
      <SidePanel $isOpen={isMenuOpen}>
        <Container>
          <MobileMenuItems>
            <MobileCloseButton onClick={toggleMenu} iconName="close" variant="naked" size="large" aria-label="Close navigation menu" />
            <LogoLink href="/" $isActive={pathname === '/'}>
              <ThemedLogo alt="Common Origin Logo" />
            </LogoLink>
            <MobileNavLink href="/components" $isActive={pathname === '/components'}>
              <Typography variant="h6" color="default">Components</Typography>
            </MobileNavLink>
            <MobileNavLink href="/patterns" $isActive={pathname === '/patterns'}>
              <Typography variant="h6" color="default">Patterns</Typography>
            </MobileNavLink>
            <MobileNavLink href="/tokens" $isActive={pathname === '/tokens'}>
              <Typography variant="h6" color="default">Tokens</Typography>
            </MobileNavLink>
            <MobileNavLink href="/guides" $isActive={inGuides}>
              <Typography variant="h6" color="default">Guides</Typography>
            </MobileNavLink>
            <MobileNavLink href="/releases" $isActive={pathname === '/releases'}>
              <Typography variant="h6" color="default">Releases</Typography>
            </MobileNavLink>
          </MobileMenuItems>
        </Container>
      </SidePanel>
      <NavigationWrapperDefault>
        <Container>
          <DesktopNav>
            <LogoLink href="/" $isActive={pathname === '/'}>
              <ThemedLogo alt="Common Origin Logo" />
            </LogoLink>
            <DesktopNavMenu>
              <DesktopNavLink href="/components" $isActive={pathname === '/components'}>
                <Typography variant="subtitle" color={pathname === '/components' ? 'default' : 'subdued'}>Components</Typography>
              </DesktopNavLink>
              <DesktopNavLink href="/patterns" $isActive={pathname === '/patterns'}>
                <Typography variant="subtitle" color={pathname === '/patterns' ? 'default' : 'subdued'}>Patterns</Typography>
              </DesktopNavLink>
              <DesktopNavLink href="/tokens" $isActive={pathname === '/tokens'}>
                <Typography variant="subtitle" color={pathname === '/tokens' ? 'default' : 'subdued'}>Tokens</Typography>
              </DesktopNavLink>
              <DesktopNavLink href="/guides" $isActive={inGuides}>
                <Typography variant="subtitle" color={inGuides ? 'default' : 'subdued'}>Guides</Typography>
              </DesktopNavLink>
              <DesktopNavLink href="/releases" $isActive={pathname === '/releases'}>
                <Typography variant="subtitle" color={pathname === '/releases' ? 'default' : 'subdued'}>Releases</Typography>
              </DesktopNavLink>
              <ThemeMenu />
            </DesktopNavMenu>
          </DesktopNav>
        </Container>
      </NavigationWrapperDefault>
    </NavigationWrapper>
  )
}
