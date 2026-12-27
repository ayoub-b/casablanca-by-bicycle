// What this machine can carry. A phone gets smaller pictures and builds its picture more slowly. Should a start end in a crash
// (a phone closes a page that asks for too much), the next one asks for less, and the third failure stops and says so instead of going round in circles.
// iPadOS often reports a desktop Mac, and a trackpad can be primary.
import {clientInfo,interruptedTab} from './diagnostics.js';
const ua=globalThis.navigator?.userAgent || '';
export const IPAD=/iPad/.test(ua) || (/Macintosh/.test(ua) &&
  (/Mobile\//.test(ua) || globalThis.navigator?.maxTouchPoints>1));
export const IPHONE=/iPhone|iPod/.test(ua);
export const PHONE = IPAD || IPHONE || matchMedia('(pointer:coarse)').matches;
export const LIGHT_START=new URLSearchParams(globalThis.location?.search).get('startup')==='light';
const KEY = 'casa.start', read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, write = v => { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch { /* private window */ } };
const was = read(), fresh = was.n && Date.now() - was.t < 9e5;
/** How many starts in a row did not work out, and where the last one ended. */
export const falls = fresh ? was.n : 0, fell = fresh ? was.at : '';
/** 0: as the machine allows; 1: after one failed start; 2: after two. */
// A ride may be interrupted long after the startup counter has cleared.
// Select the recovery budget before any material requests its first image.
export const RECOVERING=IPHONE && interruptedTab(clientInfo());
export const THRIFT = LIGHT_START || RECOVERING ? 2 : Math.min(2, falls);
/** Notes how far this start has come. */
export const mark = at => write({ n: falls + 1, at, t: Date.now() });
/** The start worked. */
let good=false, retrying=false;
export const landed=()=>{good=true;write(null)};
/** The page is left on purpose: this start does not count. A crash never says goodbye. */
export const left = () => {
  // A pagehide from the retry button must not reinstate the third failure.
  if(!retrying)write(!good && falls ? { n: falls, at: fell, t: Date.now() } : null);
};
/** Forget the failures and begin once more. */
export const retry = () => { retrying=true; write({ n: 2, at: fell, t: Date.now() }); location.reload(); };
