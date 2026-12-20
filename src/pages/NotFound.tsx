import { useContext } from 'react'
import { site } from '../content'
import ActionLink from '../components/ActionLink'
import Seo, { SeoContext } from '../components/Seo'
import styles from './NotFound.module.css'

export default function NotFound() {
  const m = site.microcopy.error404
  const collector = useContext(SeoContext)
  if (collector) Object.assign(collector, { notFound: true })
  return (
    <section className={styles.notFound}>
      <Seo title={`${m.h1} | ${site.siteName}`} description={m.body} />
      <div className={styles.inner}>
        <h1 className={styles.h1}>{m.h1}</h1>
        <p className={styles.body}>{m.body}</p>
        <div className={styles.actions}>
          <ActionLink action={{ label: m.primary, route: '/' }} />
          <ActionLink action={{ label: m.secondary, route: '/library' }} />
        </div>
      </div>
    </section>
  )
}
