// Everything that listens or animates stops when the page is left, because Next.js changes pages without a reload.
export const life = { signal: new AbortController().signal };
export const begin = () => {
  const c = new AbortController();
  life.signal = c.signal;
  return () => c.abort();
};
export const keep = (observer) => {
  life.signal.addEventListener("abort", () => observer.disconnect());
  return observer;
};
export const frame = (fn) => {
  const s = life.signal;
  return requestAnimationFrame((t) => s.aborted || fn(t));
};
export const later = (fn, ms) => {
  const s = life.signal;
  return setTimeout(() => s.aborted || fn(), ms);
};
