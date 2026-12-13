/* 1Oak Capital — site interactions (map logic lives inline in index.html, preserved verbatim) */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* nav: scrolled state + active section + mobile sheet */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const burger = $('.burger');
  const sheet = $('#sheet');
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!open));
    burger.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
    sheet.hidden = open;
  });
  $$('a', sheet).forEach((a) => a.addEventListener('click', () => {
    burger.setAttribute('aria-expanded', 'false');
    sheet.hidden = true;
  }));

  const navLinks = $$('.links a');
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => spy.observe(s));

  /* reveal on scroll */
  const rv = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach((el) => rv.observe(el));

  /* run a loop only while its element is on screen */
  function whenVisible(el, start) {
    let gen = 0, visible = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !visible) {
        visible = true;
        const g = ++gen; // a newer run makes any older loop exit
        start(() => visible && g === gen, () => {});
      }
      if (!e.isIntersecting) visible = false;
    }, { threshold: 0.25 });
    io.observe(el);
  }

  /* hero: deal desk (illustrative) */
  const desk = $('#desk');
  if (desk) {
    const steps = $$('.dstep', desk);
    const amt = $('#desk-amt');
    const clock = $('#desk-clock');
    const clocks = ['T + 00:00', 'T + 00:41', 'T + 01:58', 'T + 03:05', 'T + 03:52', 'T + 04:12'];
    const countTo = async (to) => {
      const from = 0, dur = 900, t0 = performance.now();
      return new Promise((res) => {
        const tick = (t) => {
          const k = Math.min(1, (t - t0) / dur);
          const v = from + (to - from) * (1 - Math.pow(1 - k, 3));
          amt.textContent = '$' + v.toFixed(2) + 'M';
          k < 1 ? requestAnimationFrame(tick) : res();
        };
        requestAnimationFrame(tick);
      });
    };
    const reset = () => {
      steps.forEach((s) => s.classList.remove('run', 'done'));
      desk.classList.remove('sized', 'issued');
      amt.textContent = '$0.00M';
      clock.textContent = clocks[0];
    };
    const finalState = () => {
      steps.forEach((s) => s.classList.add('done'));
      desk.classList.add('sized', 'issued');
      amt.textContent = '$6.40M';
      clock.textContent = clocks[5];
    };
    if (reduce) finalState();
    else whenVisible(desk, async (alive, stop) => {
      while (alive()) {
        reset();
        await sleep(700);
        for (let i = 0; i < steps.length; i++) {
          if (!alive()) return stop();
          steps[i].classList.add('run');
          await sleep(950);
          steps[i].classList.replace('run', 'done');
          clock.textContent = clocks[i + 1];
          if (i === 2) { desk.classList.add('sized'); countTo(6.4); }
          await sleep(220);
        }
        desk.classList.add('issued');
        await sleep(4200);
      }
      stop();
    });
  }

  /* process: loan tracker (illustrative) mirrors the Portal's pipeline stages */
  const tracker = $('#tracker');
  if (tracker) {
    const stages = $$('.stage', tracker);
    const fill = $('#trk-fill');
    const day = $('#trk-day');
    const feed = $('#trk-feed');
    const rail = $$('#rail li');
    const plan = [
      { d: 1, msg: 'Deal received via intake form', c: 'var(--stage-intake)', r: 0 },
      { d: 1, msg: 'Discovery call · LOI issued same day', c: 'var(--stage-qualified)', r: 1 },
      { d: 4, msg: 'Term sheet executed by sponsor', c: 'var(--stage-submitted)', r: 1 },
      { d: 9, msg: 'Appraisal & Phase I ordered · title opened', c: 'var(--stage-escrow)', r: 2 },
      { d: 18, msg: 'Loan funded · first lien recorded', c: 'var(--stage-financed)', r: 3 },
    ];
    const pad = (n) => String(n).padStart(2, '0');
    const addFeed = (p) => {
      const li = document.createElement('li');
      li.style.setProperty('--c', p.c);
      li.innerHTML = `<i></i><span></span><time>Day ${pad(p.d)}</time>`;
      li.querySelector('span').textContent = p.msg;
      feed.prepend(li);
      while (feed.children.length > 3) feed.lastElementChild.remove();
    };
    const animateDay = async (from, to) => {
      for (let n = from; n <= to; n++) { day.textContent = pad(n); await sleep(to - from > 4 ? 55 : 90); }
    };
    const show = (i) => {
      stages.forEach((s, k) => s.classList.toggle('on', k <= i));
      fill.style.width = ((i + 1) / stages.length) * 100 + '%';
      rail.forEach((li, k) => li.classList.toggle('on', k <= plan[i].r));
    };
    if (reduce) { show(4); day.textContent = '18'; plan.slice(-3).forEach(addFeed); }
    else whenVisible(tracker, async (alive, stop) => {
      while (alive()) {
        feed.innerHTML = ''; fill.style.width = '0%'; stages.forEach((s) => s.classList.remove('on'));
        rail.forEach((li) => li.classList.remove('on'));
        let prev = 1; day.textContent = '01';
        await sleep(500);
        for (let i = 0; i < plan.length; i++) {
          if (!alive()) return stop();
          await animateDay(prev, plan[i].d); prev = plan[i].d;
          show(i); addFeed(plan[i]);
          await sleep(1500);
        }
        await sleep(3500);
      }
      stop();
    });
  }

  /* programs: accessible tabs */
  const tabs = $$('[role="tab"]');
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true); }
    });
  });
  $$('[data-tab]').forEach((a) => a.addEventListener('click', () => select(document.getElementById(a.dataset.tab))));

  /* program CTAs pre-select the loan program in the form */
  const progSel = $('#f-program');
  $$('[data-program]').forEach((a) => a.addEventListener('click', () => { if (progSel) progSel.value = a.dataset.program; }));

  /* team bios */
  const bio = $('#bio');
  const members = $$('.member');
  members.forEach((m) => m.addEventListener('click', () => {
    const open = m.getAttribute('aria-expanded') === 'true';
    members.forEach((x) => { x.setAttribute('aria-expanded', 'false'); x.querySelector('em').textContent = 'Bio +'; });
    if (open) { bio.classList.remove('open'); return; }
    $('#bio-name').textContent = m.dataset.name;
    $('#bio-title').textContent = m.dataset.title;
    $('#bio-text').textContent = m.dataset.bio;
    m.setAttribute('aria-expanded', 'true');
    m.querySelector('em').textContent = 'Close ×';
    bio.classList.add('open');
  }));

  /* Demo: the deal form sends nothing anywhere. It only clears and says so. */
  const dealForm = $('#deal-form');
  if (dealForm) dealForm.addEventListener('submit', (e) => {
    e.preventDefault();
    dealForm.reset();
    const t = $('#toast');
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 6500);
  });

  $('#yr').textContent = new Date().getFullYear();
})();
