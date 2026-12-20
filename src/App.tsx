import { Route, Routes } from 'react-router'
import Footer from './components/Footer'
import Header from './components/Header'
import SkipLink from './components/SkipLink'
import NotFound from './pages/NotFound'
import PageRenderer from './pages/PageRenderer'
import WorkPage from './pages/WorkPage'
import { useRouteFocus } from './pages/useRouteFocus'
import { routes } from './routes'

export default function App() {
  useRouteFocus()
  return (
    <>
      <SkipLink />
      <Header />
      <main id="content" tabIndex={-1}>
        <Routes>
          {routes.map((r) => (
            <Route
              key={r.path}
              path={r.path}
              element={
                r.pageId ? <PageRenderer pageId={r.pageId} />
                : r.workSlug ? <WorkPage slug={r.workSlug} />
                : <NotFound />
              }
            />
          ))}
        </Routes>
      </main>
      <Footer />
    </>
  )
}
