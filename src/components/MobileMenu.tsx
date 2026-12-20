import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { NavLink, useLocation } from 'react-router'
import { site } from '../content'
import styles from './MobileMenu.module.css'

const FOCUSABLE = 'a[href], button:not([disabled])'
/** Same breakpoint as MobileMenu.module.css / Header.module.css: above it the menu is hidden. */
export const MOBILE_QUERY = '(max-width: 1023px)'

export default function MobileMenu() {
  const [openAt, setOpenAt] = useState<string | null>(null)
  const { pathname } = useLocation()
  // open only for the route it was opened on: a route change closes it
  const open = openAt === pathname
  const setOpen = (v: boolean) => setOpenAt(v ? pathname : null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const nav = site.microcopy.nav

  useEffect(() => {
    if (!open) return
    panelRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    // everything outside the menu (toggle + panel) is inert while it is open
    const inert: HTMLElement[] = []
    for (let node: HTMLElement | null = rootRef.current; node && node !== document.body; node = node.parentElement) {
      for (const sib of Array.from(node.parentElement?.children ?? [])) {
        if (sib !== node && sib instanceof HTMLElement && !sib.inert) { sib.inert = true; inert.push(sib) }
      }
    }
    return () => {
      document.body.style.overflow = prev
      for (const el of inert) el.inert = false
    }
  }, [open])

  // Crossing the breakpoint hides the toggle and panel: close, or the page would stay inert and unscrollable.
  useEffect(() => {
    if (!open || typeof window.matchMedia !== 'function') return
    const mql = window.matchMedia(MOBILE_QUERY)
    const onChange = (e: MediaQueryListEvent) => { if (!e.matches) setOpenAt(null) }
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [open])

  const close = () => {
    setOpen(false)
    toggleRef.current?.focus()
  }

  // focus trap over the toggle (close button) and the panel links
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!open) return
    if (e.key === 'Escape') { e.preventDefault(); close(); return }
    if (e.key !== 'Tab') return
    const items = Array.from(rootRef.current!.querySelectorAll<HTMLElement>(FOCUSABLE))
    const first = items[0]
    const last = items[items.length - 1]
    const active = document.activeElement
    if (e.shiftKey && active === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus() }
  }

  return (
    <div ref={rootRef} className={styles.root} onKeyDown={onKeyDown}>
      <button
        ref={toggleRef}
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => (open ? close() : setOpen(true))}
      >
        <span className={styles.bars} aria-hidden="true" />
        <span className="visually-hidden">{open ? nav.menu_close : nav.menu_open}</span>
      </button>
      {open && (
        // no aria-modal: modality comes from `inert` on the rest of the page, and the close toggle lives
        // outside the panel — aria-modal would hide it from screen-reader browse mode
        <div id="mobile-menu" ref={panelRef} className={styles.panel} role="dialog" aria-label={site.siteName}>
          <span className={styles.brand} aria-hidden="true">NOBLE FOX</span>
          <ul className={styles.list}>
            {site.navigation.map((n) => (
              <li key={n.id}>
                <NavLink to={n.route} end className={styles.link}
                  // a link to the current route does not change pathname, so close explicitly (focus back to the toggle);
                  // other links close via the route change and the route focus handler takes focus
                  onClick={() => (n.route === pathname ? close() : setOpenAt(null))}>{n.label}</NavLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
