import { useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useContent } from './lib/content';
import { BackToTop, Footer, Navbar } from './components/Layout';
import Home from './pages/Home';
import ResearchPage from './pages/ResearchPage';

function Page({ children }: { children: React.ReactNode }) {
  return (
    <motion.main initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.main>
  );
}

export default function App() {
  const { site } = useContent();
  const location = useLocation();
  useEffect(() => {
    if (location.pathname === '/') document.title = site.title;
  }, [site.title, location.pathname]);

  return (
    <>
      <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2">Skip to content</a>
      <Navbar />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Page><Home /></Page>} />
          <Route path="/research" element={<Page><ResearchPage /></Page>} />
          <Route path="*" element={<Page><div className="container py-32 text-center"><p className="label">404</p><h1 className="mt-3 text-3xl font-semibold">Page not found</h1><Link to="/" className="btn-primary mt-8">Back home</Link></div></Page>} />
        </Routes>
      </AnimatePresence>
      <Footer />
      <BackToTop />
    </>
  );
}
