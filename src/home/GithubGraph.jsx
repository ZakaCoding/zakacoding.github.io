/* eslint-disable react/prop-types */
import { memo, useEffect, useRef, useState } from 'react';
import { LINKS } from './content';
import { GameActors, GameFoot, PlayButton, useYearGame } from './YearGame';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_MS = 86_400_000;

// The squares only change with the data; the game marks them on the DOM directly.
const Squares = memo(function Squares({ data, start }) {
  if (!data) return Array.from({ length: 53 * 7 }, (_, index) => <span key={index} data-l="0" />);
  return data.weeks.flatMap((days, week) => days.map(([count, level], day) => {
    const date = new Date(start + (week * 7 + day) * DAY_MS).toISOString().slice(0, 10);
    return <span key={date} data-l={level} title={`${count} on ${date}`} />;
  }));
});

// Reads /data/github-contributions.json. A daily workflow on main
// (.github/workflows/github-contributions.yml) rewrites it on gh-pages, and
// every build refreshes it too (scripts/fetch-github-contributions.mjs).
export function GithubGraph() {
  const [data, setData] = useState(null);
  const scroller = useRef(null);
  const game = useYearGame(data, scroller);
  const { view } = game;

  useEffect(() => {
    let alive = true;
    fetch('/data/github-contributions.json', { cache: 'no-cache' })
      .then((response) => (response.ok ? response.json() : null))
      .then((json) => alive && json && setData(json))
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  // On a narrow screen the graph scrolls sideways: start at this week.
  useEffect(() => {
    if (data && scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, [data]);

  const start = data ? Date.parse(`${data.start}T00:00:00Z`) : 0;
  const months = [];
  if (data) {
    let last = -1;
    data.weeks.forEach((_, week) => {
      const month = new Date(start + week * 7 * DAY_MS).getUTCMonth();
      if (month !== last && week > 0 && week < data.weeks.length - 2) months.push({ week, label: MONTHS[month] });
      last = month;
    });
  }
  const total = data ? data.total.toLocaleString('en-US') : '';

  return (
    <div className={view ? 'gh is-playing' : 'gh'} data-phase={view?.phase} data-ai={view?.ai || undefined} ref={game.card} {...game.handlers}>
      <div className="gh-inner">
        <div className="gh-scroll" ref={scroller}>
          <div className="gh-months" aria-hidden="true">
            {months.map((month) => <span key={month.week} style={{ gridColumn: `${month.week + 1} / span 4` }}>{month.label}</span>)}
          </div>
          <div className="gh-stage" ref={game.stage} {...game.stageProps}>
            <div className="gh-grid" ref={game.grid} role="img" aria-label={data ? `${total} GitHub contributions in the last year` : 'GitHub contributions, loading'}>
              <Squares data={data} start={start} />
            </div>
            {view && <GameActors game={game} />}
          </div>
        </div>
        {view
          ? <GameFoot game={game} />
          : (
            <div className="gh-foot">
              <a href={LINKS.github} target="_blank" rel="noreferrer"><b>{total || '…'}</b> contributions in the last year</a>
              <span className="gh-legend" aria-hidden="true">Less <i data-l="0" /><i data-l="1" /><i data-l="2" /><i data-l="3" /><i data-l="4" /> More</span>
              <PlayButton game={game} />
            </div>
          )}
      </div>
    </div>
  );
}
