import type { ReactNode } from 'react'
import Head from 'next/head'
import styled from 'styled-components'
import { Box, Breadcrumbs, Container } from '../components'
import type { GuideSummary } from '../lib/guides'
import { DocsSidebar } from './DocsSidebar'
import { Navigation } from './Navigation'
import { Layout } from './PageLayout'
import tokens from '@/lib/cssTokens'

const { base: { breakpoint }, semantic: { size, space } } = tokens

const Columns = styled.div`
  display: flex;
  min-height: 100vh;

  /* Narrow screens: the sidebar's Sheet button sits above the content */
  @media (max-width: ${breakpoint.md}) {
    flex-direction: column;
  }
`

const Content = styled.div`
  flex: 1;
  min-width: 0;
  padding: ${space[600]};

  @media (max-width: ${breakpoint.md}) {
    padding: ${space[400]};
  }
`

const Measure = styled.div`
  max-width: ${size[19200]};
`

/** The guides in their sections. They come in section order already. */
export const bySection = (guides: GuideSummary[]) =>
  [...new Set(guides.map((g) => g.section))].map((section) => ({ section, guides: guides.filter((g) => g.section === section) }))

interface GuideLayoutProps {
  title: string
  description: string
  guides: GuideSummary[]
  /** The guide shown, or none on the page that lists them */
  current?: GuideSummary
  children: ReactNode
}

/** The frame the guides and their list share: the site's navigation and a sidebar of every guide. */
export function GuideLayout({ title, description, guides, current, children }: GuideLayoutProps) {
  return (
    <>
      <Head>
        <title>{`${title} | Common Origin Design System`}</title>
        <meta name="description" content={description} />
      </Head>
      <Layout>
        <Navigation />
        <Breadcrumbs
          breadcrumbs={[
            { label: 'Home', url: '/' },
            { label: 'Guides', url: '/guides' },
            ...(current ? [{ label: current.title, url: `/guides/${current.name}` }] : []),
          ]}
        />
        <section>
          <Container>
            <Columns>
              <DocsSidebar
                label="Guides"
                sections={bySection(guides).map(({ section, guides: items }) => ({
                  label: section,
                  items: items.map((g) => ({ id: g.name, label: g.title, url: `/guides/${g.name}` })),
                }))}
                currentId={current?.name ?? ''}
              />
              <Content>
                <Measure>
                  <Box my="4xl">{children}</Box>
                </Measure>
              </Content>
            </Columns>
          </Container>
        </section>
      </Layout>
    </>
  )
}
