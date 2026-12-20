import { getWorkBySlug } from '../content'
import Seo from '../components/Seo'

// Temporary stub — Task 8 replaces it with the full work page.
export default function WorkPage({ slug }: { slug: string }) {
  const work = getWorkBySlug(slug)
  if (!work) return null
  return (
    <>
      <Seo title={work.seo.title} description={work.seo.description} />
      <h1>{work.title}</h1>
    </>
  )
}
