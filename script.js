/* ============================================================
   BULBULJANGGUN — interactions
   ============================================================ */
(function () {
  'use strict';

  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $  = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fmt = n => Math.round(n).toLocaleString('ko-KR');

  /* ---------------------------------------------------------
     reveal on scroll
     --------------------------------------------------------- */
  const revealEls = $$('[data-reveal]');
  revealEls.forEach(el => {
    const d = el.dataset.delay;
    if (d) el.style.transitionDelay = (parseFloat(d) * 90) + 'ms';
  });

  if ('IntersectionObserver' in window && !RM) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-in'));
  }

  /* ---------------------------------------------------------
     count up
     --------------------------------------------------------- */
  function tween(from, to, dur, cb) {
    if (RM) { cb(to); return; }
    const t0 = performance.now();
    (function step(t) {
      const p = clamp((t - t0) / dur, 0, 1);
      const e = 1 - Math.pow(1 - p, 4);
      cb(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  const counters = $$('.num[data-count]');
  function runCounter(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const to = parseFloat(el.dataset.count);
    const dur = parseInt(el.dataset.dur || '1200', 10);
    const pre = el.dataset.prefix || '';
    tween(0, to, dur, v => { el.textContent = pre + fmt(v); });
  }
  if ('IntersectionObserver' in window && !RM) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(c => cio.observe(c));
  } else {
    counters.forEach(c => {
      const pre = c.dataset.prefix || '';
      c.textContent = pre + fmt(parseFloat(c.dataset.count));
      c.dataset.done = '1';
    });
  }

  /* ---------------------------------------------------------
     nav / progress
     --------------------------------------------------------- */
  const nav = $('#nav');
  const bar = $('.progress i');
  const mobileCta = $('.mobilecta');
  const heroPhoto = $('.hero__photo img');
  const ghost = $('.hero__ghost');

  function onScroll() {
    const y = window.scrollY || document.documentElement.scrollTop;
    nav.classList.toggle('is-stuck', y > 40);

    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';

    if (mobileCta) mobileCta.classList.toggle('is-in', y > 420);

    if (!RM && y < window.innerHeight * 1.2) {
      if (heroPhoto) heroPhoto.style.transform = `translateY(${y * 0.06}px) scale(1.04)`;
      if (ghost) ghost.style.transform = `translateY(${y * -0.05}px)`;
    }
  }
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => { onScroll(); ticking = false; });
    }
  }, { passive: true });
  onScroll();

  /* active nav link */
  const navLinks = $$('.nav__menu a');
  const secs = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && secs.length) {
    const nio = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(s => nio.observe(s));
  }

  /* ---------------------------------------------------------
     drawer
     --------------------------------------------------------- */
  const burger = $('#burger');
  const drawer = $('#drawer');
  function closeMenu() {
    document.body.classList.remove('is-menu');
    if (burger) burger.setAttribute('aria-expanded', 'false');
    if (drawer) drawer.setAttribute('aria-hidden', 'true');
  }
  if (burger) {
    burger.addEventListener('click', () => {
      const open = document.body.classList.toggle('is-menu');
      burger.setAttribute('aria-expanded', String(open));
      if (drawer) drawer.setAttribute('aria-hidden', String(!open));
    });
  }
  $$('#drawer a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* ---------------------------------------------------------
     magnetic buttons
     --------------------------------------------------------- */
  if (!RM) {
    $$('.btn--magnet').forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.16;
        const y = (e.clientY - r.top - r.height / 2) * 0.24;
        btn.style.transform = `translate(${x}px,${y}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------------------------------------------------------
     5MU — stamping sequence
     --------------------------------------------------------- */
  const zeroRows = $$('.zero__row');
  const zeroTotal = $('#zeroTotal');
  const zeroReset = $('#zeroReset');
  let zeroRunning = false;

  function setTotal(v) {
    if (zeroTotal) {
      if (RM) { zeroTotal.textContent = fmt(v); return; }
      const from = parseFloat((zeroTotal.textContent || '0').replace(/,/g, '')) || 0;
      tween(from, v, 520, t => { zeroTotal.textContent = fmt(t); });
    }
  }

  function runZero() {
    if (zeroRunning || !zeroRows.length) return;
    zeroRunning = true;
    zeroRows.forEach(r => r.classList.remove('is-on'));
    setTotal(0);
    let acc = 0;
    const gap = RM ? 0 : 230;
    zeroRows.forEach((row, i) => {
      setTimeout(() => {
        row.classList.add('is-on');
        acc += parseFloat(row.dataset.amount || '0');
        setTotal(acc);
        if (i === zeroRows.length - 1) zeroRunning = false;
      }, i * gap + (RM ? 0 : 260));
    });
  }

  if (zeroRows.length) {
    if ('IntersectionObserver' in window) {
      const zio = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) { runZero(); zio.disconnect(); }
        });
      }, { threshold: 0.35 });
      zio.observe($('#benefit'));
    } else {
      runZero();
    }

    zeroRows.forEach(row => {
      row.addEventListener('click', () => {
        row.classList.toggle('is-on');
        const total = zeroRows.reduce((s, r) => s + (r.classList.contains('is-on') ? parseFloat(r.dataset.amount || '0') : 0), 0);
        setTotal(total);
      });
    });

    if (zeroReset) {
      zeroReset.addEventListener('click', () => {
        zeroRunning = false;
        zeroRows.forEach(r => r.classList.remove('is-on'));
        setTotal(0);
        setTimeout(runZero, 120);
      });
    }
  }

  /* ---------------------------------------------------------
     margin bars
     --------------------------------------------------------- */
  const bars = $$('.bar__fill');
  if (bars.length && 'IntersectionObserver' in window) {
    const bio = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          $$('.bar__fill', e.target).forEach(b => {
            b.style.width = (b.dataset.w || 0) + '%';
          });
          bio.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });
    const wrap = $('.margin__bars');
    if (wrap) bio.observe(wrap);
  }

  /* ---------------------------------------------------------
     profit calculator
     --------------------------------------------------------- */
  const rev = $('#revRange');
  if (rev) {
    const outRev = $('#calcRev');
    const outProfit = $('#calcProfit');
    const outRoyalty = $('#calcRoyalty');
    const paint = () => {
      const v = parseInt(rev.value, 10);
      outRev.textContent = fmt(v);
      outProfit.textContent = fmt(v * 0.37);
      outRoyalty.textContent = fmt(v * 0.033);
      const pct = ((v - 1000) / 4000) * 100;
      rev.style.background = `linear-gradient(90deg, var(--amber) ${pct}%, rgba(247,242,234,.18) ${pct}%)`;
    };
    rev.addEventListener('input', paint);
    paint();
  }

  /* ---------------------------------------------------------
     menu tabs
     --------------------------------------------------------- */
  const tabs = $$('.menu__tab');
  const figs = $$('.menu__fig');
  const texts = $$('.menu__text');
  function selectMenu(i) {
    tabs.forEach((t, k) => {
      const on = k === i;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-selected', String(on));
    });
    figs.forEach((f, k) => f.classList.toggle('is-on', k === i));
    texts.forEach((x, k) => x.classList.toggle('is-on', k === i));
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectMenu(i));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        tabs[n].focus();
        selectMenu(n);
      }
    });
  });

  /* ---------------------------------------------------------
     compare toggle
     --------------------------------------------------------- */
  const cmpData = {
    new: {
      oldName: '신규 매장',
      newName: '신규 창업',
      oldRow1: '화구·튀김기·오븐기 새로 설치',
      newRow1: '화구·튀김기 기준, 오븐기 없이',
      sum: '추가 주방기기 <b>0</b>대 · 오븐기 <b>0</b>대 · 가맹비 <b>0원</b>'
    },
    shop: {
      oldName: '현행 매장',
      newName: '샵인샵',
      oldRow1: '배달 매장 그대로 운영 중',
      newRow1: '기존 화구·튀김기 그대로',
      sum: '추가 주방기기 <b>0</b>대 · 추가 인력 <b>0</b>명 · 가맹비 <b>0원</b>'
    }
  };
  const segBtns = $$('.cmp__segbtn');
  function setMode(mode) {
    const d = cmpData[mode];
    if (!d) return;
    segBtns.forEach(b => {
      const on = b.dataset.mode === mode;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', String(on));
    });
    const oldName = $('#cmpOldName'), newName = $('#cmpNewName');
    if (oldName) oldName.textContent = d.oldName;
    if (newName) newName.textContent = d.newName;

    const oldList = $('#cmpOldList'), newList = $('#cmpNewList');
    if (oldList) oldList.children[0].lastElementChild.textContent = d.oldRow1;
    if (newList) {
      newList.children[0].lastElementChild.textContent = d.newRow1;
      newList.style.animation = 'none';
      void newList.offsetWidth;
      newList.style.animation = '';
      $$('li', newList).forEach(li => {
        li.style.animation = 'none';
        void li.offsetWidth;
        li.style.animation = '';
      });
    }
    const sum = $('#cmpSum');
    if (sum) {
      sum.style.opacity = '0';
      setTimeout(() => { sum.innerHTML = d.sum; sum.style.opacity = '1'; }, 140);
    }
  }
  segBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  const cmpSum = $('#cmpSum');
  if (cmpSum) cmpSum.style.transition = 'opacity .3s';

  /* ---------------------------------------------------------
     process steps
     --------------------------------------------------------- */
  const steps = $$('.step');
  if (steps.length && 'IntersectionObserver' in window) {
    const sio = new IntersectionObserver((entries) => {
      entries.forEach((e, idx) => {
        if (e.isIntersecting) {
          const i = steps.indexOf(e.target);
          setTimeout(() => e.target.classList.add('is-in'), RM ? 0 : i * 110);
          sio.unobserve(e.target);
        }
      });
    }, { threshold: 0.3 });
    steps.forEach(s => sio.observe(s));
  }

  /* ---------------------------------------------------------
     faq
     --------------------------------------------------------- */
  const faqItems = $$('.faq__item');
  faqItems.forEach(item => {
    const q = $('.faq__q', item);
    const a = $('.faq__a', item);
    q.addEventListener('click', () => {
      const open = item.classList.contains('is-open');
      faqItems.forEach(o => {
        o.classList.remove('is-open');
        $('.faq__q', o).setAttribute('aria-expanded', 'false');
        $('.faq__a', o).style.maxHeight = null;
      });
      if (!open) {
        item.classList.add('is-open');
        q.setAttribute('aria-expanded', 'true');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });

  /* ---------------------------------------------------------
     smooth anchor offset (fixed header)
     --------------------------------------------------------- */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const t = $(id);
      if (!t) return;
      e.preventDefault();
      const top = t.getBoundingClientRect().top + window.scrollY - 64;
      window.scrollTo({ top, behavior: RM ? 'auto' : 'smooth' });
    });
  });
})();
