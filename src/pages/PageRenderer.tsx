import { getPage } from '../content'
import { resolveBlock } from '../blocks/registry'
import Seo from '../components/Seo'

export default function PageRenderer({ pageId }: { pageId: string }) {
  const page = getPage(pageId)
  return (
    <>
      <Seo title={page.seo.title} description={page.seo.description} />
      {page.blocks.map((block) => {
        const Block = resolveBlock(block)
        return <Block key={block.id} block={block} />
      })}
    </>
  )
}
