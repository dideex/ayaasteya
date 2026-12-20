import Footer from './components/Footer'
import Header from './components/Header'
import SkipLink from './components/SkipLink'

export default function App() {
  return (
    <>
      <SkipLink />
      <Header />
      <main id="content" tabIndex={-1} />
      <Footer />
    </>
  )
}
