import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

/** On pathname change (not on first mount): scroll to top and move focus to #content. */
export function useRouteFocus() {
  const { pathname } = useLocation()
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (typeof window === 'undefined') return
    window.scrollTo(0, 0)
    document.getElementById('content')?.focus({ preventScroll: true })
  }, [pathname])
}
