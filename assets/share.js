/* Share box: copy a ready-made message, or open WhatsApp with it.
   Nothing is sent anywhere by this script; the visitor chooses what to do. */
'use strict';

(function () {
  function siteUrl() {
    const cfg = window.CAMPAIGN_CONFIG || {};
    if (cfg.SITE_URL) return cfg.SITE_URL;
    // The folder that holds index.html, without any query string.
    return new URL('./', window.location.href).href;
  }

  function shareText() {
    return [
      'نصيحة سريعة عن رسائل البنك المزيّفة:',
      '1. تأكد بنفسك من تطبيق البنك أو الرقم اللي على بطاقتك.',
      '2. رمز التحقق لا تعطيه أحد، البنك ما يطلبه أبدًا.',
      '3. أي استعجال أو تهديد؟ وقّف وتأكد.',
      'اختبر نفسك مع حملة «خلك حريص»، 3 دقائق بس:',
      siteUrl()
    ].join('\n');
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-share]').forEach(function (box) {
      const text = shareText();
      const preview = box.querySelector('.share-text');
      const msg = box.querySelector('.copy-msg');
      const wa = box.querySelector('[data-share-whatsapp]');
      if (preview) preview.textContent = text;
      if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent(text);

      const copyBtn = box.querySelector('[data-share-copy]');
      if (copyBtn) copyBtn.addEventListener('click', async function () {
        let ok = false;
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            ok = true;
          }
        } catch (e) { ok = false; }
        if (!ok) ok = fallbackCopy(text);
        if (msg) msg.textContent = ok ? 'تم النسخ، الصقها في أي محادثة.' : 'ما انتسخ تلقائيًا، انسخ النص بيدك.';
      });
    });
  });
})();
