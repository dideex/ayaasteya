import { Link } from 'react-router'
import { site } from '../content'
import styles from './Footer.module.css'

export default function Footer() {
  const f = site.footer
  const nav = site.navigation
  const main = nav.filter((n) => n.id !== 'home')
  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <div className={styles.about}>
          <p className={styles.signature}>{f.signature}</p>
          <p className={styles.line}>{f.line}</p>
        </div>
        <nav aria-label="Навигация в подвале" className={styles.links}>
          <ul>
            {main.map((n) => (
              <li key={n.id}><Link to={n.route} className={styles.link}>{n.label}</Link></li>
            ))}
            <li><span className={`${styles.link} ${styles.disabled}`} aria-disabled="true">{f.privacy.label}</span></li>
            <li><span className={`${styles.link} ${styles.disabled}`} aria-disabled="true">{f.edition.label}</span></li>
          </ul>
        </nav>
      </div>
      <p className={styles.rights}>{f.rights}</p>
    </footer>
  )
}
