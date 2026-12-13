import { useState } from 'react';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The official logo (public/logo/logo.svg), inline so that its bars can move.
// On load, and again on hover, Za arrives and the second tile slides out from
// behind it as K. Its bars then cross into A (Λ) and fold back into "</":
// ZaK, ZaKA, ZakaCoding. Every shape is copied verbatim from logo.svg; only the
// groups and the motion (home.css, .brand-logo) are added. Without motion it is
// the official logo, unchanged.
const ZA = 'M283.666 323.207V361H109.936V323.207L231.518 174.379V173.793H109.936V136H283.666V173.793L162.523 322.621V323.207H283.666ZM443.188 273.988C443.188 259.34 438.012 246.791 427.66 236.342C417.406 225.893 404.906 220.668 390.16 220.668C375.512 220.668 362.963 225.941 352.514 236.488C342.162 246.938 336.986 259.438 336.986 273.988C336.986 288.832 342.162 301.527 352.514 312.074C362.963 322.523 375.512 327.748 390.16 327.748C405.004 327.748 417.553 322.523 427.807 312.074C438.061 301.527 443.188 288.832 443.188 273.988ZM443.188 361V333.168H442.602C437.035 342.348 429.32 350.16 419.457 356.605C409.691 362.953 398.119 366.127 384.74 366.127C359.154 366.127 337.377 357.338 319.408 339.76C301.537 322.084 292.602 300.16 292.602 273.988C292.602 248.012 301.537 226.234 319.408 208.656C337.377 190.98 359.154 182.143 384.74 182.143C408.373 182.143 427.66 192.25 442.602 212.465H443.188V187.27H485.814V361H443.188Z';

export function Brand() {
  const [take, setTake] = useState(0);
  const [playing, setPlaying] = useState(() => !reducedMotion());

  const replay = (event) => {
    if (event.pointerType === 'touch' || playing || reducedMotion()) return;
    setTake((n) => n + 1); // a fresh <svg> restarts every animation
    setPlaying(true);
  };

  return (
    <a className="brand" href="/" aria-label="Zaka Noor, home" onPointerEnter={replay}>
      <span className="brand-mark">
        <svg
          key={take}
          className={playing ? 'brand-logo is-playing' : 'brand-logo'}
          width="59.17"
          height="28"
          viewBox="0 0 1082 512"
          fill="none"
          aria-hidden="true"
          focusable="false"
          onAnimationEnd={(event) => { if (event.animationName === 'logo-slash') setPlaying(false); }}
        >
          <g className="t2">
            <rect x="570" width="512" height="512" rx="50" fill="black" />
            <g className="b b-lower"><rect x="845.822" y="354.283" width="37.9892" height="228.315" rx="18.9946" transform="rotate(120 845.822 354.283)" fill="white" /></g>
            <g className="b b-upper"><rect x="826.736" y="142.854" width="37.9892" height="228.315" rx="18.9946" transform="rotate(60 826.736 142.854)" fill="white" /></g>
            <g className="b b-slash"><rect x="987.036" y="74.1604" width="38.2725" height="374.324" rx="19.1363" transform="rotate(20 987.036 74.1604)" fill="white" /></g>
          </g>
          <g className="t1">
            <rect width="512" height="512" rx="50" fill="black" />
            <path d={ZA} fill="white" />
          </g>
        </svg>
      </span>
      <span className="brand-name">Zaka Noor</span>
    </a>
  );
}
