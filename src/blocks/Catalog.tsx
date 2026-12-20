import { useId, useState } from 'react'
import Section from '../components/Section'
import { site, visibleWorks } from '../content'
import { availableTypes, filterWorks } from '../lib/search'
import { Inner, Intro, cx, type BlockProps } from './parts'
import WorkCard from './WorkCard'
import s from './Catalog.module.css'

const types = availableTypes(visibleWorks)

/** L05 — catalogue of all visible works (3 → 1) with local search and type filter. */
export default function Catalog({ block }: BlockProps) {
  const { filters, states, actions } = site.microcopy
  const [text, setText] = useState('')
  const [type, setType] = useState('all')
  const inputId = useId()
  const found = filterWorks(visibleWorks, { text, type })
  const reset = () => { setText(''); setType('all') }
  return (
    <Section block={block}>
      <Inner>
        <Intro block={block} />
        <div className={s.tools}>
          <form role="search" className={s.search} onSubmit={(e) => e.preventDefault()}>
            <label htmlFor={inputId} className={s.label}>{filters.search_label}</label>
            <input
              id={inputId}
              type="search"
              className={s.input}
              value={text}
              placeholder={filters.search_placeholder}
              onChange={(e) => setText(e.target.value)}
            />
          </form>
          <div role="group" aria-label={filters.type} className={s.chips}>
            {['all', ...types].map((t) => (
              <button
                key={t}
                type="button"
                className={cx(s.chip, type === t && s.active)}
                aria-pressed={type === t}
                onClick={() => setType(t)}
              >
                {t === 'all' ? filters.all : t}
              </button>
            ))}
          </div>
          <p className={s.count} aria-live="polite">Найдено: {found.length}</p>
        </div>
        {found.length ? (
          <div className={s.grid}>
            {found.map((w) => <WorkCard key={w.id} work={w} text />)}
          </div>
        ) : (
          <div className={s.empty}>
            <p>{states.empty_search}</p>
            <button type="button" className={s.reset} onClick={reset}>{actions.reset}</button>
          </div>
        )}
      </Inner>
    </Section>
  )
}
