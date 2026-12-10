/* =========================================================================
   Activity: start -> warm-up -> 4 questions (one per screen) -> 1-minute read
   -> same 4 questions -> ratings -> results.

   The question texts must stay identical to 02_arabic_survey_and_awareness.md,
   03_arabic_form_flow_script.md and the Answer_Key sheet of
   08_results_analysis_template.xlsx. Edit them together.

   Privacy rules this file follows:
   - Answers stay in memory only (no cookies, no localStorage/sessionStorage).
   - Nothing is sent until the participant presses the final button.
   - The request carries no cookies (credentials: 'omit') and no referrer.
   - Participant text is never written into the page as HTML.
   ========================================================================= */
'use strict';

(function () {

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
  const CFG = window.CAMPAIGN_CONFIG || {};

  /* ---------------------------------------------------------------------
     COPY: every interface sentence in one place.
     --------------------------------------------------------------------- */
  const COPY = {
    dontKnow: 'ما أدري',
    consentValue: 'عمري 18 سنة أو أكثر، وأوافق على المشاركة.',
    warmTitle: 'سؤالين قبل نبدأ',
    exposureQ: 'آخر 6 شهور، وصلتك رسالة أو مكالمة مشبوهة باسم بنك؟',
    exposureOpts: ['نعم', 'لا', 'مو متأكد'],
    optionalTag: '(اختياري)',
    confPreQ: 'كم تثق إنك تكشف رسالة بنك مزيّفة؟',
    scaleLow: 'ما أثق أبدًا', scaleHigh: 'أثق تمامًا',
    preTitle: 'قبل القراءة', preHint: 'جاوب من معرفتك بدون بحث. مو متأكد؟ اختر «ما أدري».',
    postTitle: 'بعد القراءة', postHint: 'نفس الأسئلة، وترتيب الخيارات تغيّر، فاقرأها زين.',
    qCount: 'سؤال {n} من 4',
    next: 'التالي',
    confPostQ: 'والحين، كم تثق إنك تكشف رسالة بنك مزيّفة؟',
    clarityQ: 'كم كان المحتوى واضح ومفيد لك؟',
    clarityLow: 'مو واضح أبدًا', clarityHigh: 'واضح ومفيد جدًا',
    feedbackQ: 'عندك ملاحظة أو اقتراح؟', feedbackNote: '(اختياري) لا تكتب أي معلومة شخصية.',
    rateTitle: 'آخر خطوة',
    submit: 'أرسل وشوف نتيجتك', submitOffline: 'شوف نتيجتك',
    required: 'فيه أسئلة ما جاوبتها، تلقاها مظلّلة.',
    msgImproved: 'كفو! نتيجتك تحسّنت بعد القراءة.',
    msgPerfect: 'ممتاز! كل إجاباتك صحيحة.',
    msgOther: 'راجع الشرح تحت، هذي القواعد تحمي فلوسك.',
    before: 'قبل القراءة', after: 'بعد القراءة', change: 'التغيّر',
    confLine: 'ثقتك من 5: قبل {pre}، وبعد {post}',
    markOk: 'صح', markNo: 'خطأ',
    rightAnswer: 'الإجابة الصحيحة:',
    sending: 'جاري الإرسال…',
    sentOk: 'وصلتنا إجاباتك بدون أي بيانات تعرّف بك. شكرًا!',
    sendFail: 'ما وصلت إجاباتك. تأكد من الإنترنت واضغط «حاول مرة ثانية».',
    retry: 'حاول مرة ثانية',
    testMode: 'وضع التجربة: الإجابات ما تنرسل.',
    closedMode: 'انتهى جمع الإجابات، فإجاباتك ما تنرسل. تقدر تكمل وتتعلم.',
    noticeTest: 'وضع التجربة: الإجابات ما تنرسل. (للفريق: أكمل config.js)',
    noticeClosed: 'انتهى جمع الإجابات، بس تقدر تختبر نفسك وتتعلم.'
  };

  const LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ'];
  const DK = 'x';
  const FIELD_COUNT = 15;

  /* Option 'c' is correct; n1..n3 are distractors; 'x' = don't know (always last, scored 0).
     visual: how the scenario is drawn on the phone. Links use the reserved .example domain, so they can never open. */
  const QUESTIONS = [
    {
      id: 'q1',
      visual: { type: 'sms', sender: 'AlRajhiBank', initial: 'R', sub: 'رسالة نصية', when: 'اليوم 10:24 ص',
        messages: ['تم تعليق حسابك مؤقتًا. حدّث بياناتك خلال 24 ساعة وإلا سيُغلق الحساب نهائيًا: alrajhi-update.example'] },
      prompt: 'وش أوضح علامة إنها احتيال؟',
      options: {
        c: 'مهلة قصيرة وتهديد بإغلاق الحساب',
        n1: 'ذكر اسم البنك في بداية الرسالة',
        n2: 'وصولها برسالة نصية وليس عبر التطبيق',
        n3: 'لغتها العربية سليمة وبدون أخطاء'
      },
      preOrder: ['n1', 'c', 'n2', 'n3'],   // correct = ب
      postOrder: ['n3', 'n2', 'n1', 'c'],  // correct = د
      title: 'الاستعجال والتهديد أوضح علامة',
      explain: 'الاستعجال والتهديد يخلونك تتصرف قبل ما تفكر. اسم البنك واللغة السليمة سهل تقليدها، والبنوك ترسل رسائل نصية فعلًا.'
    },
    {
      id: 'q2',
      visual: { type: 'call', caller: 'مكافحة الاحتيال', number: '+966 5X XXX XXXX',
        quote: 'معك مكافحة الاحتيال في البنك الأهلي. فيه عملية مشبوهة على بطاقتك المنتهية بـ 1234. وصلك رمز الحين، عطني إياه عشان نلغيها.' },
      prompt: 'يعرف اسمك وآخر 4 أرقام من بطاقتك، ويطلب رمز التحقق اللي وصلك. وش تسوي؟',
      options: {
        c: 'لا أعطيه الرمز، وأقفل الخط وأتصل برقم البنك الرسمي',
        n1: 'أعطيه الرمز، لأنه يعرف اسمي وأرقام بطاقتي',
        n2: 'أطلب رقمه الوظيفي أولًا، وإذا اقتنعت أعطيه الرمز',
        n3: 'أعطيه نصف الرمز فقط حتى أتأكد من هويته'
      },
      preOrder: ['n1', 'n2', 'n3', 'c'],   // correct = د
      postOrder: ['c', 'n3', 'n1', 'n2'],  // correct = أ
      title: 'لا تعطي أحد الرمز، أبدًا',
      explain: 'البنك ما يطلب الرمز أبدًا، ولا حتى جزء منه. اسمك وأرقام بطاقتك ممكن تكون مسرّبة، فما تثبت إنه موظف.'
    },
    {
      id: 'q3',
      visual: { type: 'wa', sender: '+966 5X XXX XXXX', initial: '', sub: 'رقم غير محفوظ', when: 'اليوم',
        messages: ['مصرف الإنماء: بطاقتك موقوفة. لتفعيلها اتصل فورًا على 05XXXXXXXX أو اضغط الرابط: alinma-card.example'] },
      prompt: 'وش أسلم طريقة تتأكد فيها؟',
      options: {
        c: 'أفتح تطبيق البنك أو أتصل بالرقم المطبوع على بطاقتي',
        n1: 'أتصل بالرقم المكتوب في الرسالة لأتأكد منهم',
        n2: 'أرد على الرسالة وأسألهم إن كانوا البنك فعلًا',
        n3: 'أفتح الرابط لأشاهد الصفحة فقط دون أن أدخل أي بيانات'
      },
      preOrder: ['n1', 'n2', 'c', 'n3'],   // correct = ج
      postOrder: ['n2', 'c', 'n3', 'n1'],  // correct = ب
      title: 'تأكد من مصدر تعرفه أنت',
      explain: 'الرقم والرابط اللي في الرسالة ممكن يوصلونك للمحتال نفسه. وحتى فتح الرابط «للمشاهدة» ممكن يوصلك لصفحة مزيّفة أو يطلب منك تحميل تطبيق ضار.'
    },
    {
      id: 'q4',
      visual: { type: 'sms', sender: 'SNB-AlAhli', initial: 'S', sub: 'رسالة نصية', when: 'اليوم',
        messages: [{ text: 'شراء بـ 85 ريال من بطاقتك المنتهية بـ 1234.', faint: true },
                   'عميلنا العزيز، حدّث بياناتك لتجنب إيقاف الخدمات: snb-update.example'] },
      prompt: 'وصلتك رسالة «حدّث بياناتك» باسم بنكك، في نفس المحادثة اللي توصلك فيها رسائله الحقيقية. يكفي هذا عشان تثق فيها؟',
      options: {
        c: 'لا، الاسم قد يُزوَّر، فأتأكد عبر تطبيق البنك',
        n1: 'نعم، اسم المرسل في الرسائل النصية لا يمكن تزويره',
        n2: 'نعم، لأنها في نفس محادثة رسائل البنك السابقة',
        n3: 'لا، لأن البنوك لا ترسل رسائل نصية أبدًا'
      },
      preOrder: ['c', 'n1', 'n2', 'n3'],   // correct = أ
      postOrder: ['n1', 'n3', 'c', 'n2'],  // correct = ج
      title: 'اسم المرسل مو دليل',
      explain: 'اسم المرسل ممكن يُزوَّر، فتجي الرسالة المزيّفة بين رسائل البنك الحقيقية. البنوك ترسل رسائل فعلًا، لكن المهم وش تطلب منك.'
    }
  ];

  /* ---------------------------------------------------------------------
     Results form connection (config.js + 09 guide). 15 short-answer fields:
       1 Consent | 2 Exposure | 3 Conf_Pre | 4-7 Pre Q1-Q4 | 8-11 Post Q1-Q4
       12 Conf_Post | 13 Clarity | 14 Feedback | 15 Channel
     --------------------------------------------------------------------- */
  function parseFormLink(link) {
    if (!link) return { ok: false, reason: 'PREFILLED_LINK is empty' };
    let u;
    try { u = new URL(link); } catch (e) { return { ok: false, reason: 'PREFILLED_LINK is not a valid address' }; }
    const m = u.pathname.match(/^(\/a\/[^/]+)?\/forms\/d\/e\/([A-Za-z0-9_-]+)\/viewform$/);
    if (u.protocol !== 'https:' || u.hostname !== 'docs.google.com' || !m) {
      return { ok: false, reason: 'PREFILLED_LINK must be the long docs.google.com/forms/d/e/.../viewform?... link' };
    }
    const byValue = {};
    u.searchParams.forEach((value, key) => { if (/^entry\.\d+$/.test(key)) byValue[value.trim()] = key; });
    const keys = [];
    for (let i = 1; i <= FIELD_COUNT; i++) {
      if (!byValue[String(i)]) return { ok: false, reason: `question ${i} is missing from the pre-filled link (type ${i} into it)` };
      keys.push(byValue[String(i)]);
    }
    if (new Set(keys).size !== FIELD_COUNT) return { ok: false, reason: 'two questions share the same number' };
    return { ok: true, action: `https://docs.google.com${m[1] || ''}/forms/d/e/${m[2]}/formResponse`, keys };
  }
  const FORM = parseFormLink(CFG.PREFILLED_LINK);
  const MODE = CFG.ACCEPTING_RESPONSES === false ? 'closed' : (FORM.ok ? 'live' : 'setup');
  if (MODE === 'setup') console.info('[CPIT-425] Test mode, nothing will be sent: ' + FORM.reason);

  // ?c=f is printed in the field QR code (in person); everything else is online.
  // The tag is removed from the address bar so shared links do not carry it.
  const CHANNEL = new URLSearchParams(window.location.search).get('c') === 'f' ? 'In-person' : 'Online';
  if (window.location.search && window.history && window.history.replaceState) {
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
  }

  /* ---------- Helpers ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const phoneHTML = window.PhoneMock.html;

  // Screen readers get the scenario as plain text, since the phone drawing is aria-hidden.
  function scenarioText(v) {
    if (v.type === 'call') return `${v.caller}: ${v.quote}`;
    return `${v.sender}: ` + v.messages.map(m => typeof m === 'string' ? m : m.text).join(' / ');
  }

  /* ---------- Flow ---------- */
  const FLOW = ['start', 'warmup', 'pre-0', 'pre-1', 'pre-2', 'pre-3', 'content', 'post-0', 'post-1', 'post-2', 'post-3', 'rate', 'results'];
  const state = { i: 0, consent: false, exposure: '', confPre: null, pre: {}, post: {}, confPost: null, clarity: null, feedback: '', sent: false, sending: false };

  function questionScreen(phase, idx) {
    const q = QUESTIONS[idx];
    const order = phase === 'pre' ? q.preOrder : q.postOrder;
    const name = `${phase}_${q.id}`;
    const opts = [...order, DK].map((id, i) => {
      const text = id === DK ? COPY.dontKnow : q.options[id];
      return `<label class="opt${id === DK ? ' dk' : ''}"><input type="radio" name="${name}" value="${id}"><span class="letter">${LETTERS[i]}</span><span>${esc(text)}</span></label>`;
    }).join('');
    return `<section class="screen band dark" data-screen="${phase}-${idx}" hidden>
      <div class="q-layout">
        <div>${phoneHTML(q.visual)}</div>
        <div><span class="phase">${esc(phase === 'pre' ? COPY.preTitle : COPY.postTitle)} · ${esc(fill(COPY.qCount, { n: idx + 1 }))}</span>
        <fieldset data-required="${name}">
          <legend class="q-prompt" tabindex="-1"><span class="sr-only">${esc(scenarioText(q.visual))}. </span>${esc(q.prompt)}</legend>
          ${idx === 0 ? `<p class="q-hint">${esc(phase === 'pre' ? COPY.preHint : COPY.postHint)}</p>` : ''}
          <div class="opts">${opts}</div>
          <div class="actions"><button type="button" class="next" disabled>${esc(COPY.next)}</button></div>
        </fieldset></div>
      </div>
    </section>`;
  }

  function scaleHTML(name, label, low, high) {
    let r = '';
    for (let v = 1; v <= 5; v++) r += `<label><input type="radio" name="${name}" value="${v}">${v}</label>`;
    return `<fieldset class="scale-q" data-required="${name}"><legend class="label">${esc(label)}</legend>
      <div class="scale">${r}</div><div class="scale-ends"><span>1 = ${esc(low)}</span><span>5 = ${esc(high)}</span></div></fieldset>`;
  }

  function buildScreens() {
    const warm = `<section class="screen band dark" data-screen="warmup" hidden><div class="q-layout solo"><div>
        <h2 tabindex="-1">${esc(COPY.warmTitle)}</h2>
        <fieldset class="scale-q"><legend class="label">${esc(COPY.exposureQ)} <span class="optional">${esc(COPY.optionalTag)}</span></legend>
          <div class="pill-opts">${COPY.exposureOpts.map(t => `<label class="opt"><input type="radio" name="exposure" value="${esc(t)}"><span>${esc(t)}</span></label>`).join('')}</div></fieldset>
        ${scaleHTML('confPre', COPY.confPreQ, COPY.scaleLow, COPY.scaleHigh)}
        <p class="form-error" role="alert"></p>
        <div class="actions"><button type="button" class="next">${esc(COPY.next)}</button></div></div></div></section>`;
    const pre = QUESTIONS.map((q, i) => questionScreen('pre', i)).join('');
    const post = QUESTIONS.map((q, i) => questionScreen('post', i)).join('');
    const rate = `<section class="screen band dark" data-screen="rate" hidden><div class="q-layout solo"><div>
        <h2 tabindex="-1">${esc(COPY.rateTitle)}</h2>
        ${scaleHTML('confPost', COPY.confPostQ, COPY.scaleLow, COPY.scaleHigh)}
        ${scaleHTML('clarity', COPY.clarityQ, COPY.clarityLow, COPY.clarityHigh)}
        <label class="label" for="feedback"><b>${esc(COPY.feedbackQ)}</b> <span class="optional">${esc(COPY.feedbackNote)}</span></label>
        <textarea id="feedback" maxlength="300" autocomplete="off"></textarea>
        <p class="form-error" role="alert"></p>
        <div class="actions"><button type="button" class="next" id="btnSubmit">${esc(MODE === 'live' ? COPY.submit : COPY.submitOffline)}</button></div></div></div></section>`;
    $('#slotWarm').outerHTML = warm + pre;
    $('#slotPost').outerHTML = post + rate;
  }

  function show(i) {
    state.i = i;
    const id = FLOW[i];
    $$('.screen').forEach(s => { s.hidden = s.dataset.screen !== id; });
    const prog = $('#progress');
    prog.hidden = id === 'start' || id === 'results';
    if (!prog.hidden) {
      const isQ = /^(pre|post)-/.test(id);
      $('#progLabel').textContent = isQ ? (id.startsWith('pre') ? COPY.preTitle : COPY.postTitle) : $(`.screen[data-screen="${id}"] h2`).textContent;
      $('#progCount').textContent = `${i} / ${FLOW.length - 2}`;
      $('#progressFill').style.width = `${Math.round((i / (FLOW.length - 2)) * 100)}%`;
    }
    window.scrollTo(0, 0);
    const h = $(`.screen[data-screen="${id}"] h1, .screen[data-screen="${id}"] h2, .screen[data-screen="${id}"] legend.q-prompt`);
    if (h) h.focus({ preventScroll: true });
  }

  const val = n => { const el = $(`input[name="${n}"]:checked`); return el ? el.value : null; };
  function cleanFeedback(s) {
    return String(s || '').replace(/\s+/g, ' ').trim().replace(/^[=+\-@]+/, '').trim().slice(0, 300);
  }

  function validate(screen) {
    let missing = null;
    $$('fieldset[data-required]', screen).forEach(fs => {
      const ok = !!$(`input[name="${fs.dataset.required}"]:checked`, fs);
      fs.classList.toggle('invalid', !ok);
      if (!ok && !missing) missing = fs;
    });
    const err = $('.form-error', screen);
    if (err) err.textContent = missing ? COPY.required : '';
    if (missing) { const inp = $('input', missing); if (inp) inp.focus(); }
    return !missing;
  }

  function collect(id) {
    if (id === 'warmup') { state.exposure = val('exposure') || ''; state.confPre = Number(val('confPre')); }
    const m = id.match(/^(pre|post)-(\d)$/);
    if (m) {
      const q = QUESTIONS[Number(m[2])];
      state[m[1]][q.id] = val(`${m[1]}_${q.id}`);
      $$(`input[name="${m[1]}_${q.id}"]`).forEach(inp => { inp.disabled = true; }); // answers are locked
    }
    if (id === 'rate') {
      state.confPost = Number(val('confPost'));
      state.clarity = Number(val('clarity'));
      state.feedback = cleanFeedback($('#feedback').value);
    }
  }

  /* ---------- Sending ---------- */
  const answerText = (q, phase) => state[phase][q.id] === DK ? COPY.dontKnow : q.options[state[phase][q.id]];
  function rowValues() {
    return [COPY.consentValue, state.exposure, String(state.confPre),
      ...QUESTIONS.map(q => answerText(q, 'pre')), ...QUESTIONS.map(q => answerText(q, 'post')),
      String(state.confPost), String(state.clarity), state.feedback, CHANNEL];
  }
  async function send() {
    const body = new URLSearchParams();
    rowValues().forEach((v, i) => body.append(FORM.keys[i], v));
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      // "no-cors": the reply cannot be read, so success means the request went out.
      // Network errors, blocked redirects (e.g. to a sign-in page) and timeouts reject.
      await window.fetch(FORM.action, { method: 'POST', mode: 'no-cors', body, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', keepalive: true, signal: ctrl.signal });
      return true;
    } catch (e) { return false; } finally { clearTimeout(timer); }
  }
  function setStatus(kind, text, retry) {
    const box = $('#sendStatus');
    box.className = `send-status ${kind}`;
    box.textContent = text;
    if (retry) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn-sm btn-mint'; b.textContent = COPY.retry;
      b.addEventListener('click', trySend);
      box.appendChild(document.createElement('br')); box.appendChild(b);
    }
  }
  async function trySend() {
    if (MODE === 'closed') return setStatus('info', COPY.closedMode);
    if (MODE === 'setup') return setStatus('info', COPY.testMode);
    if (state.sent || state.sending) return;
    state.sending = true; setStatus('wait', COPY.sending);
    const ok = await send();
    state.sending = false;
    if (ok) { state.sent = true; setStatus('ok', COPY.sentOk); }
    else setStatus('fail', COPY.sendFail, true);
  }

  /* ---------- Results ---------- */
  function renderResults() {
    const score = a => QUESTIONS.reduce((n, q) => n + (a[q.id] === 'c' ? 1 : 0), 0);
    const pre = score(state.pre), post = score(state.post), max = QUESTIONS.length;
    $('#resultMsg').textContent = post > pre ? COPY.msgImproved : (post === max ? COPY.msgPerfect : COPY.msgOther);
    const d = post - pre;
    $('#bigFigs').innerHTML = `
      <div><b>${pre}/${max}</b><span>${esc(COPY.before)}</span></div>
      <div><b class="up">${post}/${max}</b><span>${esc(COPY.after)}</span></div>
      <div><b${d > 0 ? ' class="up"' : ''}>${d > 0 ? '+' : ''}${d}</b><span>${esc(COPY.change)}</span></div>`;
    $('#confLine').textContent = fill(COPY.confLine, { pre: state.confPre, post: state.confPost });
    if (window.Motion) $$('#bigFigs b').forEach((b, i) => window.Motion.countUp(b, 150 + i * 180));

    // Dumbbell on a 0..4 scale that reads right-to-left like the page.
    const pos = v => 100 - (v / max) * 100;
    const db = $('#dumbbell');
    let ticks = '';
    for (let t = 0; t <= max; t++) ticks += `<span class="db-tick" data-p="${pos(t)}">${t}</span>`;
    db.innerHTML = `<div class="db-track"></div><div class="db-span"></div>${ticks}
      <span class="db-dot pre" data-p="${pos(pre)}"></span><span class="db-dot post" data-p="${pos(post)}"></span>
      <span class="db-label" data-p="${pos(pre)}">${esc(COPY.before)}</span>${post !== pre ? `<span class="db-label" data-p="${pos(post)}">${esc(COPY.after)}</span>` : ''}`;
    $$('[data-p]', db).forEach(el => { el.style.left = `${el.dataset.p}%`; });
    const span = $('.db-span', db);
    span.style.left = `${Math.min(pos(pre), pos(post))}%`;
    span.style.width = `${Math.abs(pos(pre) - pos(post))}%`;

    $('#answers').innerHTML = QUESTIONS.map((q, i) => {
      const m = (ok, label) => `<span class="mark ${ok ? 'ok' : 'no'}">${esc(label)}: ${ok ? '✓ ' + esc(COPY.markOk) : '✗ ' + esc(COPY.markNo)}</span>`;
      return `<article class="answer"><h3>${i + 1}. ${esc(q.title)}</h3>
        <div class="marks">${m(state.pre[q.id] === 'c', COPY.before)}${m(state.post[q.id] === 'c', COPY.after)}</div>
        <p class="right">${esc(COPY.rightAnswer)} ${esc(q.options.c)}</p><p class="why">${esc(q.explain)}</p></article>`;
    }).join('');
    if (window.Motion) {
      window.Motion.observe($$('#answers .answer'), 80);
      window.Motion.observe($$('.share-panel'), 0);
    }
  }

  /* ---------- Wiring ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    buildScreens();

    const notice = $('#siteNotice');
    if (MODE !== 'live') { notice.textContent = MODE === 'setup' ? COPY.noticeTest : COPY.noticeClosed; notice.hidden = false; }

    $('#consent').addEventListener('change', e => { state.consent = e.target.checked; $('#btnStart').disabled = !state.consent; });
    $('#btnStart').addEventListener('click', () => { if (state.consent) show(1); });

    // Question screens: "Next" unlocks once an option is chosen.
    document.addEventListener('change', e => {
      const scr = e.target.closest('.screen');
      if (!scr) return;
      const fs = e.target.closest('fieldset.invalid');
      if (fs) fs.classList.remove('invalid');
      if (/^(pre|post)-/.test(scr.dataset.screen)) $('.next', scr).disabled = false;
    });

    $('#app').addEventListener('click', e => {
      const btn = e.target.closest('button.next');
      if (!btn) return;
      const scr = btn.closest('.screen');
      if (!validate(scr)) return;
      const id = scr.dataset.screen;
      collect(id);
      if (id === 'rate') { renderResults(); show(FLOW.indexOf('results')); trySend(); return; }
      show(FLOW.indexOf(id) + 1);
    });

    window.addEventListener('beforeunload', e => {
      if (state.i > 0 && FLOW[state.i] !== 'results') { e.preventDefault(); e.returnValue = ''; }
    });
    show(0);
  });
})();
