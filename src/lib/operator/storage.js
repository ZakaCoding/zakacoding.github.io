import { clearLegacyCredentials } from '../sessionMemory.js';

// Zaka Desk keeps no credential in the page. Its session is an HttpOnly cookie
// on chat.zakacoding.dev, which the server sets at sign-in, slides forward each
// time the Desk opens, and clears at sign-out. Local cleanup only removes the
// plaintext tokens older builds left in localStorage.
export const clearOperatorSession = () => {
  clearLegacyCredentials();
};

export const getOperatorDeviceName = () => {
  const userAgent = navigator.userAgent || '';
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches
    || window.navigator.standalone === true;

  if (/iPhone/i.test(userAgent)) return standalone ? 'Zaka Desk · iPhone' : 'Safari · iPhone';
  if (/iPad/i.test(userAgent) || (/Macintosh/i.test(userAgent) && navigator.maxTouchPoints > 1)) {
    return standalone ? 'Zaka Desk · iPad' : 'Safari · iPad';
  }
  if (/Macintosh/i.test(userAgent)) return 'Safari · Mac';
  return 'Zaka Desk · Web';
};
