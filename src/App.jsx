// React
import { lazy, Suspense, useEffect } from 'react';
import {
  HashRouter as Router,
  Navigate,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import Lenis from 'lenis';
import { MotionConfig } from 'framer-motion';
import 'lenis/dist/lenis.css';

// static component
import { Navbar } from './components/Navbar'
import { StudioComingSoonToast } from './components/StudioComingSoonToast';

// pages
import { Welcome } from './pages/Welcome';

const About = lazy(() => import('./pages/About'));
const Archive = lazy(() => import('./pages/Archive'));
const Operator = lazy(() => import('./pages/Operator'));

// Source css
import './App.css';

function SmoothScroll() {
  const location = useLocation();

  useEffect(() => {
    // GitHub Pages has no SPA fallback. Hash routing keeps shared and refreshed
    // links working while this makes route changes start at the top as expected.
    window.scrollTo(0, 0);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isHorizontalStory = location.pathname.startsWith('/playground');
    const isOperatorDesk = location.pathname.startsWith('/operator');
    const isTouchDevice = navigator.maxTouchPoints > 0
      || window.matchMedia('(pointer: coarse)').matches;

    // Keep touch devices on native scrolling (especially iPad), but smooth
    // desktop wheel input so the horizontal story does not step between events.
    if (isOperatorDesk || reducedMotion || (isHorizontalStory && isTouchDevice)) return undefined;

    const lenis = new Lenis({
      autoRaf: true,
      duration: isHorizontalStory ? 0.8 : 1.05,
      smoothWheel: true,
      syncTouch: false,
      anchors: true,
      prevent: (node) => Boolean(node.closest?.('.about-conversation, .about-contact-panel:has(.about-conversation)')),
    });

    return () => lenis.destroy();
  }, [location.pathname]);

  return null;
}

// About was renamed Playground; old links (and ?chat=1) still land there.
function AboutRedirect() {
  const { search } = useLocation();
  return <Navigate to={`/playground${search}`} replace />;
}

function AppContent() {
  const location = useLocation();
  const isOperatorDesk = location.pathname.startsWith('/operator');
  useEffect(() => {
    // React Router uses pushState for internal hash links, which does not fire
    // the entry script's hashchange listener. Reload onto the static Desk shell.
    if (isOperatorDesk && window.location.pathname !== '/operator/') {
      window.location.replace(`/operator/#${location.pathname}${location.search}`);
    }
  }, [isOperatorDesk, location.pathname, location.search]);
  useEffect(() => {
    if (isOperatorDesk) return;
    const page = location.pathname === '/playground' ? 'Playground | Yes I wrote this in third person' : location.pathname === '/archive' ? 'Work | It worked on my machine' : 'Portfolio | ZakaCoding';
    document.title = page;
  }, [location.pathname, isOperatorDesk]);

  return (
    <>
      <SmoothScroll />
      {!isOperatorDesk && <a className="skip-to-content" href="#main-content" onClick={(event) => { event.preventDefault(); const main = document.querySelector('main'); main?.setAttribute('tabindex', '-1'); main?.focus(); }}>Skip to content</a>}
      {!isOperatorDesk && <Navbar />}
      <Suspense fallback={<main className="page-loading" aria-live="polite">Loading page…</main>}>
        <Routes>
          <Route path='/' Component={Welcome} />
          <Route path='/playground' Component={About} />
          <Route path='/about' element={<AboutRedirect />} />
          <Route path='/archive' Component={Archive} />
          <Route path='/operator' Component={Operator} />
          <Route path='*' element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      {location.pathname === '/' && <StudioComingSoonToast />}
    </>
  );
}

function App() {
  return (
    <MotionConfig reducedMotion="user"><Router>
      <AppContent />
    </Router></MotionConfig>
  );
}

export default App;
