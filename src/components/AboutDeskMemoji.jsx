import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

import portrait from '../assets/image/zaka-memoji-screenlit.webp';
import gazeEyes from '../assets/image/zaka-memoji-gaze-eyes.webp';
import quarterBlink from '../assets/image/zaka-memoji-quarter-blink-eyes.webp';
import halfBlink from '../assets/image/zaka-memoji-half-blink-eyes.webp';
import closedBlink from '../assets/image/zaka-memoji-blink-eyes.webp';

// "Desk cam": instead of floating in the air, Zaka sits at his desk reading the
// laptop. Blinks come and go on their own; when a visitor comes close he blinks,
// looks up into the camera and says hi, then goes back to work.
//
// Eye layers are feathered crops placed at (315, 385) on the 1120 × 1404
// portrait (see references/memoji/home-reaction-assets.md), so the stage keeps
// the portrait's aspect ratio and positions them in percentages.

const BLINK_FRAMES = ['quarter', 'half', 'closed', 'half', 'quarter', null];
const BLINK_FRAME_MS = 34;
const GREETINGS = ['Oh, hi there 👋', 'Caught me coding.', 'Hey, welcome in!'];

const jakartaTime = () => new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
}).format(new Date());

// Matches "A day at the desk" further along the story.
const idleStatus = () => {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Jakarta' }).format(new Date()));
  if (hour >= 7 && hour < 19) return 'At my desk';
  if (hour >= 19) return 'After hours';
  return 'Should be asleep';
};

export function AboutDeskMemoji() {
  const reducedMotion = useReducedMotion();
  const [blink, setBlink] = useState(null);
  const [lookingUp, setLookingUp] = useState(false);
  const [greeting, setGreeting] = useState(0);
  const [time, setTime] = useState(jakartaTime);
  const blinkTimers = useRef([]);
  const leaveTimer = useRef(0);
  const hasGreeted = useRef(false);

  const runBlink = useCallback(() => {
    blinkTimers.current.forEach(window.clearTimeout);
    blinkTimers.current = BLINK_FRAMES.map((frame, index) => window.setTimeout(
      () => setBlink(frame),
      index * BLINK_FRAME_MS,
    ));
  }, []);

  // Idle blinks at a natural, irregular rhythm.
  useEffect(() => {
    if (reducedMotion) return undefined;
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        if (!document.hidden) runBlink();
        schedule();
      }, 2600 + Math.random() * 3400);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, [reducedMotion, runBlink]);

  useEffect(() => {
    const tick = window.setInterval(() => setTime(jakartaTime()), 20_000);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(leaveTimer.current);
      blinkTimers.current.forEach(window.clearTimeout);
    };
  }, []);

  const notice = () => {
    window.clearTimeout(leaveTimer.current);
    if (lookingUp) return;
    if (hasGreeted.current) setGreeting((current) => (current + 1) % GREETINGS.length);
    hasGreeted.current = true;
    if (!reducedMotion) runBlink();
    setLookingUp(true);
  };

  const backToWork = (delay = 1400) => {
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => {
      if (!reducedMotion) runBlink();
      setLookingUp(false);
    }, delay);
  };

  // A tap while he's looking up gets another line out of him; leaving, blur or
  // Escape sends him back to the laptop.
  const handleClick = () => {
    if (!lookingUp) {
      notice();
      return;
    }
    window.clearTimeout(leaveTimer.current);
    setGreeting((current) => (current + 1) % GREETINGS.length);
    if (!reducedMotion) runBlink();
  };

  return (
    <motion.button
      type="button"
      className={`desk-memoji about-original-memoji ${lookingUp ? 'is-looking-up' : ''}`}
      aria-label={lookingUp ? 'Zaka looked up from his laptop. Press for another hello' : 'Say hi to Zaka, who is reading his laptop'}
      onPointerEnter={(event) => event.pointerType !== 'touch' && notice()}
      onPointerLeave={(event) => event.pointerType !== 'touch' && backToWork()}
      // Pointer presses also focus the button; only keyboard focus should greet,
      // or the click that follows would count as a second interaction.
      onFocus={(event) => event.currentTarget.matches(':focus-visible') && notice()}
      onBlur={() => backToWork(0)}
      onClick={handleClick}
      onKeyDown={(event) => event.key === 'Escape' && backToWork(0)}
      initial={reducedMotion ? false : { y: '34%' }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 120, damping: 18, mass: 0.9, delay: 0.25 }}
    >
      <span className="desk-memoji-stage" aria-hidden="true">
        <img className="desk-memoji-portrait" src={portrait} width="1120" height="1404" alt="" />
        <span className="desk-memoji-screen-light" />
        <img className="desk-memoji-eyes desk-memoji-eyes-gaze" src={gazeEyes} alt="" />
        <img className={`desk-memoji-eyes ${blink === 'quarter' ? 'is-on' : ''}`} src={quarterBlink} alt="" />
        <img className={`desk-memoji-eyes ${blink === 'half' ? 'is-on' : ''}`} src={halfBlink} alt="" />
        <img className={`desk-memoji-eyes ${blink === 'closed' ? 'is-on' : ''}`} src={closedBlink} alt="" />
      </span>

      <span className="desk-memoji-status" aria-hidden="true">
        <i />
        <span>{lookingUp ? 'Online' : idleStatus()}</span>
        <time>{time} · GMT+7</time>
      </span>

      <span className="desk-memoji-bubble" aria-live="polite">
        {lookingUp ? GREETINGS[greeting] : ''}
      </span>
    </motion.button>
  );
}
