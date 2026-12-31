/* Runs in <head> of the home page and the notes (/notes/), before anything paints. */
(() => {
  const { search } = window.location;

  // The portfolio used to live at /#/…; old links keep working, whether the
  // page opens on one or a link changes the hash later.
  const moveOldRoute = () => {
    const { search: query, hash: route } = window.location;
    if (/^#\/operator(?:[/?]|$)/.test(route)) {
      window.location.replace(`/operator/${query}${route}`);
      return true;
    }
    if (/^#\//.test(route)) {
      window.location.replace(`/portfolio/${query}${route.replace(/^#\/about(?=[/?]|$)/, '#/playground')}`);
      return true;
    }
    return false;
  };
  window.addEventListener('hashchange', moveOldRoute);
  if (moveOldRoute()) return;

  // Day shift 06:00–18:00 Jakarta time, night shift otherwise. A choice made
  // with the toggle holds for the rest of the visit.
  // ?shift=day or ?shift=night opens a given shift (handy for previews).
  let shift = new URLSearchParams(search).get('shift');
  if (shift === 'day' || shift === 'night') {
    try { window.sessionStorage.setItem('zc-shift', shift); } catch { /* storage blocked */ }
  } else {
    try { shift = window.sessionStorage.getItem('zc-shift'); } catch { /* storage blocked */ }
  }
  if (shift !== 'day' && shift !== 'night') {
    const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Jakarta' }).format(new Date()));
    shift = hour >= 6 && hour < 18 ? 'day' : 'night';
  }
  document.documentElement.dataset.shift = shift;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', shift === 'night' ? '#0b0b0b' : '#fcfcfc');

  // The sidebar (desktop and tablet) starts closed; one opened stays open for the visit.
  let side = null;
  try { side = window.sessionStorage.getItem('zc-side'); } catch { /* storage blocked */ }
  document.documentElement.dataset.side = side === 'open' && window.matchMedia('(min-width: 768px)').matches ? 'open' : 'closed';
})();
