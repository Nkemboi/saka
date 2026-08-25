import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { DirectoryProvider } from './store/DirectoryContext.jsx'
import SiteHeader from './components/SiteHeader.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import HomePage from './pages/HomePage.jsx'
import ResultsPage from './pages/ResultsPage.jsx'
import ListingPage from './pages/ListingPage.jsx'
import ClaimPage from './pages/ClaimPage.jsx'
import OwnerPage from './pages/OwnerPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <DirectoryProvider>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/listing/:slug" element={<ListingPage />} />
            <Route path="/claim" element={<ClaimPage />} />
            <Route path="/claim/:slug" element={<ClaimPage />} />
            <Route path="/owner" element={<OwnerPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <SiteFooter />
      </div>
    </DirectoryProvider>
  )
}
