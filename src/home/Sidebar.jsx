/* eslint-disable react/prop-types */
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { LINKS } from './content';

// The grass box (Knowns UI Leaf Shadow, MIT) loads only when the sidebar first opens.
const LeafShadow = lazy(() => import('../vendor/knowns-ui/leaf-shadow/leaf-shadow').then((module) => ({ default: module.LeafShadow })));

// Desktop and tablet only (CSS hides it under 768 px). Closed by default: the page
// looks as it always has and only the toggle shows, top left. Open, the page
// becomes a sheet on a grey frame and the sidebar sits beside it.
const readOpen = () => document.documentElement.dataset.side === 'open';

function PanelIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <rect x="2.75" y="3.75" width="14.5" height="12.5" rx="3" />
      <path d="M7.75 3.75v12.5" />
    </svg>
  );
}

export function Sidebar({ shift }) {
  const [open, setOpen] = useState(readOpen);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const toggle = () => {
    const root = document.documentElement;
    const next = !open;
    // Transitions run only while switching, so the page never animates on load.
    root.classList.add('is-siding');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => root.classList.remove('is-siding'), 700);
    root.dataset.side = next ? 'open' : 'closed';
    try { window.sessionStorage.setItem('zc-side', root.dataset.side); } catch { /* storage blocked */ }
    setOpen(next);
  };

  return (
    <aside className="side" aria-label="Sidebar">
      <button type="button" className="side-toggle" aria-expanded={open} aria-controls="side-panel" onClick={toggle}>
        <PanelIcon />
        <span className="sr-only">{open ? 'Close the sidebar' : 'Open the sidebar'}</span>
      </button>
      <div className="side-panel" id="side-panel" hidden={!open}>
        {open && (
          <>
            {/* Set like Deena Dhayalan's holding page: one sans line with a serif word, a grey line under it. */}
            <div className="side-note">
              <p>Nothing on here. <span className="side-serif">LOL</span></p>
              <p className="side-aside">Meanwhile, read my <a href={LINKS.cv} download="Zaka-Noor-CV.pdf">résumé</a> :)</p>
            </div>
            {/* Sunlight through leaves by day; a darker, calmer canopy on the night shift. */}
            <div className={`side-grass${shift === 'night' ? ' dark' : ''}`}>
              <Suspense fallback={null}>
                <LeafShadow key={shift} className="kn-fill" variant="grass" wind={shift === 'night' ? 0.55 : 1} />
              </Suspense>
            </div>
            <p className="side-credit">
              Found on Threads. Credit to <a href="https://knowns-ui.com/docs/leaf-shadow" target="_blank" rel="noreferrer">Knowns UI</a>.
            </p>
          </>
        )}
      </div>
    </aside>
  );
}
