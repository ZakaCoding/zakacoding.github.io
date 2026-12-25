/* eslint-disable react/prop-types, react-refresh/only-export-components */
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { createRival } from './yearAi';
import { DOWN, LEFT, RIGHT, UP, createGame } from './yearMaze';

// Plays yearMaze.js on the squares of the GitHub graph. The loop writes to the
// DOM directly; React only hears about the score, the lives and the phase.

const KEYS = {
  ArrowUp: UP, ArrowRight: RIGHT, ArrowDown: DOWN, ArrowLeft: LEFT,
  KeyW: UP, KeyD: RIGHT, KeyS: DOWN, KeyA: LEFT,
};
const CAUGHT_BY = { bug: 'A bug', deadline: 'A deadline', creep: 'Scope creep' };
const GHOST_IDS = ['bug', 'deadline', 'creep'];
const BEST_KEY = 'zc-year-best';
const ENOUGH_DAYS = 30; // fewer than this and there is no maze worth playing
const SWIPE = 16;
const CAUGHT_MS = 900;
const LAST_KEYS_MS = 900; // arrows still in flight when the game ends must not scroll the page
const ENDED = ['over', 'won'];
const LEVEL_NOTE_MS = 3200;
const AI_EVERY = 3; // seconds of play between an answer and the next question

const LEVEL_NOTES = {
  2: 'The ghosts stop taking breaks.',
  3: 'The ghosts hunt as a team.',
  4: 'The big squares work half as long.',
};

const number = (value) => value.toLocaleString('en-US');
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

const readBest = () => {
  try { return Number(window.localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
};
const saveBest = (score) => {
  try { window.localStorage.setItem(BEST_KEY, String(score)); } catch { /* storage blocked */ }
};

function describe(game, touch, best, ai) {
  const by = CAUGHT_BY[game.by];
  const got = `${by} got you${ai.led ? ', on orders from Zaka’s AI' : ''}`;
  const move = touch ? 'Swipe' : 'Press an arrow key';
  switch (game.phase) {
    case 'ready':
      if (game.by) return `${got}. ${game.lives === 1 ? 'One life' : 'Two lives'} left.`;
      return touch
        ? 'Swipe to move. The big squares scare the ghosts.'
        : 'Arrow keys to move. The big squares, his busiest days, scare the ghosts.';
    case 'paused': return `Paused. ${move} to go on.`;
    case 'caught': return `${got}.`;
    case 'over': return `${ai.led ? got : `${by} got you, for good`}.${best > game.score ? ` Your best is ${number(best)}.` : ''}`;
    case 'won': return ai.led
      ? `You beat Zaka’s AI, and ate his whole year in ${clock(game.seconds)}.`
      : `His whole year, eaten in ${clock(game.seconds)}. He’ll have to start over.`;
    default: return ai.note;
  }
}

export function useYearGame(data, scroller) {
  const card = useRef(null);
  const stage = useRef(null);
  const grid = useRef(null);
  const actors = useRef({});
  const controls = useRef(null);
  const opener = useRef(null);
  const [round, setRound] = useState(0); // 0: the plain graph
  const [view, setView] = useState(null);

  // The board and its ghosts have to be on the page before the effect below runs.
  const play = useCallback(() => {
    setView((current) => current ?? { phase: 'ready', score: 0, total: data.total, lives: 3, level: 1, ai: false, say: '' });
    setRound((current) => current + 1);
  }, [data]);
  const quit = useCallback(() => {
    setRound(0);
    setView(null);
    // The Play button comes back with the plain graph; give it the focus.
    window.requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }, []);

  useLayoutEffect(() => {
    if (!round || !data) return undefined;
    const game = createGame(data.weeks);
    const { maze } = game;
    const squares = [...grid.current.children];
    const touch = window.matchMedia('(pointer: coarse)').matches;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const middle = maze.cols / 2;
    let best = readBest();
    let pitch = 0;
    let frame = 0;
    let before = 0;
    let timer = 0;
    let endedAt = 0;
    let noteTimer = 0;
    let nextAsk = 0;
    let asking = false;
    let gone = false;
    const rival = createRival();
    const ai = { joined: false, led: false, note: '' }; // led: Zaka's AI has given at least one order

    const show = () => {
      if (ENDED.includes(game.phase)) {
        endedAt = performance.now();
        if (game.score > best) { best = game.score; saveBest(best); }
      }
      setView({ phase: game.phase, score: game.score, total: game.total, lives: game.lives, level: game.level, ai: game.commanded(), say: describe(game, touch, best, ai) });
    };
    const note = (text, stay = false) => {
      window.clearTimeout(noteTimer);
      ai.note = text;
      if (!stay) noteTimer = window.setTimeout(() => { ai.note = ''; show(); }, LEVEL_NOTE_MS);
    };
    const onLevel = (level) => {
      if (level === 2) rival.warmUp();
      note(`Level ${level}. ${LEVEL_NOTES[level]}`);
    };
    // Not every game: the Worker draws whether the AI joins, and from which level.
    const onJoin = () => {
      ai.joined = true;
      game.takeover();
      note(`Level ${game.level}. Zaka’s AI is taking over the ghosts.`, true);
      show();
    };
    // Ask, wait for the answer, play a few seconds, ask again. Paused games ask nothing.
    const consult = async () => {
      asking = true;
      const plan = await rival.ask(game.board());
      asking = false;
      if (gone) return;
      nextAsk = game.seconds + AI_EVERY;
      if (plan) {
        game.command(plan.orders);
        ai.led = true;
        if (plan.say) note(`Zaka’s AI: ${plan.say}`, true);
      } else if (rival.lost()) {
        note(ai.led ? 'Zaka’s AI left. The ghosts are on their own.' : 'Zaka’s AI is busy. The ghosts are on their own.');
      }
      show();
    };

    // The year turns into a maze from the middle outwards.
    squares.forEach((square, cell) => {
      square.style.setProperty('--wait', `${Math.round(Math.abs(Math.floor(cell / 7) - middle) * 9)}ms`);
      if (!maze.open[cell]) square.dataset.g = 'wall';
      else if (maze.power.has(cell)) square.dataset.g = 'power';
      else square.dataset.g = maze.food[cell] ? 'food' : 'path';
    });

    const follow = (x, jump) => {
      const box = scroller.current;
      const room = box.scrollWidth - box.clientWidth;
      if (room <= 0) return;
      const goal = Math.min(room, Math.max(0, x - box.clientWidth / 2));
      box.scrollLeft = jump ? goal : box.scrollLeft + (goal - box.scrollLeft) * 0.14;
    };
    const paint = (jump = false) => {
      const put = (element, actor) => {
        const [x, y] = game.position(actor);
        element.style.transform = `translate(${x * pitch}px, ${y * pitch}px)`;
        return x * pitch;
      };
      const { player, ghosts, scaredFor } = game;
      const chomper = actors.current.player;
      follow(put(chomper, player) + pitch / 2, jump);
      chomper.dataset.facing = player.facing;
      chomper.dataset.still = player.dir === null;
      ghosts.forEach((ghost) => {
        const element = actors.current[ghost.id];
        put(element, ghost);
        element.dataset.look = ghost.dir ?? '';
        element.dataset.mood = ghost.away ? 'away' : ghost.scared ? (scaredFor < 2 ? 'waking' : 'scared') : 'hunting';
      });
    };
    const measure = () => {
      // Fractions matter: a rounded pitch is half a square off by August.
      const gap = parseFloat(getComputedStyle(grid.current).columnGap) || 0;
      pitch = (grid.current.getBoundingClientRect().width + gap) / maze.cols;
      stage.current.style.setProperty('--cell', `${pitch - gap}px`);
      paint(true);
    };

    const loop = (now) => {
      frame = 0;
      const seconds = Math.min(0.05, (now - before) / 1000);
      before = now;
      const phase = game.phase;
      const events = game.tick(seconds);
      events.forEach((event) => {
        if (event.type === 'eat') squares[event.cell].dataset.g = 'eaten';
        if (event.type === 'level') onLevel(event.level);
      });
      if (game.phase === 'running' && rival.joins(game.level)) {
        if (!ai.joined) onJoin();
        if (!asking && !rival.lost() && game.seconds >= nextAsk) consult();
      }
      paint();
      if (events.length || game.phase !== phase) show();
      if (game.phase === 'running') frame = window.requestAnimationFrame(loop);
      if (game.phase === 'caught') {
        timer = window.setTimeout(() => { game.regroup(); paint(); measure(); show(); }, CAUGHT_MS);
      }
    };
    const pause = () => { if (game.pause()) show(); };

    controls.current = {
      steer(dir) {
        const phase = game.phase;
        game.steer(dir);
        if (game.phase !== 'running') return;
        if (phase !== 'running') show();
        if (!frame) { before = performance.now(); frame = window.requestAnimationFrame(loop); }
      },
      pause,
      resume() { if (game.phase === 'paused') { stage.current.focus({ preventScroll: true }); this.steer(game.player.facing); } },
      phase: () => game.phase,
      justEnded: () => performance.now() - endedAt < LAST_KEYS_MS,
    };

    measure();
    show();
    stage.current.focus({ preventScroll: true });
    const box = card.current.getBoundingClientRect();
    if (box.top < 80 || box.bottom > window.innerHeight - 16) card.current.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });

    // Nobody loses a life to a tab they are not looking at.
    const onHidden = () => { if (document.hidden) pause(); };
    document.addEventListener('visibilitychange', onHidden);
    const sight = new IntersectionObserver(([entry]) => { if (entry.intersectionRatio < 0.5) pause(); }, { threshold: [0, 0.5, 1] });
    sight.observe(stage.current);
    const resize = new ResizeObserver(measure);
    resize.observe(stage.current);

    return () => {
      gone = true;
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.clearTimeout(noteTimer);
      document.removeEventListener('visibilitychange', onHidden);
      sight.disconnect();
      resize.disconnect();
      controls.current = null;
      squares.forEach((square) => { delete square.dataset.g; });
    };
  }, [round, data, scroller]);

  const playing = Boolean(view);
  const swipe = useRef(null);

  const handlers = playing ? {
    onKeyDown(event) {
      const board = controls.current;
      if (!board || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape') { event.preventDefault(); quit(); return; }
      const dir = KEYS[event.code] ?? KEYS[event.key];
      const onStage = event.target === stage.current;
      if (ENDED.includes(board.phase())) {
        if (dir !== undefined && board.justEnded()) event.preventDefault();
        if (event.key === 'Enter' && onStage) { event.preventDefault(); play(); }
      } else if (dir !== undefined) {
        event.preventDefault();
        board.steer(dir);
      } else if (event.code === 'KeyP' || (event.code === 'Space' && onStage)) {
        event.preventDefault();
        if (event.repeat) return;
        if (board.phase() === 'paused') board.resume(); else board.pause();
      }
    },
    onBlur(event) {
      if (!card.current.contains(event.relatedTarget)) controls.current?.pause();
    },
  } : {};

  // A finger can steer without lifting: every short stretch is a new turn.
  const stageProps = playing ? {
    tabIndex: 0,
    role: 'application',
    'aria-label': 'Game board. Arrow keys move, P pauses, Escape quits.',
    onPointerDown(event) { swipe.current = [event.clientX, event.clientY]; event.currentTarget.setPointerCapture(event.pointerId); },
    onPointerMove(event) {
      if (!swipe.current || ENDED.includes(controls.current?.phase())) return;
      const dx = event.clientX - swipe.current[0];
      const dy = event.clientY - swipe.current[1];
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE) return;
      swipe.current = [event.clientX, event.clientY];
      controls.current?.steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? RIGHT : LEFT) : (dy > 0 ? DOWN : UP));
    },
    onPointerUp() { swipe.current = null; },
    onPointerCancel() { swipe.current = null; },
  } : {};

  const ready = Boolean(data) && data.weeks.flat().filter(([count]) => count > 0).length >= ENOUGH_DAYS;
  return { card, stage, grid, actors, controls, opener, view, ready, play, quit, handlers, stageProps };
}

function Chomper() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path className="jaw jaw-top" d="M8 8h7.5a7.5 7.5 0 0 0-15 0Z" />
      <path className="jaw jaw-low" d="M8 8h7.5a7.5 7.5 0 0 1-15 0Z" />
    </svg>
  );
}

export function PlayButton({ game }) {
  if (!game.ready) return null;
  return (
    <button type="button" className="gh-button gh-play" ref={game.opener} onClick={game.play}>
      <Chomper />
      Play his year
    </button>
  );
}

export function GameActors({ game }) {
  const keep = (id) => (element) => { game.actors.current[id] = element; };
  return (
    <div className="gh-actors" aria-hidden="true">
      {GHOST_IDS.map((id) => (
        <div key={id} className={`actor ghost ghost-${id}`} ref={keep(id)}>
          <svg viewBox="0 0 16 16">
            <path className="ghost-body" d="M1.5 15V7.5a6.5 6.5 0 0 1 13 0V15l-2.6-1.8L9.3 15 8 13.6 6.7 15l-2.6-1.8Z" />
            <g className="ghost-eyes">
              <ellipse cx="5.6" cy="7.4" rx="1.4" ry="1.9" />
              <ellipse cx="10.4" cy="7.4" rx="1.4" ry="1.9" />
              {/* On orders from Zaka's AI the eyes become a visor. */}
              <rect x="3.2" y="5.5" width="9.6" height="3.4" rx="1.7" />
            </g>
          </svg>
        </div>
      ))}
      <div className="actor chomper" ref={keep('player')}><Chomper /></div>
    </div>
  );
}

// Keeps the keyboard focus on the board when a button is clicked with a mouse.
const keepFocus = (event) => event.preventDefault();

export function GameFoot({ game }) {
  const { view, controls, play, quit } = game;
  const ended = ENDED.includes(view.phase);
  return (
    <div className="gh-foot">
      <p className="gh-score">Level {view.level} · <b>{number(view.score)}</b> <span className="gh-of">of {number(view.total)} <span className="gh-eaten">eaten</span></span></p>
      <p className="gh-say" role="status">{view.say}</p>
      <span className="gh-lives" role="img" aria-label={`Lives left: ${view.lives}`}>
        {Array.from({ length: 3 }, (_, index) => <span key={index} className={index < view.lives ? '' : 'is-lost'}><Chomper /></span>)}
      </span>
      <div className="gh-controls">
        {ended
          ? <button type="button" className="gh-button" onClick={play}>Play again</button>
          : (
            <button
              type="button" className="gh-button" onMouseDown={keepFocus} disabled={!['running', 'paused'].includes(view.phase)}
              onClick={() => (view.phase === 'paused' ? controls.current?.resume() : controls.current?.pause())}
            >
              {view.phase === 'paused' ? 'Resume' : 'Pause'}
            </button>
          )}
        <button type="button" className="gh-button" onClick={quit}>{ended ? 'Close' : 'Quit'}</button>
      </div>
    </div>
  );
}
