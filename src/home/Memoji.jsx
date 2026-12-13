/* eslint-disable react/prop-types */
import { useCallback, useEffect, useRef, useState } from 'react';
import portrait from '../assets/image/zaka-memoji-screenlit.webp';
import quarterBlink from '../assets/image/zaka-memoji-quarter-blink-eyes.webp';
import halfBlink from '../assets/image/zaka-memoji-half-blink-eyes.webp';
import closedBlink from '../assets/image/zaka-memoji-blink-eyes.webp';
import { BUBBLE } from './content';

// Eye layers are 550 × 345 crops placed at (315, 385) on the 1120 × 1404
// portrait (references/memoji/home-reaction-assets.md).
const BLINK_FRAMES = ['quarter', 'half', 'closed', 'half', 'quarter', null];
const EYES = { quarter: quarterBlink, half: halfBlink, closed: closedBlink };
const TYPE_MS = 24;
const RESET_MS = 20_000;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Memoji({ shift }) {
  const [clicks, setClicks] = useState(0);
  const [typed, setTyped] = useState('');
  const [blink, setBlink] = useState(null);
  const blinkTimers = useRef([]);
  const lines = BUBBLE[shift];
  const line = lines[Math.min(clicks, lines.length - 1)];

  const runBlink = useCallback(() => {
    blinkTimers.current.forEach(window.clearTimeout);
    blinkTimers.current = BLINK_FRAMES.map((frame, index) => window.setTimeout(() => setBlink(frame), index * 34));
  }, []);

  // A new shift starts the conversation over.
  useEffect(() => setClicks(0), [shift]);

  // Blink every 4 to 7 seconds.
  useEffect(() => {
    if (reducedMotion()) return undefined;
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        if (!document.hidden) runBlink();
        schedule();
      }, 4000 + Math.random() * 3000);
    };
    schedule();
    return () => {
      window.clearTimeout(timer);
      blinkTimers.current.forEach(window.clearTimeout);
    };
  }, [runBlink]);

  // The bubble types its line out.
  useEffect(() => {
    if (reducedMotion()) {
      setTyped(line);
      return undefined;
    }
    let index = 0;
    setTyped('');
    const timer = window.setInterval(() => {
      index += 1;
      setTyped(line.slice(0, index));
      if (index >= line.length) window.clearInterval(timer);
    }, TYPE_MS);
    return () => window.clearInterval(timer);
  }, [line]);

  // After 20 quiet seconds he goes back to the first line.
  useEffect(() => {
    if (clicks === 0) return undefined;
    const timer = window.setTimeout(() => setClicks(0), RESET_MS);
    return () => window.clearTimeout(timer);
  }, [clicks]);

  const onClick = () => {
    if (!reducedMotion()) runBlink();
    setClicks((count) => (count + 1) % lines.length);
  };

  return (
    <div className="memoji">
      <button type="button" className="memoji-tile" onClick={onClick} aria-label="Zaka's memoji. Press it for another line.">
        <span className="memoji-stage" aria-hidden="true">
          <img className="memoji-portrait" src={portrait} width="1120" height="1404" alt="" />
          {Object.entries(EYES).map(([frame, src]) => (
            <img key={frame} className={`memoji-eyes${blink === frame ? ' is-on' : ''}`} src={src} width="550" height="345" alt="" />
          ))}
        </span>
      </button>
      <p className="bubble">
        <span className="sr-only" aria-live="polite">{line}</span>
        <span aria-hidden="true">{typed}<span className="bubble-ghost">{line.slice(typed.length)}</span></span>
      </p>
    </div>
  );
}
