/* Draws the phone mock-ups (SMS, WhatsApp, incoming call) used on every page.
   Example links are never clickable: they are plain text that only looks like a link.
   Any element with data-phone='{...}' is drawn on page load. */
'use strict';

(function () {
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  // Formats example text: *.example links look like links (never clickable),
  // masked numbers stay left-to-right.
  function fmt(text) {
    return esc(text)
      .replace(/\[رابط\]/g, '<span class="link">[رابط]</span>')
      .replace(/([a-z0-9-]+(?:\.[a-z0-9-]+)*\.example(?:\/[a-z0-9/-]*)?)/gi, '<span class="link">$1</span>')
      .replace(/(\+966 5X[X ]+|05X+)/g, '<span class="ltr">$1</span>')
      .replace(/(\d+)/g, '<span class="ltr">$1</span>');
  }

  const STATUS = `<div class="phone-status"><span>10:24</span><span class="right"><span class="bars"><i></i><i></i><i></i><i></i></span><span class="batt"></span></span></div>`;
  // iOS incoming-call controls: a handset icon in a round button with a small label under it,
  // so they read as a real phone screen and not as coloured right/wrong dots.
  // Drawn with presentation attributes only (no style attributes), so the CSP stays strict.
  const HANDSET = '<path fill="#fff" d="M6.62 10.79a15.15 15.15 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z"/>';
  const CALL_BTNS = `<div class="call-btns">`
    + `<span class="end"><i class="ico"><svg viewBox="0 0 24 24" width="30" height="30" focusable="false"><g transform="rotate(135 12 12)">${HANDSET}</g></svg></i><b>رفض</b></span>`
    + `<span class="take"><i class="ico"><svg viewBox="0 0 24 24" width="30" height="30" focusable="false">${HANDSET}</svg></i><b>رد</b></span></div>`;
  function html(v, tag, stamp) {
    const stampHTML = stamp ? `<span class="stamp ${stamp.kind}">${esc(stamp.text)}</span>` : '';
    const tagHTML = tag ? `<span class="ex-tag">${esc(tag)}</span>` : '';
    if (v.type === 'call') {
      return `<div class="phone call" aria-hidden="true">${STATUS}
        <div class="call-top"><div class="label">مكالمة واردة</div><div class="caller">${esc(v.caller)}</div><div class="num">${esc(v.number)}</div>${tagHTML}</div>
        <div class="call-quote"><span class="src">المتصل يقول:</span>${fmt(v.quote)}</div>
        ${CALL_BTNS}${stampHTML}</div>`;
    }
    const msgs = v.messages.map(m => typeof m === 'string' ? { text: m } : m)
      .map(m => `<div class="bubble${m.faint ? ' faint' : ''}">${fmt(m.text)}</div>`).join('');
    const head = v.type === 'wa'
      ? `<div class="phone-head"><div class="avatar">${esc(v.initial)}</div><div class="meta-col"><span class="who">${esc(v.sender)}</span><span class="sub">${esc(v.sub)}</span>${tagHTML}</div></div>`
      : `<div class="phone-head"><div class="avatar">${esc(v.initial)}</div><div class="who">${esc(v.sender)}</div><div class="sub">${esc(v.sub)}</div>${tagHTML}</div>`;
    return `<div class="phone${v.type === 'wa' ? ' wa' : ''}" aria-hidden="true">${STATUS}${head}
      <div class="thread"><span class="when">${esc(v.when || 'اليوم')}</span>${msgs}</div>${stampHTML}</div>`;
  }

  window.PhoneMock = { html, fmt, esc };
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-phone]').forEach(el => {
      const v = JSON.parse(el.dataset.phone);
      el.innerHTML = html(v, v.tag, v.stamp);
    });
  });
})();
