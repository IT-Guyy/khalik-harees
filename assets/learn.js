/* "Spot the signs" exercise on the guide page. Runs fully in the browser;
   nothing is recorded or sent. */
'use strict';

/* Light/dark button. The choice lives only in this page's memory
   (document.documentElement.dataset.theme): nothing is stored. */
function initThemeToggle() {
  const btn = document.getElementById('themeToggle');
  if (!btn || btn.dataset.ready) return;
  btn.dataset.ready = '1';
  const root = document.documentElement;
  const label = btn.querySelector('.theme-label');
  const media = window.matchMedia('(prefers-color-scheme: light)');
  let chosen = false;
  function apply(theme) {
    root.dataset.theme = theme;
    label.textContent = theme === 'light' ? 'مظهر داكن' : 'مظهر فاتح';
  }
  apply(media.matches ? 'light' : 'dark');
  media.addEventListener('change', e => { if (!chosen) apply(e.matches ? 'light' : 'dark'); });
  btn.addEventListener('click', () => { chosen = true; apply(root.dataset.theme === 'light' ? 'dark' : 'light'); });
  btn.hidden = false;
}

document.addEventListener('DOMContentLoaded', function () {
  initThemeToggle();
  const card = document.getElementById('spotCard');
  if (!card) return;
  const flags = Array.from(card.querySelectorAll('.flag'));
  const total = flags.length;
  const count = document.getElementById('spotCount');
  const done = document.getElementById('spotDone');

  function update() {
    const found = flags.filter(f => f.classList.contains('found')).length;
    count.textContent = 'كشفت ' + found + ' من ' + total;
    done.hidden = found !== total;
    if (found === total) card.classList.remove('hinting');
  }

  function reveal(flag) {
    flag.classList.add('found');
    flag.setAttribute('aria-pressed', 'true');
    const item = card.querySelector('.flag-list li[data-for="' + flag.dataset.flag + '"]');
    if (item) item.hidden = false;
  }

  flags.forEach(function (flag) {
    flag.setAttribute('aria-pressed', 'false');
    flag.addEventListener('click', function () { reveal(flag); update(); });
  });

  document.getElementById('btnHint').addEventListener('click', function () {
    card.classList.add('hinting');
  });
  document.getElementById('btnRevealAll').addEventListener('click', function () {
    flags.forEach(reveal);
    update();
  });
  update();
});
