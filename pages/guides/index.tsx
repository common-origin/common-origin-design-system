import type { GetStaticProps, InferGetStaticPropsType } from 'next'
import Link from 'next/link'
import styled from 'styled-components'
import { Stack, Typography } from '../../src/page-components'
import { GuideLayout } from '../../src/page-components/GuideLayout'
import { getGuideList, type GuideSummary } from '../../src/lib/guides'
import tokens from '@/lib/cssTokens'

const GuideLink = styled(Link)`
  color: ${tokens.semantic.color.text.accent};
  text-decoration: underline;
`

const description = 'How to use the parts of the Common Origin Design System that no single component or token explains.'

export const getStaticProps: GetStaticProps<{ guides: GuideSummary[] }> = () => ({ props: { guides: getGuideList() } })

export default function GuidesPage({ guides }: InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <GuideLayout title="Guides" description={description} guides={guides}>
      <Stack direction="column" gap="lg">
        <Typography variant="h1">Guides</Typography>
        <Typography variant="body" color="subdued">
          How to use the parts of the system that no single component or token explains. Agents read the same guides in
          the package.
        </Typography>
        {guides.map((guide) => (
          <Stack key={guide.name} direction="column" gap="xs">
            <Typography variant="h4" as="h2">
              <GuideLink href={`/guides/${guide.name}`}>{guide.title}</GuideLink>
            </Typography>
            <Typography variant="body" color="subdued">{guide.description}</Typography>
          </Stack>
        ))}
      </Stack>
    </GuideLayout>
  )
}
