    /* ── Carousel genérico (hero + salsas) ── */
    function initCarousel({ trackId, prevId, nextId, dotsSel, intervalMs = 6000 }) {
      const track = document.getElementById(trackId);
      const prev  = document.getElementById(prevId);
      const next  = document.getElementById(nextId);
      const dots  = [...document.querySelectorAll(dotsSel)];
      if (!track || !prev || !next || dots.length === 0) return;

      const total = dots.length;
      let idx = 0;
      let timer;

      const go = (n) => {
        idx = (n + total) % total;
        track.style.transform = `translateX(-${idx * 100}%)`;
        dots.forEach((d, i) => d.classList.toggle('on', i === idx));
      };

      const auto  = () => { timer = setInterval(() => go(idx + 1), intervalMs); };
      const reset = () => { clearInterval(timer); auto(); };

      prev.addEventListener('click', () => { go(idx - 1); reset(); });
      next.addEventListener('click', () => { go(idx + 1); reset(); });
      dots.forEach((d, i) => d.addEventListener('click', () => { go(i); reset(); }));

      auto();
      const root = track.parentElement;
      root.addEventListener('mouseenter', () => clearInterval(timer));
      root.addEventListener('mouseleave', auto);
    }

    initCarousel({
      trackId: 'hero-track',
      prevId:  'hero-prev',
      nextId:  'hero-next',
      dotsSel: '#hero-dots button',
      intervalMs: 6000,
    });


    /* ── Nav active on scroll ── */
    (() => {
      const links = document.querySelectorAll('nav.primary a');
      const ids = [...links].map(l => l.getAttribute('href')).filter(h => h && h.startsWith('#') && h.length > 1);
      const sections = ids.map(id => document.querySelector(id)).filter(Boolean);

      const onScroll = () => {
        const y = window.scrollY + 140;
        let active = null;
        sections.forEach(s => { if (s.offsetTop <= y) active = '#' + s.id; });
        links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === active));
      };
      window.addEventListener('scroll', onScroll, { passive: true });
    })();

    /* ── Carrito + Checkout WhatsApp ── */
    (() => {
      const CART_KEY  = 'lamati_cart_v1';
      const WHATSAPP  = '51980912958';

      const PRODUCTS = {
        clasica:    { name: 'Salchipapa Clásica',    price: 14.00, img: 'Platos de La Mati/clasica.webp' },
        royal:      { name: 'SalchiRoyal Especial',  price: 16.50, img: 'Platos transparentes/4.webp' },
        americana:  { name: 'Salchipapa Americana',  price: 17.00, img: 'Platos transparentes/6.webp' },
        pollo:      { name: 'Salchipollo',           price: 16.00, img: 'Platos transparentes/2.webp' },
        arequip:    { name: 'La Mixta',              price: 17.50, img: 'Platos de La Mati/la mixta.webp' },
        krispi:     { name: 'Mati Krispi',           price: 24.00, img: 'Platos de La Mati/mati-krispi.webp' },
        francesa:   { name: 'Salchipapa Francesa',   price: 20.00, img: 'Platos de La Mati/Salchipapa Francesa.webp' },
        andina:     { name: 'Salchipapa Andina',     price: 17.00, img: 'Platos transparentes/7.webp' },
        combo:      { name: 'Combo Familia Mati',    price: 68.00, img: 'Combos%20FLYERS/COMBO%20FAMILIAR%201.webp', combo: true },
        combo2:     { name: 'Combo Familia Mati 2',  price: 73.00, img: 'Combos%20FLYERS/COMBO%20FAMILIAR%202.webp', combo: true },
        'chicha-1l': { name: 'Chicha Morada 1 L',    price: 3.00,  img: 'FOTO DE CHICHA DE MAIZ MORADO DE 1 LITRO.webp', noSauce: true },
      };

      const FREE_CLASICAS   = 3;
      const FREE_ESPECIALES = 2;
      const EXTRA_ESPECIAL  = 0.50;

      // Reglas de salsas según el producto
      // maxCls/maxEsp: tope de selección · freeEsp: especiales gratis · extra: costo por especial extra
      function sauceRule(id) {
        if (PRODUCTS[id]?.combo) {
          return { maxCls: 3, freeEsp: 3, maxEsp: 3, extra: 0 };
        }
        return { maxCls: FREE_CLASICAS, freeEsp: FREE_ESPECIALES, maxEsp: Infinity, extra: EXTRA_ESPECIAL };
      }

      const SALSAS = {
        clasicas: [
          { id: 'mayonesa', name: 'Mayonesa',          img: 'Salsas de La Mati/mayonesa.webp' },
          { id: 'ketchup',  name: 'Ketchup',            img: 'Salsas de La Mati/ketchup.webp' },
          { id: 'mostaza',  name: 'Mostaza',            img: 'Salsas de La Mati/mostaza.webp' },
          { id: 'aji',      name: 'Ají Mati',           img: 'Salsas de La Mati/aji.webp' },
        ],
        especiales: [
          { id: 'honey',    name: 'Honey Mustard',       img: 'Salsas de La Mati/honey.webp' },
          { id: 'palta',    name: 'Palta',               img: 'Salsas de La Mati/palta.webp' },
          { id: 'aceituna', name: 'Aceituna',             img: 'Salsas de La Mati/aceituna.webp' },
          { id: 'pimenton', name: 'Pimentón Ahumado',    img: 'Salsas de La Mati/Pimentopn ahumado.webp' },
          { id: 'especial', name: 'Especial de la Casa', img: 'Salsas de La Mati/especial de la casa.webp' },
          { id: 'bigmati',  name: 'Big Mati',             img: 'Salsas de La Mati/big mati.webp' },
        ]
      };

      let cart = [];
      try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { cart = []; }
      // Seguridad: localStorage es manipulable por el usuario. Se reconstruye cada item
      // desde el catálogo (PRODUCTS) y solo se conservan qty/salsas validados.
      const escapeHtml = (v) => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      const knownSauce = (kind, ids) => Array.isArray(ids)
        ? [...new Set(ids)].filter(id => typeof id === 'string' && SALSAS[kind].some(s => s.id === id))
        : [];
      cart = (Array.isArray(cart) ? cart : [])
        .filter(item => item && typeof item.id === 'string' && Object.prototype.hasOwnProperty.call(PRODUCTS, item.id))
        .map(item => ({
          id: item.id,
          ...PRODUCTS[item.id],
          qty: Math.min(99, Math.max(1, Math.floor(Number(item.qty)) || 1)),
          salsas: { cls: knownSauce('clasicas', item.salsas?.cls), esp: knownSauce('especiales', item.salsas?.esp) }
        }));

      const $    = (sel) => document.querySelector(sel);
      const fab          = $('#cart-fab');
      const countEl      = $('#cart-count');
      const overlay      = $('#cart-overlay');
      const drawer       = $('#cart-drawer');
      const bodyEl       = $('#cart-body');
      const totalEl      = $('#cart-total');
      const closeBtn     = $('#cart-close');
      const checkoutBtn  = $('#cart-checkout');
      const clearBtn = $('#cart-clear');

      const fmt        = (n) => 'S/. ' + n.toFixed(2);
      const totalCount = () => cart.reduce((s, i) => s + i.qty, 0);
      const totalPrice = () => cart.reduce((s, i) => {
        const r = sauceRule(i.id);
        const espExtra = Math.max(0, (i.salsas?.esp?.length || 0) - r.freeEsp);
        return s + i.price * i.qty + espExtra * r.extra;
      }, 0);

      function save() {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        render();
      }

      function saucePickerHtml(item) {
        if (PRODUCTS[item.id]?.noSauce) return '';
        const r  = sauceRule(item.id);
        const sl = item.salsas || { cls: [], esp: [] };
        const clsMaxed  = sl.cls.length >= r.maxCls;
        const espMaxed  = sl.esp.length >= r.maxEsp;
        const espExtras = Math.max(0, sl.esp.length - r.freeEsp);

        const clsChips = SALSAS.clasicas.map(s => {
          const on  = sl.cls.includes(s.id);
          const dis = !on && clsMaxed;
          return `<button class="sauce-chip${on ? ' sel' : ''}" data-sauce="${s.id}" data-stype="cls"${dis ? ' disabled' : ''}>${s.name}</button>`;
        }).join('');

        const espChips = SALSAS.especiales.map(s => {
          const on  = sl.esp.includes(s.id);
          const dis = !on && espMaxed;
          return `<button class="sauce-chip${on ? ' sel' : ''}" data-sauce="${s.id}" data-stype="esp"${dis ? ' disabled' : ''}>${s.name}</button>`;
        }).join('');

        const espLabel = r.extra > 0
          ? `Especiales — ${r.freeEsp} gratis · extra +S/. ${r.extra.toFixed(2)}`
          : `Especiales — hasta ${r.maxEsp} gratis`;
        const espCount = r.maxEsp === Infinity
          ? `${sl.esp.length} especial${sl.esp.length !== 1 ? 'es' : ''}`
          : `${sl.esp.length}/${r.maxEsp} especiales`;

        let tally = `${sl.cls.length}/${r.maxCls} clásicas &nbsp;·&nbsp; ${espCount}`;
        if (espExtras > 0 && r.extra > 0) tally += ` &nbsp;<span class="tally-extra">+S/. ${(espExtras * r.extra).toFixed(2)} extra</span>`;

        return `
          <div class="cart-item-sauces">
            <p class="sauces-label">Elige tus salsas</p>
            <div class="sauces-subgroup">
              <p class="sauces-subgroup-name">Clásicas — hasta ${r.maxCls} gratis</p>
              <div class="sauces-chips">${clsChips}</div>
            </div>
            <div class="sauces-subgroup">
              <p class="sauces-subgroup-name">${espLabel}</p>
              <div class="sauces-chips">${espChips}</div>
            </div>
            <p class="sauces-tally">${tally}</p>
          </div>`;
      }

      function render() {
        const n = totalCount();
        countEl.textContent = n;
        fab.classList.toggle('empty', n === 0);

        if (cart.length === 0) {
          bodyEl.innerHTML = `
            <div class="cart-empty">
              <p><strong>Tu pedido está vacío</strong></p>
              <p>Agrega tus salchipapas favoritas para empezar.</p>
            </div>`;
          checkoutBtn.setAttribute('disabled', '');
        } else {
          bodyEl.innerHTML = cart.map(item => `
            <div class="cart-item" data-id="${escapeHtml(item.id)}">
              <div class="cart-item-img"><img src="${escapeHtml(item.img)}" alt="" loading="lazy" decoding="async"></div>
              <div class="cart-item-info">
                <h4>${escapeHtml(item.name)}</h4>
                <span class="price">${fmt(item.price * item.qty)}</span>
                <div class="cart-qty">
                  <button type="button" data-act="dec" aria-label="Restar uno">−</button>
                  <span>${Number(item.qty)}</span>
                  <button type="button" data-act="inc" aria-label="Sumar uno">+</button>
                </div>
              </div>
              <button type="button" class="cart-item-remove" data-act="rm" aria-label="Quitar del pedido">×</button>
              ${saucePickerHtml(item)}
            </div>
          `).join('');
          checkoutBtn.removeAttribute('disabled');
        }
        totalEl.textContent = fmt(totalPrice());
      }

      function showToast(msg) {
        let toast = document.querySelector('.cart-toast');
        if (!toast) {
          toast = document.createElement('div');
          toast.className = 'cart-toast';
          document.body.appendChild(toast);
        }
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toast._t);
        toast._t = setTimeout(() => toast.classList.remove('show'), 2200);
      }

      function bumpFab() {
        fab.classList.remove('bump');
        void fab.offsetWidth; // reflow
        fab.classList.add('bump');
      }

      function addToCart(productId) {
        const product = PRODUCTS[productId];
        if (!product) return;
        const existing = cart.find(item => item.id === productId);
        if (existing) existing.qty = Math.min(99, existing.qty + 1);
        else cart.push({ id: productId, ...product, qty: 1, salsas: { cls: [], esp: [] } });
        save();
        showToast(product.name + ' agregado');
        bumpFab();
      }

      function openCart() {
        drawer.classList.add('open');
        overlay.classList.add('open');
        drawer.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      }
      function closeCart() {
        drawer.classList.remove('open');
        overlay.classList.remove('open');
        drawer.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      }

      function checkout(e) {
        if (e) e.preventDefault();
        if (cart.length === 0) return;

        const lines = cart.map(item => {
          if (PRODUCTS[item.id]?.noSauce) {
            return `• ${item.qty} × ${item.name} — ${fmt(item.price * item.qty)}`;
          }
          const r      = sauceRule(item.id);
          const sl     = item.salsas || { cls: [], esp: [] };
          const clsSel = SALSAS.clasicas.filter(s => sl.cls.includes(s.id)).map(s => s.name);
          const espSel = SALSAS.especiales.filter(s => sl.esp.includes(s.id)).map(s => s.name);

          let sLine = '';
          if (clsSel.length || espSel.length) {
            sLine += '\n  🥣 ';
            if (clsSel.length) sLine += `Clásicas: ${clsSel.join(', ')}`;
            if (espSel.length) {
              if (clsSel.length) sLine += ' · ';
              if (r.extra > 0) {
                const freeEsp  = espSel.slice(0, r.freeEsp);
                const extraEsp = espSel.slice(r.freeEsp);
                sLine += `Especiales: ${freeEsp.join(', ')}`;
                if (extraEsp.length) sLine += ` + extras: ${extraEsp.join(', ')} (+S/. ${(extraEsp.length * r.extra).toFixed(2)})`;
              } else {
                sLine += `Especiales: ${espSel.join(', ')}`;
              }
            }
          } else {
            sLine = '\n  🥣 Sin salsas';
          }
          return `• ${item.qty} × ${item.name} — ${fmt(item.price * item.qty)}${sLine}`;
        }).join('\n\n');

        const text =
          `Hola La Mati! Quiero hacer este pedido:\n\n${lines}\n\n` +
          `Total: ${fmt(totalPrice())}\n\n¡Gracias!`;

        window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      }

      // Wire up
      fab.addEventListener('click', openCart);
      closeBtn.addEventListener('click', closeCart);
      overlay.addEventListener('click', closeCart);
      checkoutBtn.addEventListener('click', checkout);
      clearBtn.addEventListener('click', () => {
        if (cart.length === 0) return;
        if (confirm('¿Vaciar el carrito?')) { cart = []; save(); }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.classList.contains('open')) closeCart();
      });

      // Qty +/- · remove · sauce chips — event delegation
      bodyEl.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const item = btn.closest('.cart-item');
        if (!item) return;
        const id  = item.dataset.id;
        const idx = cart.findIndex(i => i.id === id);
        if (idx === -1) return;

        // Sauce chip
        if (btn.classList.contains('sauce-chip')) {
          if (btn.hasAttribute('disabled')) return;
          const sauceId = btn.dataset.sauce;
          const stype   = btn.dataset.stype;
          if (!cart[idx].salsas) cart[idx].salsas = { cls: [], esp: [] };
          const arr = cart[idx].salsas[stype];
          const pos = arr.indexOf(sauceId);
          if (pos !== -1) arr.splice(pos, 1);
          else arr.push(sauceId);
          save();
          return;
        }

        // Qty / remove
        const act = btn.dataset.act;
        if (act === 'inc') cart[idx].qty = Math.min(99, cart[idx].qty + 1);
        else if (act === 'dec') cart[idx].qty = Math.max(1, cart[idx].qty - 1);
        else if (act === 'rm') cart.splice(idx, 1);
        save();
      });

      // Hook todos los botones [data-product]
      document.querySelectorAll('[data-product]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const id = btn.dataset.product;
          if (!PRODUCTS[id]) return;
          // Si el botón es solo añadir (no scroll), prevent default
          const href = btn.getAttribute('href');
          if (!href || href === '#' || href === '') e.preventDefault();
          addToCart(id);
        });
      });

      render();
    })();
