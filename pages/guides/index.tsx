import type { GetStaticProps, InferGetStaticPropsType } from 'next'
import Link from 'next/link'
import styled from 'styled-components'
import { Stack, Typography } from '../../src/page-components'
import { GuideLayout, bySection } from '../../src/page-components/GuideLayout'
import { getGuideList, type GuideSummary } from '../../src/lib/guides'
import tokens from '@/lib/cssTokens'

const GuideLink = styled(Link)`
  color: ${tokens.semantic.color.text.accent};
  text-decoration: underline;
`

const description = 'How to set up the Common Origin Design System, and use the parts of it that no single component or token explains.'

export const getStaticProps: GetStaticProps<{ guides: GuideSummary[] }> = () => ({ props: { guides: getGuideList() } })

export default function GuidesPage({ guides }: InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <GuideLayout title="Guides" description={description} guides={guides}>
      <Stack direction="column" gap="lg">
        <Typography variant="h1">Guides</Typography>
        <Typography variant="body" color="subdued">
          How to set the system up, and use the parts of it that no single component or token explains. Agents read the
          same guides in the package.
        </Typography>
        {bySection(guides).map(({ section, guides: listed }) => (
          <Stack key={section} direction="column" gap="lg">
            <Typography variant="h3" as="h2">{section}</Typography>
            {listed.map((guide) => (
              <Stack key={guide.name} direction="column" gap="xs">
                <Typography variant="h5" as="h3">
                  <GuideLink href={`/guides/${guide.name}`}>{guide.title}</GuideLink>
                </Typography>
                <Typography variant="body" color="subdued">{guide.description}</Typography>
              </Stack>
            ))}
          </Stack>
        ))}
      </Stack>
    </GuideLayout>
  )
}
