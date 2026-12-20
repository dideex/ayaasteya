import { site } from '../content'
import styles from './SkipLink.module.css'

export default function SkipLink() {
  return <a className={styles.skip} href="#content">{site.microcopy.nav.skip}</a>
}
