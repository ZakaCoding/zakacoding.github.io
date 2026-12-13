import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import youthHead from '../assets/image/greek/youth-head.webp';
import kourosHead from '../assets/image/greek/kouros-head.webp';
import bronzeHorse from '../assets/image/greek/bronze-horse.webp';
import lekythos from '../assets/image/greek/lekythos.webp';
import hydria from '../assets/image/greek/hydria.webp';
import './AboutDayZine.css';

// About 03 as a scrapbook page: a typical day (facts from Zaka's public profile)
// pinned next to ancient Greek objects from The Met's Open Access collection (CC0).
// `from`/`to` are Jakarta hours; the moment that matches "now" there lights up.
const MOMENTS = [
  { time: '08:30', from: 7, to: 10, word: 'sprint', rest: 'board', title: 'Eleven people, one sprint board.', body: 'Web, mobile, DevOps and sysadmin. Whoever is blocked goes first.' },
  { time: '10:30', from: 10, to: 13, word: 'sit', rest: 'with operations', title: 'Sit with operations before touching code.', body: 'That is how a logistics process went from 20 seconds to 2–5 seconds.' },
  { time: '14:00', from: 13, to: 16, word: 'ship', rest: 'it calmly', title: 'Review, release, write it down.', body: 'Around 16 internal systems. Every incident gets a written post-mortem.' },
  { time: '16:30', from: 16, to: 19, word: '1-on-1s', rest: 'every month', title: 'People, not tickets.', body: 'The team grew from 6 to 11, and one engineer is now a supervisor.' },
  { time: '22:41', from: 19, to: 31, word: 'side', rest: 'projects wake up', title: 'Then the side projects wake up.', body: 'Design Studio, Craft and OwA. Keep scrolling.' },
];

const CARDS = [
  ['Designer Soul.', 'Developer Brain.'],
  ['Engineering lead', 'by day.'],
  ['Full-stack builder', 'by habit.'],
  ['Local-AI tinkerer', 'after hours.'],
];

const momentNow = () => {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Jakarta' }).format(new Date()));
  const shifted = hour < 7 ? hour + 24 : hour;
  return MOMENTS.findIndex((moment) => shifted >= moment.from && shifted < moment.to);
};

function BinderClip() {
  return (
    <svg className="zine-clip" viewBox="0 0 48 44" aria-hidden="true">
      <path d="M14 20 C10 8, 18 2, 22 10" fill="none" stroke="#2a2a2a" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M34 20 C38 8, 30 2, 26 10" fill="none" stroke="#2a2a2a" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M6 20 h36 l-5 20 h-26 z" fill="#1d1d1f" />
      <path d="M10 24 h28" stroke="#5b5b60" strokeWidth="1.2" />
    </svg>
  );
}

export function AboutDayZine() {
  const [now, setNow] = useState(momentNow);
  const [selected, setSelected] = useState(() => Math.max(momentNow(), 0));
  const [card, setCard] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(momentNow()), 5 * 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const active = MOMENTS[selected];
  const ring = 2 * Math.PI * 9;

  return (
    <section className="about-method about-zine" aria-labelledby="method-title">
      <span className="about-index zine-index">03 / A DAY AT THE DESK</span>

      <figure className="zine-horse">
        <span className="zine-scrap zine-scrap-horse">
          <img src={bronzeHorse} alt="Greek bronze horse figurine" width="420" height="437" loading="lazy" />
        </span>
        <figcaption>the workhorse<br />bronze, 8th c. BCE</figcaption>
      </figure>

      <div className="zine-intro">
        <h2 id="method-title">A day at the desk.</h2>
        <p>
          I lead an 11-person team at CKL Cargo and still write code. This is roughly how a
          day goes, in Jakarta time. Pick a moment.
        </p>
      </div>

      <ol className="zine-list" aria-label="A typical day">
        {MOMENTS.map((moment, index) => (
          <li key={moment.time}>
            <button
              type="button"
              className={`zine-moment ${index === selected ? 'is-selected' : ''} ${index === now ? 'is-now' : ''}`}
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              onPointerEnter={(event) => event.pointerType === 'mouse' && setSelected(index)}
            >
              <time>{moment.time}</time>
              <span><u>{moment.word}</u> {moment.rest}</span>
              <i className="zine-dot" aria-hidden="true" />
              {index === now && <b className="zine-now">now</b>}
            </button>
          </li>
        ))}
      </ol>

      <div className="zine-objects" aria-hidden="true">
        <span className="zine-scrap zine-lekythos"><img src={lekythos} alt="" width="420" height="420" loading="lazy" /></span>
        <span className="zine-scrap zine-hydria"><img src={hydria} alt="" width="420" height="420" loading="lazy" /></span>
        <span className="zine-objects-note">oil flask &amp; water jar, 5th c. BCE<br />the original coffee setup</span>
      </div>

      <div className="zine-photos">
        <figure className="zine-polaroid zine-polaroid-one">
          <BinderClip />
          <img src={youthHead} alt="Greek marble head of a youth" width="480" height="480" loading="lazy" />
          <figcaption>08:29 · before coffee</figcaption>
        </figure>
        <figure className="zine-polaroid zine-polaroid-two">
          <BinderClip />
          <img src={kourosHead} alt="Greek marble head of a smiling kouros" width="480" height="557" loading="lazy" />
          <figcaption>08:31 · after coffee</figcaption>
        </figure>
      </div>

      <div className="zine-detail" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.time}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            <strong>{active.time} — {active.title}</strong>
            <p>{active.body}</p>
          </motion.div>
        </AnimatePresence>
        <a className="zine-room-link" href="/portfolio/#/archive">the work itself is on the desk · room 03 →</a>
      </div>

      <div className="zine-cards">
        <div className="zine-cards-bar">
          <span className="zine-cards-count">
            <svg viewBox="0 0 22 22" aria-hidden="true">
              <circle cx="11" cy="11" r="9" className="zine-ring-track" />
              <circle cx="11" cy="11" r="9" className="zine-ring-fill" strokeDasharray={ring} strokeDashoffset={ring * (1 - (card + 1) / CARDS.length)} />
            </svg>
            {card + 1} / {CARDS.length}
          </span>
          <button type="button" className="zine-cards-next" onClick={() => setCard((card + 1) % CARDS.length)} aria-label="Next card">
            <span aria-hidden="true">»</span>
          </button>
        </div>
        <div className="zine-cards-stack">
          <span className="zine-card-shadow zine-card-shadow-3" aria-hidden="true" />
          <span className="zine-card-shadow zine-card-shadow-2" aria-hidden="true" />
          <span className="zine-card-shadow zine-card-shadow-1" aria-hidden="true" />
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={card}
              className="zine-card"
              initial={{ opacity: 0, x: 18, rotate: 2 }}
              animate={{ opacity: 1, x: 0, rotate: 0 }}
              exit={{ opacity: 0, x: -24, rotate: -4 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="zine-card-mark" aria-hidden="true">
                <img src="/logo/zaka.svg" alt="" width="512" height="512" />
                <img src="/logo/coding.svg" alt="" width="512" height="512" />
              </span>
              <p className="zine-card-text">{CARDS[card][0]}<br />{CARDS[card][1]}</p>
              <span className="zine-card-prompt">&gt; READY TO EXECUTE <i aria-hidden="true">_</i></span>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>


      <footer className="zine-folio">
        <span>3</span>
        <small>Images: The Metropolitan Museum of Art, Open Access (CC0)</small>
      </footer>
    </section>
  );
}
