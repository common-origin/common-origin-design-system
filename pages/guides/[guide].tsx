import type { GetStaticPaths, GetStaticProps, InferGetStaticPropsType } from 'next'
import { Stack, Typography } from '../../src/page-components'
import { GuideBody } from '../../src/page-components/GuideBody'
import { GuideLayout } from '../../src/page-components/GuideLayout'
import { getGuide, getGuideList, type Guide, type GuideSummary } from '../../src/lib/guides'

// Every guide is a Markdown file in docs/guides/ (decision 0070)
export const getStaticPaths: GetStaticPaths = () => ({
  paths: getGuideList().map(({ name }) => ({ params: { guide: name } })),
  fallback: false,
})

export const getStaticProps: GetStaticProps<{ guide: Guide; guides: GuideSummary[] }> = ({ params }) => {
  const guide = getGuide(String(params?.guide))
  return guide ? { props: { guide, guides: getGuideList() } } : { notFound: true }
}

export default function GuidePage({ guide, guides }: InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <GuideLayout title={guide.title} description={guide.description} guides={guides} current={guide}>
      <Stack direction="column" gap="lg">
        <Typography variant="h1">{guide.title}</Typography>
        <GuideBody key={guide.name} blocks={guide.blocks} />
      </Stack>
    </GuideLayout>
  )
}
