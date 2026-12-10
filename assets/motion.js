/* Motion: fades sections in as they scroll into view and counts numbers up.
   Calm, Apple-style. Does nothing when the visitor has "Reduce motion" turned on,
   or when the browser lacks IntersectionObserver; content is then simply shown. */
'use strict';

(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const enabled = () => !reduce.matches && 'IntersectionObserver' in window;
  let io = null;

  function onSeen(entries) {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      el.classList.add('in');
      io.unobserve(el);
      // Clear the stagger delay so later hover/press transitions are not delayed.
      setTimeout(() => { el.style.transitionDelay = ''; }, 1400);
    });
  }

  /* Fade-and-rise each element when it first scrolls into view.
     step = milliseconds between items in the same group (stagger). */
  function observe(els, step) {
    if (!enabled()) return;
    if (!io) io = new IntersectionObserver(onSeen, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
    Array.from(els).forEach((el, i) => {
      if (el.classList.contains('reveal')) return;
      el.classList.add('reveal');
      if (step) el.style.transitionDelay = `${Math.min(i, 6) * step}ms`;
      io.observe(el);
    });
  }

  /* Count a figure such as "3/4" or "+2" up from zero; the final text is always exact. */
  function countUp(el, delay) {
    const final = el.textContent;
    const m = final.match(/^([+-]?)(\d+)(.*)$/);
    if (!enabled() || !m) return;
    const to = Number(m[2]);
    const start = performance.now() + (delay || 0);
    const dur = 900;
    el.textContent = `${m[1] && to ? m[1] : ''}0${m[3]}`;
    function frame(now) {
      const k = Math.min(1, Math.max(0, (now - start) / dur));
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = `${m[1]}${Math.round(to * eased)}${m[3]}`;
      if (k < 1) requestAnimationFrame(frame); else el.textContent = final;
    }
    requestAnimationFrame(frame);
  }

  window.Motion = { enabled, observe, countUp };

  document.addEventListener('DOMContentLoaded', () => {
    if (!enabled()) return;
    document.documentElement.classList.add('motion');
    const $$ = s => document.querySelectorAll(s);
    // Guide page
    observe($$('.methods > .method'), 70);
    observe($$('.never > div'), 90);
    observe($$('.steps > li'), 80);
    observe($$('.section-head, .spot, .share-panel, .more'), 0);
  });
})();
