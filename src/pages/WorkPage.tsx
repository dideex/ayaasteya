import { Link } from 'react-router'
import ActionLink from '../components/ActionLink'
import Cover from '../components/Cover'
import Seo from '../components/Seo'
import { getWorkBySlug, getWorks, site } from '../content'
import { Markdown } from '../lib/markdown'
import { typograph } from '../lib/typography'
import WorkCard from '../blocks/WorkCard'
import NotFound from './NotFound'
import s from './WorkPage.module.css'

export default function WorkPage({ slug }: { slug: string }) {
  const work = getWorkBySlug(slug)
  if (!work) return <NotFound />
  const t = site.workTemplate
  const intro = work.annotation ?? work.excerpt
  const related = getWorks(work.relatedIds)
  return (
    <article className={s.page}>
      <Seo title={work.seo.title} description={work.seo.description} />
      <div className={s.inner}>
        <nav aria-label="Навигационная цепочка" className={s.crumbs}>
          <ol>
            <li><Link to="/library">{site.microcopy.nav.library}</Link></li>
            <li aria-current="page">{typograph(work.title)}</li>
          </ol>
        </nav>
        <header className={work.cover ? s.header : `${s.header} ${s.noCover}`}>
          {work.cover && <div className={s.cover}><Cover work={work} priority sizes="(min-width: 768px) 360px, 80vw" /></div>}
          <div className={s.head}>
            <h1 className={s.h1}>{typograph(work.title)}</h1>
            {work.subtitle && <p className={s.subtitle}>{typograph(work.subtitle)}</p>}
            <p className={s.authorship}>{work.authorship}</p>
            <p className={s.meta}>{[work.type, work.collection].filter(Boolean).join(' · ')}</p>
          </div>
        </header>
        <div className={s.text}>
          {intro && <div className={s.prose}><Markdown source={intro} /></div>}
          <div className={s.status}>
            <p className={s.statusLabel}>{work.availabilityLabel}</p>
            <p>{t.unavailableInvite}</p>
          </div>
          {work.authorIntro && <div className={s.prose}><Markdown source={work.authorIntro} /></div>}
          {work.contents && <div className={s.prose}><Markdown source={work.contents} /></div>}
        </div>
        {related.length > 0 && (
          <section className={s.related} data-related="" aria-labelledby="related-h">
            <h2 id="related-h" className={s.h2}>{t.actions.related}</h2>
            <div className={s.grid}>
              {related.map((w) => <WorkCard key={w.id} work={w} cover coverSizes="(min-width: 768px) 30vw, 80vw" />)}
            </div>
          </section>
        )}
        <p className={s.rights}>{t.rights}</p>
        <div className={s.back}><ActionLink action={{ label: t.actions.back, route: '/library' }} /></div>
      </div>
    </article>
  )
}
