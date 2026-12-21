  /* Movimiento al scroll (estilo Apple) — mejora progresiva */
  (function () {
    const root = document.documentElement;
    // ?motion=on fuerza las animaciones aunque Windows tenga "reducir movimiento" activo
    const force = /[?&]motion=on/.test(location.search);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches && !force) return;
    if (force) root.classList.add('motion-force');
    root.classList.add('motion');
    const mark = (sel, cls, stagger) => document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add('rv'); if (cls) el.classList.add(cls);
      if (stagger) el.style.setProperty('--d', ((i % 4) * 90) + 'ms');
    });
    mark('.section-head > div, .section-head > p, .bucket-text, .app-text, .join > *, .lunes-text');
    mark('.section-title, .bucket-text h2, .app-text h2, .join h2', 'rv-title');
    mark('.prod-card, .cat-card, .app-perk', null, true);
    document.querySelectorAll('.bucket-img, .app-grid > :last-child, .lunes-img').forEach(el => el.classList.add('sx'));

    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { const t = e.target; t.classList.add('in'); io.unobserve(t); setTimeout(() => { t.classList.remove('rv', 'in'); t.style.removeProperty('--d'); }, 1500 + (parseInt(t.style.getPropertyValue('--d')) || 0)); }
    }), { threshold: .12, rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.rv').forEach(el => io.observe(el));

    const hero = document.querySelector('.hero'), header = document.querySelector('header.main');
    const sx = [...document.querySelectorAll('.sx')];
    const cards = [...document.querySelectorAll('.prod-card')];
    let ticking = false;
    const story = document.getElementById('story');
    const plates = story ? [...story.querySelectorAll('.story-plate')] : [];
    const copies = story ? [...story.querySelectorAll('.story-copy')] : [];
    const dots = story ? [...story.querySelectorAll('.story-dots i')] : [];
    function updateStory() {
      const r = story.getBoundingClientRect(), total = r.height - innerHeight;
      const p = Math.max(0, Math.min(.9999, -r.top / total)), n = plates.length, x = p * n;
      plates.forEach((el, i) => {
        let d = x - (i + .5); if ((i === 0 && d < 0) || (i === n - 1 && d > 0)) d = 0; const a = Math.abs(d);
        const o = Math.max(0, 1 - Math.max(0, a - .22) * 3.2);
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translate3d(${(d * -14).toFixed(2)}%, ${(a * 6).toFixed(2)}%, 0) rotate(${(d * 160).toFixed(1)}deg) scale(${(1 - Math.min(a, 1) * .28).toFixed(3)})`;
        el.style.pointerEvents = o > .5 ? 'auto' : 'none';
      });
      copies.forEach((el, i) => {
        const n = copies.length; let d = x - (i + .5); if ((i === 0 && d < 0) || (i === n - 1 && d > 0)) d = 0; const a = Math.abs(d);
        const o = Math.max(0, 1 - Math.max(0, a - .2) * 4.5);
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translate3d(0, ${(d * 70).toFixed(1)}px, 0)`;
        el.style.pointerEvents = o > .5 ? 'auto' : 'none';
        el.style.visibility = o < .01 ? 'hidden' : 'visible';
      });
      dots.forEach((el, i) => el.classList.toggle('on', Math.floor(x) === i));
    }

    /* Manifiesto: palabras */
    const mText = document.querySelector('[data-words]'), mSec = document.getElementById('manifiesto');
    let words = [];
    if (mText) {
      mText.innerHTML = mText.textContent.trim().split(/\s+/).map(w => '<span class="w">' + w + '</span>').join(' ');
      words = [...mText.querySelectorAll('.w')];
    }
    /* Marquee */
    const rows = [...document.querySelectorAll('.marquee-row')];
    /* Reveal */
    const rev = document.getElementById('reveal');
    const clamp01 = v => Math.max(0, Math.min(1, v));
    function updateExtras() {
      const vh = innerHeight;
      if (mSec) {
        const r = mSec.getBoundingClientRect(), p = clamp01(-r.top / (r.height - vh) * 1.15 + .02);
        words.forEach((w, i) => w.style.setProperty('--wo', (.14 + .86 * clamp01((p * words.length - i) / 2)).toFixed(3)));
      }
      rows.forEach(row => {
        const r = row.parentElement.getBoundingClientRect(), dir = +row.dataset.dir;
        const x = (r.top - vh / 2) * .45 * dir;
        row.style.transform = `translate3d(${(dir < 0 ? x - 200 : x - 900).toFixed(1)}px,0,0)`;
      });
      if (rev) {
        const r = rev.getBoundingClientRect(), p = clamp01(-r.top / (r.height - vh));
        const rp = clamp01(p / .5);
        const e = 1 - Math.pow(1 - rp, 3);
        rev.style.setProperty('--rp', e.toFixed(3));
        [.38, .5, .62, .78].forEach((t, i) => rev.style.setProperty('--c' + i, clamp01((p - t) / .1).toFixed(3)));
      }
    }
    /* Contadores */
    const cio = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, end = +el.dataset.count, pre = el.dataset.prefix || '', suf = el.dataset.suffix || '', t0 = performance.now();
      (function tick(t) {
        const k = clamp01((t - t0) / 1600), v = Math.round(end * (1 - Math.pow(1 - k, 4)));
        el.textContent = pre + v + suf;
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
      cio.unobserve(el);
    }), { threshold: .6 });
    document.querySelectorAll('[data-count]').forEach(el => cio.observe(el));
    function update() {
      ticking = false;
      updateExtras();
      if (story) updateStory();
      const y = scrollY, vh = innerHeight, max = root.scrollHeight - vh;
      root.style.setProperty('--sp', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
      header && header.classList.toggle('is-scrolled', y > 24);
      if (hero) {
        const h = hero.offsetHeight, top = hero.offsetTop;
        hero.style.setProperty('--hp', Math.max(0, Math.min(1, (y - top) / h)).toFixed(3));
      }
      cards.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        el.style.setProperty('--cy', (((r.top + r.height / 2) / vh - .5) * 2).toFixed(3));
      });
      sx.forEach(el => {
        const r = el.getBoundingClientRect();
        const p = Math.max(0, Math.min(1, (vh - r.top) / (vh * .75)));
        el.style.setProperty('--p', p.toFixed(3));
      });
    }
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
  })();
