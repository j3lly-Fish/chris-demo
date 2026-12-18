(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OFFICE_EMAIL = 'christian.difebo@weinsuregroup.com';

  /* ---------- Header: scroll state, dropdowns, mobile menu ---------- */
  const header = $('.wi-header');
  const actionBar = $('#action-bar');
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('is-scrolled', y > 20);
    actionBar.classList.toggle('is-visible', y > innerHeight * 0.6);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const desktop = matchMedia('(min-width: 1081px)');
  const canHover = matchMedia('(hover: hover)');
  const drops = $$('.has-drop');
  const setDrop = (li, open) => {
    li.classList.toggle('is-open', open);
    $('.wi-link', li).setAttribute('aria-expanded', open);
  };
  const closeAll = except => drops.forEach(li => li !== except && setDrop(li, false));
  drops.forEach(li => {
    const btn = $('.wi-link', li);
    let t;
    btn.addEventListener('click', () => {
      const open = !li.classList.contains('is-open');
      closeAll(li);
      setDrop(li, open);
    });
    li.addEventListener('pointerenter', () => {
      if (!desktop.matches || !canHover.matches) return;
      clearTimeout(t); closeAll(li); setDrop(li, true);
    });
    li.addEventListener('pointerleave', () => {
      if (!desktop.matches || !canHover.matches) return;
      t = setTimeout(() => setDrop(li, false), 180);
    });
    li.addEventListener('keydown', e => {
      if (e.key === 'Escape' && li.classList.contains('is-open')) { setDrop(li, false); btn.focus(); }
    });
    li.addEventListener('focusout', e => { if (!li.contains(e.relatedTarget)) setDrop(li, false); });
  });
  document.addEventListener('click', e => { if (!header.contains(e.target)) { closeAll(); closeMenu(); } });

  const menuBtn = $('.menu-btn');
  const closeMenu = () => {
    document.body.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
  };
  menuBtn.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (!open) closeAll();
  });
  $$('.wi-nav a, .wi-quote--mobile').forEach(a => a.addEventListener('click', () => { closeAll(); closeMenu(); }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  desktop.addEventListener('change', () => { closeAll(); closeMenu(); });

  /* ---------- Open / closed badge (America/New_York, M–F 9–5) ---------- */
  const status = $('#status');
  const hoursList = $('#hours');
  function nyNow() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false
    }).formatToParts(new Date());
    const get = t => parts.find(p => p.type === t).value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    return { day, mins: (+get('hour') % 24) * 60 + +get('minute') };
  }
  function updateStatus() {
    const { day, mins } = nyNow();
    const weekday = day >= 1 && day <= 5;
    const open = weekday && mins >= 540 && mins < 1020;
    let text;
    if (open) {
      const left = 1020 - mins;
      text = left <= 60 ? `Open now · closes in ${left} min` : 'Open now · until 5 PM ET';
    } else if (weekday && mins < 540) text = 'Closed · opens today at 9 AM ET';
    else if (day >= 1 && day <= 4) text = 'Closed · opens tomorrow at 9 AM ET';
    else text = 'Closed · opens Monday at 9 AM ET';
    status.classList.toggle('is-open', open);
    $('.status__text', status).textContent = text;
    $$('li', hoursList).forEach(li => li.classList.toggle('is-today', +li.dataset.day === day));
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  /* ---------- Scroll reveal ---------- */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => reduced ? el.classList.add('is-in') : revealIO.observe(el));

  /* ---------- Counters ---------- */
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, target = +el.dataset.count, dec = +(el.dataset.decimals || 0);
      countIO.unobserve(el);
      if (reduced) { el.textContent = target.toFixed(dec); return; }
      const t0 = performance.now(), dur = 1600;
      const tick = now => {
        const p = Math.min((now - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 4);
        el.textContent = (target * eased).toFixed(dec);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => countIO.observe(el));

  /* ---------- Carrier marquee: duplicate for seamless loop ---------- */
  const track = $('.marquee__track');
  if (track) {
    [...track.children].forEach(n => {
      const c = n.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      if (c.tagName === 'IMG') c.alt = '';
      track.appendChild(c);
    });
  }

  /* ---------- Tilt + spotlight on coverage tiles ---------- */
  if (!reduced && matchMedia('(hover: hover)').matches) {
    $$('[data-tilt]').forEach(tile => {
      tile.addEventListener('pointermove', e => {
        const r = tile.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        tile.style.setProperty('--mx', x * 100 + '%');
        tile.style.setProperty('--my', y * 100 + '%');
        tile.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 7}deg) translateY(-4px)`;
      });
      tile.addEventListener('pointerleave', () => { tile.style.transform = ''; });
    });
  }

  /* ---------- Quote wizard ---------- */
  const form = $('#wizard');
  const steps = $$('fieldset', form);
  const bars = $$('.progress__bar', form);
  const nextBtn = $('#wiz-next'), backBtn = $('#wiz-back'), err = $('#wiz-error');
  const success = $('#success');
  let current = 0, mailtoUrl = '';

  function prefill(types) {
    types.forEach(t => {
      const cb = $(`input[name="coverage"][value="${t}"]`, form);
      if (cb) cb.checked = true;
    });
  }
  // Hero quick-quote chips
  $$('.quick-chip').forEach(chip => chip.addEventListener('click', () => {
    chip.setAttribute('aria-pressed', chip.getAttribute('aria-pressed') !== 'true');
  }));
  $('#qq-go').addEventListener('click', () => {
    prefill($$('.quick-chip[aria-pressed="true"]').map(c => c.dataset.type));
  });
  $$('[data-prefill]').forEach(a => a.addEventListener('click', () => prefill(a.dataset.prefill.split(','))));

  function setFieldError(input, msg) {
    const f = input.closest('.field');
    f.classList.toggle('has-error', !!msg);
    $('.field__err', f).textContent = msg || '';
    input.setAttribute('aria-invalid', !!msg);
  }

  function validate(i) {
    err.textContent = '';
    if (i === 0) {
      if (!$$('input[name="coverage"]:checked', form).length) { err.textContent = 'Please choose at least one type of coverage.'; return false; }
      return true;
    }
    if (i === 1) {
      const zip = $('#zip');
      const ok = /^\d{5}$/.test(zip.value.trim());
      setFieldError(zip, ok ? '' : 'Please enter a 5-digit ZIP code.');
      if (!ok) zip.focus();
      return ok;
    }
    if (i === 2) {
      const name = $('#name'), phone = $('#phone'), email = $('#email');
      const checks = [
        [name, name.value.trim().length >= 2, 'Please enter your name.'],
        [phone, phone.value.replace(/\D/g, '').length >= 10, 'Please enter a 10-digit phone number.'],
        [email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()), 'Please enter a valid email.']
      ];
      let firstBad = null;
      checks.forEach(([el, ok, msg]) => { setFieldError(el, ok ? '' : msg); if (!ok && !firstBad) firstBad = el; });
      if (firstBad) firstBad.focus();
      return !firstBad;
    }
    return true;
  }

  function show(i) {
    current = i;
    steps.forEach((s, n) => s.classList.toggle('is-active', n === i));
    bars.forEach((b, n) => b.classList.toggle('is-done', n <= i));
    backBtn.hidden = i === 0;
    nextBtn.innerHTML = i === steps.length - 1
      ? 'Send my request <svg aria-hidden="true"><use href="#i-arrow"/></svg>'
      : 'Next <svg aria-hidden="true"><use href="#i-arrow"/></svg>';
    const legend = $('legend', steps[i]);
    legend.setAttribute('tabindex', '-1');
    if (document.activeElement && form.contains(document.activeElement)) legend.focus({ preventScroll: true });
  }

  function buildMailto() {
    const d = new FormData(form);
    const body = [
      'Hi Christian and team,',
      '',
      "I'd like a quote. Here are my details:",
      '',
      `Coverage: ${d.getAll('coverage').join(', ')}`,
      `ZIP code: ${d.get('zip')}`,
      `Timing: ${d.get('when')}`,
      `Best way to reach me: ${d.get('method')}`,
      '',
      `Name: ${d.get('name')}`,
      `Phone: ${d.get('phone')}`,
      `Email: ${d.get('email')}`,
      d.get('notes') ? `\nNotes: ${d.get('notes')}` : '',
      '',
      'Thank you!'
    ].join('\n');
    const subject = `Quote request: ${d.getAll('coverage').join(', ')}`;
    return `mailto:${OFFICE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  nextBtn.addEventListener('click', () => {
    if (!validate(current)) return;
    if (current < steps.length - 1) return show(current + 1);
    mailtoUrl = buildMailto();
    steps.forEach(s => s.classList.remove('is-active'));
    $('.wizard__nav', form).hidden = true;
    $('.progress', form).hidden = true;
    success.classList.add('is-active');
    success.focus();
    location.href = mailtoUrl;
  });
  backBtn.addEventListener('click', () => show(Math.max(0, current - 1)));
  $('#mailto-fallback').addEventListener('click', e => { e.preventDefault(); location.href = mailtoUrl; });
  form.addEventListener('submit', e => { e.preventDefault(); nextBtn.click(); });
  form.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); nextBtn.click(); }
  });
  $('#zip').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 5); });
  show(0);

  /* ---------- Storm-readiness checklist ---------- */
  const checks = $$('#checks button');
  const gauge = $('#gauge'), gaugeNum = $('#gauge-num'), msg = $('#storm-msg');
  const C = 2 * Math.PI * 120;
  gauge.style.strokeDasharray = C;
  gauge.style.strokeDashoffset = C;
  const msgs = [
    "Tap each item you're confident about.",
    'Good start. A few gaps are worth a look.',
    "You're getting there. Let's close the gaps before storm season.",
    'Solid! A quick review can confirm the details.',
    'Almost storm-ready. One more item to go.',
    "Storm-ready! We'll still happily double-check it with you."
  ];
  function updateGauge() {
    const n = checks.filter(b => b.getAttribute('aria-pressed') === 'true').length;
    const pct = Math.round((n / checks.length) * 100);
    gauge.style.strokeDashoffset = C * (1 - n / checks.length);
    gaugeNum.textContent = pct + '%';
    msg.textContent = msgs[n];
  }
  checks.forEach(b => b.addEventListener('click', () => {
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    updateGauge();
  }));

  /* ---------- Reviews carousel ---------- */
  const rTrack = $('#track');
  const cards = $$('.review', rTrack);
  const dotsWrap = $('#dots');
  const dots = cards.map((_, i) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', `Review ${i + 1} of ${cards.length}`);
    d.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(d);
    return d;
  });
  const goTo = i => {
    const idx = (i + cards.length) % cards.length;
    rTrack.scrollTo({ left: cards[idx].offsetLeft - rTrack.offsetLeft, behavior: reduced ? 'auto' : 'smooth' });
  };
  const currentIdx = () => {
    const x = rTrack.scrollLeft;
    let best = 0, bestD = Infinity;
    cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft - rTrack.offsetLeft - x); if (d < bestD) { bestD = d; best = i; } });
    return best;
  };
  const syncDots = () => { const c = currentIdx(); dots.forEach((d, i) => d.setAttribute('aria-current', i === c)); };
  rTrack.addEventListener('scroll', () => requestAnimationFrame(syncDots), { passive: true });
  syncDots();
  const atEnd = () => rTrack.scrollLeft + rTrack.clientWidth >= rTrack.scrollWidth - 8;
  $('#prev').addEventListener('click', () => goTo(currentIdx() - 1));
  $('#next').addEventListener('click', () => goTo(atEnd() ? 0 : currentIdx() + 1));
  rTrack.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(currentIdx() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(currentIdx() - 1); }
  });
  // Autoplay: pauses on hover, focus, touch, or when off-screen
  let paused = false, visible = false;
  const carousel = $('.carousel');
  ['pointerenter', 'focusin', 'touchstart'].forEach(ev => carousel.addEventListener(ev, () => { paused = true; }, { passive: true }));
  ['pointerleave', 'focusout'].forEach(ev => carousel.addEventListener(ev, () => { paused = false; }));
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(carousel);
  if (!reduced) setInterval(() => { if (!paused && visible && !document.hidden) goTo(atEnd() ? 0 : currentIdx() + 1); }, 6000);

  /* ---------- Footer year ---------- */
  $('#year').textContent = new Date().getFullYear();
})();
