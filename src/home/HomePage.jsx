/* eslint-disable react/prop-types */
import { useCallback, useEffect, useState } from 'react';
import { FACTS, LINKS, PROJECTS, SHIFT_NOTE, STACK, STATEMENT } from './content';
import { Memoji } from './Memoji';
import { ProjectVisual } from './ProjectVisuals';
import { GithubGraph } from './GithubGraph';
import { Gallery } from './Gallery';
import { Sidebar } from './Sidebar';
import { MobileChat } from './MobileChat';
import { Brand } from './Brand';
import { HOME_NOTES, ROOM } from '../notes/catalog.js';
import NOTES_EN from '../notes/locales/en.js';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The hero builds in once per visit (blur to sharp, then the words light up).
const INTRO = (() => {
  try {
    const seen = window.sessionStorage.getItem('zc-intro');
    window.sessionStorage.setItem('zc-intro', '1');
    return !seen && !reducedMotion();
  } catch {
    return false;
  }
})();
if (INTRO) document.documentElement.classList.add('is-intro');

const readShift = () => (document.documentElement.dataset.shift === 'night' ? 'night' : 'day');

const jakartaClock = () => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).format(new Date());

function useShift() {
  const [shift, setShift] = useState(readShift);
  const toggle = useCallback(() => {
    setShift((current) => {
      const next = current === 'day' ? 'night' : 'day';
      const root = document.documentElement;
      root.classList.add('is-shifting');
      root.dataset.shift = next;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'night' ? '#0b0b0b' : '#fcfcfc');
      try { window.sessionStorage.setItem('zc-shift', next); } catch { /* storage blocked */ }
      window.setTimeout(() => root.classList.remove('is-shifting'), 450);
      return next;
    });
  }, []);
  return [shift, toggle];
}

function Words({ text, start = 0 }) {
  return text.split(' ').map((word, index) => (
    <span key={index} className="w" style={{ '--w': start + index }}>{word}{' '}</span>
  ));
}

function ShiftToggle({ shift, onToggle }) {
  const night = shift === 'night';
  return (
    <button type="button" className="shift" role="switch" aria-checked={night} onClick={onToggle}>
      <svg className="shift-icon" viewBox="0 0 24 24" aria-hidden="true">
        {night
          ? <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
          : <><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.3M12 19.2v2.3M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.3M19.2 12h2.3M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" /></>}
      </svg>
      <span className="shift-label">{night ? 'Night shift' : 'Day shift'}</span>
      <span className="shift-track" aria-hidden="true"><span className="shift-knob" /></span>
    </button>
  );
}

function ProjectCard({ project, size }) {
  const body = (
    <>
      <div className="card-visual" aria-hidden="true"><ProjectVisual id={project.id} /></div>
      <div className="card-body">
        <p className="card-meta">{project.meta}</p>
        <h3>{project.name}{project.external && <span className="ext" aria-hidden="true"> ↗</span>}</h3>
        <p>{project.line}</p>
      </div>
    </>
  );
  const className = `card card-${size} card-${project.id}`;
  if (!project.href) return <article className={className}>{body}</article>;
  return (
    <a className={`${className} is-link`} href={project.href} {...(project.external ? { target: '_blank', rel: 'noreferrer' } : {})}>
      {body}
    </a>
  );
}

export function HomePage() {
  const [shift, toggleShift] = useShift();
  const [clock, setClock] = useState(jakartaClock);
  const night = shift === 'night';
  const awake = night ? STATEMENT.night : STATEMENT.day;
  const asleep = night ? STATEMENT.day : STATEMENT.night;
  const leadWords = STATEMENT.lead.split(' ').length;
  const [ds, craft, owa, cmap, ckl] = PROJECTS;

  useEffect(() => {
    const tick = window.setInterval(() => setClock(jakartaClock()), 15_000);
    return () => window.clearInterval(tick);
  }, []);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Sidebar shift={shift} />
      <MobileChat />
      <div className="sheet">
      <header className="top">
        <Brand />
        <nav className="top-nav" aria-label="Main">
          <a href="#projects">Projects</a>
          <a href="#philosophy">Philosophy</a>
          <a href={LINKS.playground}>Playground</a>
          <a href={LINKS.portfolio}>Portfolio</a>
        </nav>
        <ShiftToggle shift={shift} onToggle={toggleShift} />
      </header>

      <main id="main">
        <section className="hero" aria-label="Introduction">
          <div className="text-col">
            <div data-enter style={{ '--i': 0 }}><Memoji shift={shift} /></div>
            <h1 className="statement" key={shift} data-enter style={{ '--i': 1 }}>
              <Words text={STATEMENT.lead} />
              <Words text={awake} start={leadWords} />
              <span className="statement-asleep">{asleep}</span>
            </h1>
            <p className="hero-note" data-enter style={{ '--i': 2 }}>{SHIFT_NOTE[shift]}</p>
          </div>
        </section>

        <section id="projects" className="section" aria-labelledby="projects-title">
          <div className="text-col">
            <h2 id="projects-title">ZakaCoding projects</h2>
            <p className="lede">The five Zaka would show first. The rest, from a logistics ERP to older freelance work, are in the portfolio.</p>
          </div>
          <div className="wrap">
            <div className="cards cards-two">
              <ProjectCard project={ds} size="lg" />
              <ProjectCard project={craft} size="lg" />
            </div>
            <div className="cards cards-three">
              <ProjectCard project={owa} size="sm" />
              <ProjectCard project={cmap} size="sm" />
              <ProjectCard project={ckl} size="sm" />
            </div>
            <a className="text-link" href={LINKS.work}>See all projects <span aria-hidden="true">→</span></a>
          </div>
        </section>

        <section id="github" className="section" aria-labelledby="github-title">
          <div className="text-col">
            <h2 id="github-title">The work so far</h2>
            <p className="lede">Four numbers, then a year of GitHub, pulled from his profile every day. Under it, the tools he uses most.</p>
          </div>
          <div className="wrap">
            <ul className="facts">
              {FACTS.map((fact) => (
                <li key={fact.value}><b>{fact.value}</b><span>{fact.label}</span></li>
              ))}
            </ul>
            <GithubGraph />
            <dl className="stack">
              {STACK.map((row) => (
                <div className="stack-row" key={row.label}>
                  <dt>{row.label}</dt>
                  <dd>
                    <ul>
                      {row.tools.map(([icon, name, tone]) => (
                        <li className="tool" key={name}>
                          <img className={tone === 'ink' ? 'ic-ink' : undefined} src={`/home/icons/${icon}.svg`} width="18" height="18" alt="" />
                          {name}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="philosophy" className="section" aria-labelledby="philosophy-title">
          <div className="philosophy-art" aria-hidden="true" />
          <div className="text-col">
            <h2 id="philosophy-title">{ROOM.title}</h2>
            <p className="lede">Working notes, shared before they are finished. The first set starts with a time-travel film and ends with a trading plan written as data. Written in Bahasa Indonesia, and translated into English, Japanese and Chinese.</p>
            <ol className="notes">
              {HOME_NOTES.map((note, index) => (
                <li key={note.slug}>
                  <a href={`${ROOM.path}en/${note.slug}/`}>
                    <span className="notes-n">{String(index + 1).padStart(2, '0')}</span>
                    <span className="notes-t">{NOTES_EN.notes[note.slug].title}</span>
                    <span className="notes-s">{NOTES_EN.notes[note.slug].line}</span>
                  </a>
                </li>
              ))}
            </ol>
            <a className="text-link" href={`${ROOM.path}en/`}>Read all the notes <span aria-hidden="true">→</span></a>
          </div>
        </section>

        <section id="contact" className="section section-contact" aria-labelledby="contact-title">
          <div className="text-col">
            <h2 id="contact-title">Contact</h2>
            <p className="lede">For a job, a project, or a question about one of the tools above. Write in English or Bahasa Indonesia.</p>
            <p className="say-hi">
              Email <a href={LINKS.email}>hello@zakacoding.dev</a> or message him on <a href={LINKS.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>. <a href={LINKS.cv} download="Zaka-Noor-CV.pdf">His CV</a> fits on one page.
            </p>
          </div>
          <Gallery />
        </section>
      </main>

      <footer className="foot">
        <div className="foot-row">
          <p>Zaka Noor · Jakarta, <time>{clock}</time> WIB · {shift} shift</p>
          <nav aria-label="Elsewhere">
            <a href={LINKS.github} target="_blank" rel="noreferrer">GitHub</a>
            <a href={LINKS.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={LINKS.portfolio}>Portfolio</a>
          </nav>
        </div>
        <p className="foot-small">© 2021–{new Date().getFullYear()} Zaka M. Noor. ZakaCoding™ and the <a href={LINKS.logoMotion}>Za{'</'} logo</a> are trademarks of Zaka M. Noor.</p>
        <p className="foot-small">Gallery objects from The Met Open Access (CC0). Other product names and logos are trademarks of their owners.</p>
      </footer>
      </div>
    </>
  );
}
