import { Link, NavLink } from 'react-router'
import { site } from '../content'
import MobileMenu from './MobileMenu'
import styles from './Header.module.css'

export default function Header() {
  return (
    <header className={styles.header}>
      <Link to="/" className={styles.brand} aria-label={site.siteName}>
        <span className={styles.name} aria-hidden="true">NOBLE FOX</span>
        <span className={styles.author} aria-hidden="true">Ая Астея</span>
      </Link>
      <nav className={styles.nav} aria-label="Основная навигация">
        <ul>
          {site.navigation.map((n) => (
            <li key={n.id}>
              <NavLink to={n.route} end className={styles.link}>{n.label}</NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <MobileMenu />
    </header>
  )
}
