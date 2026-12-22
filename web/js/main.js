/* ==========================================================================
   ELAA · Estudio Lirión — comportamiento de la página (versión 3)
   Lee data/sitio.js, data/servicios.js y data/sedes.js. Mapa: Leaflet con
   mosaicos de CARTO (datos de OpenStreetMap), sin clave. Sin otras librerías.
   ========================================================================== */
(() => {
  'use strict';

  const SITIO = window.SITIO;
  const SERVICIOS = window.SERVICIOS || [];
  const SEDES = window.SEDES || [];
  if (!SITIO) { console.error('Falta data/sitio.js'); return; }

  /* ---------- utilidades ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mqHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  const mqDesktop = window.matchMedia('(min-width: 900px)');
  const reduce = () => mqReduce.matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (a, n) => ((a % n) + n) % n;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ico = (id, extra = '') => `<svg class="i ${extra}" aria-hidden="true"><use href="#${id}"/></svg>`;
  const WA_ICON = ico('i-wa', 'i--fill');

  /* ---------- WhatsApp: un solo número para toda la web ---------- */
  const waUrl = (msg) => `https://wa.me/${SITIO.whatsapp.numero}` + (msg ? `?text=${encodeURIComponent(msg)}` : '');
  function hydrateWa(root = document) {
    $$('[data-wa]', root).forEach((a) => {
      a.href = waUrl(a.dataset.waMsg || SITIO.whatsapp.mensajeBase);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });
  }
  const srcset = (img) => img.anchos.map((w) => `${img.base}-${w}.jpg ${w}w`).join(', ');

  /* ---------- horario y estado "abierto ahora" ---------- */
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const parseHM = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  const fmt = (s) => { const [h, m] = s.split(':').map(Number); return `${((h + 11) % 12) + 1}${m ? ':' + String(m).padStart(2, '0') : ''} ${h >= 12 ? 'p. m.' : 'a. m.'}`; };
  function limaNow() {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: SITIO.zonaHoraria || 'America/Lima', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const p = Object.fromEntries(f.formatToParts(new Date()).map((x) => [x.type, x.value]));
    return { dow: { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[p.weekday], min: Number(p.hour) * 60 + Number(p.minute) };
  }
  function statusInfo(sede) {
    const { dow, min } = limaNow();
    const slotFor = (d) => sede.horarios.find((h) => h.dias.includes(d));
    const lunch = sede.refrigerio ? [parseHM(sede.refrigerio.desde), parseHM(sede.refrigerio.hasta)] : null;
    const today = slotFor(dow);
    if (today) {
      const open = parseHM(today.abre);
      const close = parseHM(today.cierra);
      if (min >= open && min < close) {
        if (lunch && min >= lunch[0] && min < lunch[1]) return { open: false, text: `En refrigerio · volvemos a las ${fmt(sede.refrigerio.hasta)}` };
        return { open: true, text: `Abierto · cerramos a las ${fmt(today.cierra)}` };
      }
      if (min < open) return { open: false, text: `Cerrado · abrimos hoy a las ${fmt(today.abre)}` };
    }
    for (let i = 1; i <= 7; i++) {
      const d = (dow + i) % 7;
      const s = slotFor(d);
      if (s) return { open: false, text: `Cerrado · abrimos ${i === 1 ? 'mañana' : `el ${DIAS[d]}`} a las ${fmt(s.abre)}` };
    }
    return { open: false, text: 'Horario de atención' };
  }

  /* ==========================================================================
     CABECERA: siempre visible, menú móvil y sección actual resaltada
     ========================================================================== */
  const nav = $('[data-nav]');
  const toggle = $('.nav__toggle');
  const navLabel = $('#nav-label');
  let menuOpen = false;
  function setMenu(open) {
    menuOpen = open;
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    navLabel.textContent = open ? 'Cerrar' : 'Menú';
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }
  toggle.addEventListener('click', () => setMenu(!menuOpen));
  $$('.nav__menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) { setMenu(false); toggle.focus(); } });
  window.matchMedia('(min-width: 960px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  function initScrollSpy() {
    const links = new Map($$('.nav__link[data-sec]').map((a) => [a.dataset.sec, a]));
    const secs = [...links.keys()].map((id) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) links.forEach((a, id) => a.classList.toggle('is-current', id === e.target.id)); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach((s) => io.observe(s));
    new IntersectionObserver((es) => { if (es[0].isIntersecting) links.forEach((a) => a.classList.remove('is-current')); }, { rootMargin: '-45% 0px -50% 0px' }).observe($('#inicio'));
  }

  /* ==========================================================================
     PORTADA: carrusel de servicios (sin botones; puntos, deslizar o teclado)
     El avance automático se detiene en cuanto la persona lo toca.
     ========================================================================== */
  function initHero() {
    const root = $('#hcar');
    const view = $('#hcar-view');
    if (!root || !view) return;

    const slidesData = SERVICIOS.map((s) => ({ img: s.imagen, titulo: s.nombre, texto: s.resumen, boton: 'Consultar', msg: s.mensaje }));
    const first = view.firstElementChild;
    const total = slidesData.length + 1;
    first.setAttribute('role', 'group');
    first.setAttribute('aria-roledescription', 'diapositiva');
    first.setAttribute('aria-label', `1 de ${total}`);
    const cardHTML = (s) => `
      <div class="hslide__card">
        <p class="hslide__title">${esc(s.titulo)}</p>
        <p class="hslide__text">${esc(s.texto)}</p>
        <a class="btn btn--gold btn--sm" href="#" data-wa data-wa-msg="${esc(s.msg)}">${WA_ICON}<span>${esc(s.boton)}</span></a>
      </div>`;
    first.insertAdjacentHTML('beforeend', cardHTML({
      titulo: 'Primera consulta sin costo',
      texto: 'Cuéntenos su caso por WhatsApp, por teléfono o en persona.',
      boton: 'Escribir por WhatsApp',
      msg: SITIO.whatsapp.mensajeBase
    }));
    view.insertAdjacentHTML('beforeend', slidesData.map((s, i) => `
      <article class="hslide" role="group" aria-roledescription="diapositiva" aria-label="${i + 2} de ${total}">
        <img src="${esc(s.img.base)}-${s.img.anchos[0]}.jpg" srcset="${esc(srcset(s.img))}" sizes="(min-width: 960px) 44vw, 100vw" width="1600" height="900" loading="lazy" decoding="async" alt="${esc(s.img.alt)}">
        ${cardHTML(s)}
      </article>`).join(''));

    const slides = $$('.hslide', view);
    const N = slides.length;
    const auto = !reduce();
    root.insertAdjacentHTML('beforeend', `
      <div class="hcar__bar">
        <div class="hdots" role="group" aria-label="Elegir diapositiva">
          ${slides.map((_, i) => `<button class="hdot" type="button" aria-label="Ir a la diapositiva ${i + 1}" aria-current="${i === 0}"><i><b></b></i></button>`).join('')}
        </div>
      </div>
      <p class="sr-only" id="hcar-live" aria-live="polite"></p>`);
    hydrateWa(root);

    const dots = $$('.hdot', root);
    const fills = dots.map((d) => $('b', d));
    const live = $('#hcar-live');
    const DUR = 6500;
    let idx = 0, elapsed = 0, engaged = !auto, hover = false, focusIn = false, inView = true, last = 0;
    const running = () => !engaged && !hover && !focusIn && inView && !document.hidden;

    function engage() { // la persona tocó el carrusel: ya no avanza solo
      if (engaged) return;
      engaged = true;
      fills.forEach((f) => { f.style.transform = ''; });
    }
    function go(n, byUser = false) {
      if (byUser) engage();
      n = (n + N) % N;
      if (n === idx) return;
      slides[idx].classList.remove('is-active');
      fills[idx].style.transform = '';
      idx = n;
      slides[idx].classList.add('is-active');
      elapsed = 0;
      dots.forEach((d, i) => d.setAttribute('aria-current', String(i === idx)));
      fills[idx].style.transform = engaged ? '' : 'scaleX(0)';
      if (byUser) live.textContent = `Diapositiva ${idx + 1} de ${N}`;
    }
    function tick(t) {
      requestAnimationFrame(tick);
      const dt = last ? Math.min(120, t - last) : 0;
      last = t;
      if (!running()) return;
      elapsed += dt;
      fills[idx].style.transform = `scaleX(${Math.min(elapsed / DUR, 1).toFixed(3)})`;
      if (elapsed >= DUR) go(idx + 1);
    }
    if (auto) { fills[0].style.transform = 'scaleX(0)'; requestAnimationFrame(tick); }

    dots.forEach((d, i) => d.addEventListener('click', () => go(i, true)));
    root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
    root.addEventListener('pointerleave', () => { hover = false; });
    root.addEventListener('focusin', () => { focusIn = true; engage(); });
    root.addEventListener('focusout', () => { focusIn = false; });
    new IntersectionObserver((es) => { inView = es[0].isIntersecting; }, { threshold: 0.25 }).observe(root);
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1, true); }
    });

    /* deslizar con el dedo o el mouse */
    let sw = null;
    view.addEventListener('pointerdown', (e) => {
      if ((e.pointerType === 'mouse' && e.button !== 0) || e.target.closest('a, button')) return;
      sw = { id: e.pointerId, x0: e.clientX, t0: e.timeStamp };
    });
    const endSwipe = (e) => {
      if (!sw || e.pointerId !== sw.id) return;
      const dx = e.clientX - sw.x0;
      const v = dx / Math.max(1, e.timeStamp - sw.t0);
      sw = null;
      if (e.type === 'pointercancel') return;
      if (Math.abs(dx) > 50 || (Math.abs(dx) > 24 && Math.abs(v) > 0.4)) go(idx + (dx < 0 ? 1 : -1), true);
    };
    view.addEventListener('pointerup', endSwipe);
    view.addEventListener('pointercancel', endSwipe);
  }

  /* ==========================================================================
     SERVICIOS: casillas del mismo tamaño (carrusel en el teléfono) + detalle
     ========================================================================== */
  /* ventana emergente reutilizable: Esc, clic afuera y botón X la cierran; devuelve el foco a quien la abrió */
  function dialogKit(dlg, closeBtn) {
    if (!dlg || typeof dlg.showModal !== 'function') return null;
    let opener = null;
    const close = () => {
      if (!dlg.open) return;
      const done = () => { dlg.classList.remove('is-closing'); dlg.close(); };
      if (reduce()) { done(); return; }
      dlg.classList.add('is-closing');
      window.setTimeout(done, 280);
    };
    dlg.addEventListener('close', () => { document.documentElement.style.overflow = menuOpen ? 'hidden' : ''; if (opener) opener.focus({ preventScroll: true }); });
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
    closeBtn.addEventListener('click', close);
    return {
      open(from) { opener = from || null; document.documentElement.style.overflow = 'hidden'; dlg.showModal(); },
      close
    };
  }

  function initServicios() {
    const ul = $('#tiles');
    if (!ul || !SERVICIOS.length) return;

    ul.innerHTML = SERVICIOS.map((s, i) => `
      <li class="tilewrap" data-reveal style="--d:${i * 60}ms">
        <button class="tile" type="button" data-id="${esc(s.id)}" aria-haspopup="dialog">
          <img class="tile__img" src="${esc(s.imagen.base)}-${s.imagen.anchos[0]}.jpg" srcset="${esc(srcset(s.imagen))}" sizes="(min-width: 1040px) 25vw, (min-width: 640px) 33vw, 78vw" width="1600" height="900" loading="lazy" decoding="async" alt="">
          <span class="tile__shade"></span>
          <span class="tile__top"><span class="tile__ico">${ico(s.icono)}</span><span class="tile__go">${ico('i-arrow')}</span></span>
          <span class="tile__body"><span class="tile__title">${esc(s.nombre)}</span><span class="tile__text">${esc(s.resumen)}</span></span>
        </button>
      </li>`).join('') + `
      <li class="tilewrap tilewrap--cta" data-reveal style="--d:${SERVICIOS.length * 60}ms">
        <div class="tile tile--cta">
          <span class="tile__ico">${ico('i-chat')}</span>
          <h3 class="tile__title">¿No encuentra su caso aquí?</h3>
          <p class="tile__text">Cuéntenos brevemente su situación y le indicamos cómo podemos ayudarle.</p>
          <a class="btn btn--gold btn--sm" href="#" data-wa data-wa-msg="Hola, quisiera contarles mi caso.">${WA_ICON}<span>Contar mi caso</span></a>
        </div>
      </li>`;
    hydrateWa(ul);

    /* puntos del carrusel del teléfono (solo indicadores) */
    const total = SERVICIOS.length + 1;
    const dotsEl = $('#tiles-dots');
    dotsEl.innerHTML = Array.from({ length: total }, () => '<span class="dot"></span>').join('');
    const tdots = $$('.dot', dotsEl);
    let raf = 0;
    const paintDots = () => {
      raf = 0;
      const first = ul.children[0];
      const gap = parseFloat(getComputedStyle(ul).columnGap) || 0;
      const i = ul.scrollWidth > ul.clientWidth + 2 ? clamp(Math.round(ul.scrollLeft / (first.offsetWidth + gap)), 0, total - 1) : 0;
      tdots.forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
    };
    ul.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(paintDots); }, { passive: true });
    window.addEventListener('resize', paintDots);
    paintDots();

    /* ventana con los casos de cada servicio */
    const dlg = $('#srv-dialog');
    const kit = dialogKit(dlg, $('#dlg-close'));
    ul.addEventListener('click', (e) => {
      const btn = e.target.closest('.tile[data-id]');
      if (!btn) return;
      const s = SERVICIOS.find((x) => x.id === btn.dataset.id);
      if (!s) return;
      if (!kit) { window.open(waUrl(s.mensaje), '_blank', 'noopener'); return; }
      const img = $('#dlg-img');
      img.src = `${s.imagen.base}-${s.imagen.anchos[s.imagen.anchos.length - 1]}.jpg`;
      img.alt = s.imagen.alt;
      $('#dlg-ico').innerHTML = ico(s.icono);
      $('#dlg-title').textContent = s.nombre;
      $('#dlg-text').textContent = s.resumen;
      $('#dlg-list').innerHTML = s.temas.map((t) => `<li>${ico('i-check')}<span>${esc(t)}</span></li>`).join('');
      $('#dlg-wa').dataset.waMsg = s.mensaje;
      hydrateWa(dlg);
      kit.open(btn);
    });
  }

  /* ==========================================================================
     CARRUSEL INFINITO DE CARTAS (equipo y reseñas)
     Las cartas dan la vuelta sin fin. La carta sigue el dedo/mouse 1:1; al
     soltar decide la distancia o la velocidad. Avanza solo hasta que alguien
     lo toca. Con pocas cartas (2 abogados) se repiten para llenar la pantalla.
     ========================================================================== */
  function stageCarousel(o) {
    const { root, cards, N, live, label, prev, next } = o;
    const M = cards.length; // múltiplo de N: la carta k siempre muestra el elemento k mod N
    const wrap = (x) => mod(x + M / 2, M) - M / 2; // distancia circular con signo
    let active = 0;
    let drag = null;
    let lastWheel = 0;
    let stopped = false;
    let hover = false;
    let inView = true;
    let timer = 0;

    const stepPx = () => cards[0].offsetWidth * o.step;

    function paint(i, p) {
      const ap = Math.abs(p);
      const sg = Math.sign(p) || 0;
      const near = Math.min(ap, 1);
      const mid = clamp(ap - 1, 0, 1);
      const far = clamp(ap - 2, 0, 1);
      const x = sg * stepPx() * (near + mid * 0.8 + far * 0.5);
      const y = o.yOff * (near + mid * 0.8 + far * 0.4);
      const sc = ap <= 1 ? lerp(1, o.scale[0], ap) : ap <= 2 ? lerp(o.scale[0], o.scale[1], ap - 1) : lerp(o.scale[1], o.scale[1] - 0.08, far);
      const op = ap <= 1 ? lerp(1, o.opac[0], ap) : ap <= 2 ? lerp(o.opac[0], o.opac[1], ap - 1) : ap <= 3 ? lerp(o.opac[1], 0, ap - 2) : 0;
      const rot = clamp(p, -2, 2) * o.tilt;
      const c = cards[i];
      c.style.transform = `translate3d(-50%,0,0) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      c.style.opacity = op.toFixed(3);
      c.style.zIndex = String(100 - Math.round(ap * 20));
      c.style.pointerEvents = ap > 2.4 ? 'none' : 'auto';
    }

    function layout(dx = 0) {
      const shift = dx / stepPx();
      cards.forEach((c, k) => paint(k, wrap(k - active + shift)));
      cards.forEach((c, k) => {
        const on = k === mod(active, M);
        c.setAttribute('aria-hidden', String(!on));
        $$('a, button', c).forEach((el) => { el.tabIndex = on ? 0 : -1; });
      });
      if (o.onChange) o.onChange(mod(active, N));
    }

    function setActive(a, announce = true) {
      active = mod(a, M);
      layout(0);
      if (announce && live) live.textContent = label(mod(active, N), N);
    }

    const stopAuto = () => { stopped = true; window.clearInterval(timer); };
    if (o.autoplay && !reduce()) {
      timer = window.setInterval(() => { if (!stopped && inView && !hover && !document.hidden && !drag) setActive(active + 1, false); }, o.autoplay);
      ['pointerdown', 'keydown', 'wheel', 'focusin'].forEach((ev) => root.addEventListener(ev, stopAuto, { once: true, passive: true }));
      root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
      root.addEventListener('pointerleave', () => { hover = false; });
      new IntersectionObserver((es) => { inView = es[0].isIntersecting; }, { threshold: 0.3 }).observe(root);
    }

    root.addEventListener('pointerdown', (e) => {
      if ((e.pointerType === 'mouse' && e.button !== 0) || e.target.closest('a, button')) return;
      drag = { id: e.pointerId, x0: e.clientX, dx: 0, v: 0, lx: e.clientX, lt: e.timeStamp, moved: false, card: e.target.closest('.scar__card') };
    });
    root.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag.dx = e.clientX - drag.x0;
      const dt = e.timeStamp - drag.lt;
      if (dt > 0) { drag.v = lerp(drag.v, (e.clientX - drag.lx) / dt, 0.4); drag.lx = e.clientX; drag.lt = e.timeStamp; }
      if (!drag.moved && Math.abs(drag.dx) > 6) {
        drag.moved = true;
        root.classList.add('is-dragging');
        root.setPointerCapture(e.pointerId);
      }
      if (drag.moved) layout(drag.dx);
    });
    const endDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      root.classList.remove('is-dragging');
      if (root.hasPointerCapture && root.hasPointerCapture(e.pointerId)) root.releasePointerCapture(e.pointerId);
      if (e.type === 'pointercancel') { layout(0); return; }
      if (!d.moved) { // toque: si fue sobre una carta de al lado, la trae al centro
        const k = d.card ? cards.indexOf(d.card) : -1;
        if (k >= 0) { const delta = Math.round(wrap(k - active)); if (delta !== 0) setActive(active + delta); }
        return;
      }
      const commit = Math.abs(d.dx) > stepPx() * 0.22 || Math.abs(d.v) > 0.45; // distancia O velocidad
      if (commit) setActive(active + ((d.dx < 0 || (d.dx === 0 && d.v < 0)) ? 1 : -1));
      else layout(0);
    };
    root.addEventListener('pointerup', endDrag);
    root.addEventListener('pointercancel', endDrag);

    root.addEventListener('wheel', (e) => { // trackpad o shift + rueda
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 8) return;
      e.preventDefault();
      const now = performance.now();
      if (now - lastWheel < 500) return;
      lastWheel = now;
      setActive(active + (e.deltaX > 0 ? 1 : -1));
    }, { passive: false });

    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); setActive(active - 1); }
    });
    if (prev) prev.addEventListener('click', () => { stopAuto(); setActive(active - 1); });
    if (next) next.addEventListener('click', () => { stopAuto(); setActive(active + 1); });

    root.classList.add('is-dragging'); // primera colocación sin animar
    layout(0);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('is-dragging')));
    if ('ResizeObserver' in window) new ResizeObserver(() => { if (!drag) layout(0); }).observe(root);
    return { setActive };
  }

  const poolSize = (n) => n * Math.ceil(8 / n); // al menos 8 cartas, múltiplo de n

  /* ==========================================================================
     EQUIPO: solo las cartas que hay (2), una encima de la otra.
     La de arriba sigue el dedo/mouse 1:1; al soltar decide la distancia o la
     velocidad. Deslizando, tocando la de atrás o con las flechas del teclado,
     se intercambian. Avanza sola hasta que alguien la toca.
     ========================================================================== */
  function deckCarousel(o) {
    const { root, cards, live, label, autoplay, onOpen } = o;
    const N = cards.length;
    let active = 0;
    let busy = false;
    let drag = null;
    let lastWheel = 0;
    let stopped = false;
    let hover = false;
    let inView = true;
    let timer = 0;

    const geo = () => {
      const cw = cards[0].offsetWidth;
      // el par de cartas siempre cabe en el ancho disponible (también en el teléfono)
      return { cw, peek: clamp(root.clientWidth - cw - 28, cw * 0.14, cw * 0.62) };
    };
    const POS = (g, pos) => {
      if (pos === 0) return { x: -g.peek / 2, y: 0, r: 0, s: 1, o: 1, z: 30 };
      if (pos === 1) return { x: g.peek / 2, y: 16, r: 4.5, s: 0.93, o: 0.8, z: 20 };
      return { x: g.peek / 2, y: 30, r: 2, s: 0.86, o: 0, z: 10 };
    };
    const mix = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), r: lerp(a.r, b.r, t), s: lerp(a.s, b.s, t), o: lerp(a.o, b.o, t), z: a.z });
    const apply = (c, st) => {
      c.style.transform = `translate3d(-50%,0,0) translate3d(${st.x.toFixed(1)}px,${st.y.toFixed(1)}px,0) rotate(${st.r.toFixed(2)}deg) scale(${st.s.toFixed(3)})`;
      c.style.opacity = st.o;
      c.style.zIndex = st.z;
    };

    function layout(dx = 0) {
      const g = geo();
      const prog = clamp(Math.abs(dx) / (g.cw * 0.55), 0, 1);
      cards.forEach((c, i) => {
        const pos = mod(i - active, N);
        let st = POS(g, pos);
        if (dx !== 0) {
          if (pos === 0) st = { x: st.x + dx, y: 0, r: dx * 0.045, s: 1, o: 1, z: 30 };
          else if (pos === 1) st = mix(POS(g, 1), POS(g, 0), prog * 0.7); // la de atrás sube mientras la de arriba se va
        }
        apply(c, st);
        c.setAttribute('aria-hidden', String(pos !== 0));
        $$('a, button', c).forEach((el) => { el.tabIndex = pos === 0 ? 0 : -1; });
      });
    }

    // la de arriba sale hacia `dir` y pasa atrás; la otra sube
    function next(dir = -1) {
      if (busy || N < 2) return;
      busy = true;
      const finish = () => { active = mod(active + 1, N); layout(0); busy = false; if (live) live.textContent = label(active, N); };
      if (reduce()) { finish(); return; }
      const g = geo();
      apply(cards[active], { x: -g.peek / 2 + dir * g.cw * 0.8, y: -8, r: dir * 9, s: 1, o: 1, z: 30 });
      apply(cards[mod(active + 1, N)], { ...POS(g, 0), z: 20 });
      window.setTimeout(finish, 240);
    }

    const stopAuto = () => { stopped = true; window.clearInterval(timer); };
    if (autoplay && !reduce()) {
      timer = window.setInterval(() => { if (!stopped && inView && !hover && !document.hidden && !drag) next(-1); }, autoplay);
      ['pointerdown', 'keydown', 'wheel', 'focusin'].forEach((ev) => root.addEventListener(ev, stopAuto, { once: true, passive: true }));
      root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
      root.addEventListener('pointerleave', () => { hover = false; });
      new IntersectionObserver((es) => { inView = es[0].isIntersecting; }, { threshold: 0.3 }).observe(root);
    }

    let skipClick = false; // el «clic» que sigue a un arrastre o a un toque ya atendido no debe abrir el perfil
    root.addEventListener('pointerdown', (e) => {
      skipClick = false;
      if (busy || (e.pointerType === 'mouse' && e.button !== 0) || e.target.closest('a, button')) return;
      drag = { id: e.pointerId, x0: e.clientX, dx: 0, v: 0, lx: e.clientX, lt: e.timeStamp, moved: false, card: e.target.closest('.scar__card') };
    });
    root.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag.dx = e.clientX - drag.x0;
      const dt = e.timeStamp - drag.lt;
      if (dt > 0) { drag.v = lerp(drag.v, (e.clientX - drag.lx) / dt, 0.4); drag.lx = e.clientX; drag.lt = e.timeStamp; }
      if (!drag.moved && Math.abs(drag.dx) > 6) {
        drag.moved = true;
        root.classList.add('is-dragging');
        root.setPointerCapture(e.pointerId);
      }
      if (drag.moved) layout(drag.dx);
    });
    const endDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      root.classList.remove('is-dragging');
      if (root.hasPointerCapture && root.hasPointerCapture(e.pointerId)) root.releasePointerCapture(e.pointerId);
      if (e.type === 'pointercancel') { layout(0); return; }
      if (!d.moved) { // un toque en la de atrás la sube; en la de arriba lo atiende el «click» (abajo)
        if (d.card && d.card !== cards[active]) { skipClick = true; next(-1); }
        return;
      }
      skipClick = true;
      const commit = Math.abs(d.dx) > geo().cw * 0.28 || Math.abs(d.v) > 0.5; // distancia O velocidad
      if (commit) next(Math.sign(d.dx || d.v) || -1);
      else layout(0); // vuelve rápido a su sitio
    };
    root.addEventListener('pointerup', endDrag);
    root.addEventListener('pointercancel', endDrag);
    /* abrir con «click» (no con pointerup): en el teléfono, el clic que sigue al toque caería sobre la ventana recién abierta y la cerraría */
    root.addEventListener('click', (e) => {
      if (!onOpen || skipClick || e.target.closest('a, button')) return;
      const card = e.target.closest('.scar__card');
      if (card && card === cards[active]) onOpen(active);
    });
    root.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 8) return;
      e.preventDefault();
      const now = performance.now();
      if (now - lastWheel < 700) return;
      lastWheel = now;
      next(e.deltaX > 0 ? -1 : 1);
    }, { passive: false });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next(-1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); next(1); }
      else if ((e.key === 'Enter' || e.key === ' ') && e.target === root && onOpen) { e.preventDefault(); onOpen(active); }
    });

    root.classList.add('is-dragging'); // primera colocación sin animar
    layout(0);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('is-dragging')));
    if ('ResizeObserver' in window) new ResizeObserver(() => { if (!drag && !busy) layout(0); }).observe(root);
    return { next };
  }

  function initTeam() {
    const stage = $('#team-stage');
    const team = SITIO.equipo || [];
    if (!stage || !team.length) return;
    const N = team.length;
    const cards = Array.from({ length: N }, (_, k) => {
      const p = team[k];
      const nombre = `${p.tratamiento} ${p.nombre}`;
      const el = document.createElement('article');
      el.className = 'scar__card';
      el.setAttribute('role', 'group');
      el.setAttribute('aria-roledescription', 'diapositiva');
      el.setAttribute('aria-label', nombre);
      el.innerHTML = `
        <div class="tcard">
          <div class="tcard__portrait">
            ${p.foto ? `<img class="tcard__photo" src="${esc(p.foto)}" alt="${esc(nombre)}" draggable="false">` : ''}
            <img class="tcard__mark" src="img/isotipo-260.png" alt="" width="260" height="366" draggable="false">
            <span class="tcard__mono" aria-hidden="true">${esc(p.iniciales)}</span>
            <button class="tcard__more" type="button" aria-haspopup="dialog" aria-label="Ver perfil de ${esc(nombre)}">${ico('i-plus')}</button>
          </div>
          <span class="tag">${esc(p.cargo)}</span>
          <h3 class="tcard__name">${esc(nombre)}</h3>
          <p class="tcard__cal">Registro CAL ${esc(p.cal)}</p>
          <a class="btn btn--navy btn--sm" href="#" data-wa data-wa-msg="Hola, quisiera una consulta con ${esc(nombre)}.">${WA_ICON}<span>Escribir por WhatsApp</span></a>
        </div>`;
      stage.appendChild(el);
      return el;
    });
    hydrateWa(stage);

    /* pop-up con el perfil breve de cada abogado (toque o clic en la carta, o en el botón «+») */
    const dlgEl = $('#team-dialog');
    const kit = dialogKit(dlgEl, $('#td-close'));
    const areas = SERVICIOS.map((s) => s.nombre.replace(/^Derecho (de )?/i, '').toLowerCase());
    const listaAreas = (areas.length > 1 ? areas.slice(0, -1).join(', ') + ' y ' + areas[areas.length - 1] : areas.join('')).replace(/^./, (c) => c.toUpperCase());
    function openProfile(i) {
      if (!kit) return;
      const p = team[i];
      const nombre = `${p.tratamiento} ${p.nombre}`;
      $('#td-portrait').innerHTML = (p.foto
        ? `<img class="td__photo" src="${esc(p.foto)}" alt="${esc(nombre)}">`
        : `<img class="td__mark" src="img/isotipo-260.png" alt="" width="260" height="366"><span class="td__mono" aria-hidden="true">${esc(p.iniciales)}</span>`);
      $('#td-tag').textContent = p.cargo;
      $('#td-name').textContent = nombre;
      $('#td-cal').textContent = `Colegio de Abogados de Lima · Registro CAL N.º ${p.cal}`;
      $('#td-text').textContent = p.perfil || '';
      const filas = [
        p.experiencia && ['Experiencia', p.experiencia],
        p.formacion && ['Formación', p.formacion],
        p.especialidades && p.especialidades.length && ['Especialidades', p.especialidades.join(', ')],
        ...(SITIO.datosEstudio || []),
        ['Áreas del estudio', listaAreas]
      ].filter(Boolean);
      $('#td-facts').innerHTML = filas.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
      $('#td-wa').dataset.waMsg = `Hola, quisiera una consulta con ${nombre}.`;
      hydrateWa(dlgEl);
      kit.open(cards[i].querySelector('.tcard__more'));
    }
    stage.addEventListener('click', (e) => {
      const b = e.target.closest('.tcard__more');
      if (b) openProfile(cards.indexOf(b.closest('.scar__card')));
    });

    deckCarousel({
      root: $('#team-car'), cards, live: $('#team-live'),
      label: (i, n) => `${team[i].tratamiento} ${team[i].nombre}, ${i + 1} de ${n}`,
      autoplay: 5600, onOpen: openProfile
    });
  }

  function initReviews() {
    const stage = $('#rev-stage');
    const data = SITIO.resenas || [];
    if (!stage || !data.length) return;
    const N = data.length;
    const cards = Array.from({ length: poolSize(N) }, (_, k) => {
      const r = data[k % N];
      const el = document.createElement('article');
      el.className = 'scar__card';
      el.setAttribute('role', 'group');
      el.setAttribute('aria-roledescription', 'diapositiva');
      el.setAttribute('aria-label', `Reseña ${(k % N) + 1} de ${N}`);
      el.innerHTML = `
        <div class="rcard">
          <div class="rcard__head">
            <div class="rcard__stars" aria-hidden="true">${ico('i-star', 'i--fill').repeat(5)}</div>
            ${r.ejemplo ? '<span class="rcard__ej">Reseña de ejemplo</span>' : ''}
          </div>
          <p class="rcard__text">${esc(r.texto)}</p>
          <div class="rcard__by">
            <span class="rcard__av" aria-hidden="true">${esc((r.autor || '?').trim().charAt(0).toUpperCase())}</span>
            <span class="rcard__who"><strong>${esc(r.autor)}</strong><span>${esc(r.detalle || '')}</span></span>
          </div>
        </div>`;
      stage.appendChild(el);
      return el;
    });
    const count = $('#rev-count');
    stageCarousel({
      root: $('#rev-car'), cards, N, live: $('#rev-live'), prev: $('#rev-prev'), next: $('#rev-next'),
      label: (i, n) => `Reseña ${i + 1} de ${n}`,
      onChange: (i) => { count.textContent = `${i + 1} / ${N}`; },
      step: 0.9, scale: [0.9, 0.8], opac: [0.65, 0.35], tilt: 0, yOff: 12, autoplay: 4800
    });
  }

  /* ==========================================================================
     SEDES: lista simple + mapa (Leaflet) + tarjeta
     ========================================================================== */
  function initSedes() {
    const list = $('#sedes-list');
    const mapEl = $('#map');
    const card = $('#scard');
    if (!list || !SEDES.length) return;

    list.innerHTML = SEDES.map((s) => `
      <li><button class="sitem" type="button" data-id="${esc(s.id)}" aria-current="false">
        <span class="sitem__ico">${ico('i-pin')}</span>
        <span><span class="sitem__name">${esc(s.nombre)}</span><span class="sitem__dist">${esc(s.distrito)}</span></span>
      </button></li>`).join('');

    let map = null;
    const markers = {};
    let current = null;

    if (window.L) {
      map = L.map(mapEl, { zoomControl: false, scrollWheelZoom: false, attributionControl: true });
      L.control.zoom({ position: 'topright', zoomInTitle: 'Acercar', zoomOutTitle: 'Alejar' }).addTo(map);
      // Mosaicos gratuitos y sin clave. Se elige el proveedor en data/sitio.js → mapa.proveedor ("esri" u "osm").
      // Si el elegido no carga (bloqueo, red), cambia solo al otro.
      const PROVEEDORES = {
        esri: { url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', maxZoom: 19, attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, USGS, TomTom' },
        osm: { url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }
      };
      let nombreMapa = (SITIO.mapa && PROVEEDORES[SITIO.mapa.proveedor]) ? SITIO.mapa.proveedor : 'esri';
      const addBase = (nombre) => {
        const p = PROVEEDORES[nombre];
        const layer = L.tileLayer(p.url, { maxZoom: p.maxZoom, attribution: p.attribution }).addTo(map);
        let errores = 0, cargados = 0;
        layer.on('tileload', () => { cargados++; });
        layer.on('tileerror', () => {
          errores++;
          if (errores >= 4 && cargados === 0) {
            map.removeLayer(layer);
            nombreMapa = nombre === 'esri' ? 'osm' : 'esri';
            addBase(nombreMapa);
          }
        });
        return layer;
      };
      addBase(nombreMapa);
      const pts = SEDES.map((s) => [s.coordenadas.latitud, s.coordenadas.longitud]);
      if (pts.length === 1) map.setView(pts[0], 16); else map.fitBounds(pts, { padding: [60, 60] });
      SEDES.forEach((s) => {
        const m = L.marker([s.coordenadas.latitud, s.coordenadas.longitud], {
          title: s.nombre, alt: s.nombre, keyboard: true,
          icon: L.divIcon({ className: 'pinwrap', html: '<span class="pin"></span>', iconSize: [44, 52], iconAnchor: [22, 50] })
        }).addTo(map);
        m.on('click', () => select(s.id, true));
        markers[s.id] = m;
      });
      // la rueda del mouse solo acerca el mapa después de hacer clic en él (así no bloquea el scroll de la página)
      map.on('click', () => map.scrollWheelZoom.enable());
      mapEl.addEventListener('mouseleave', () => map.scrollWheelZoom.disable());
    } else {
      $('#map-fail').hidden = false;
    }

    const directions = (s) => `https://www.google.com/maps/dir/?api=1&destination=${s.coordenadas.latitud},${s.coordenadas.longitud}`;
    const telHref = (t) => { const d = String(t).replace(/\D/g, ''); return `tel:+${d.length === 9 ? '51' + d : d}`; };

    function renderCard(s) {
      const st = statusInfo(s);
      card.innerHTML = `
        <div class="scard__photo">
          <img src="${esc(s.imagen)}" alt="Fachada del edificio de ${esc(s.nombre)}" width="839" height="902">
          <button class="scard__x" type="button" aria-label="Cerrar tarjeta">${ico('i-close')}</button>
        </div>
        <div class="scard__body">
          <div class="scard__head"><h3 class="scard__name">${esc(s.nombre)}</h3><span class="status" data-open="${st.open}" data-sede="${esc(s.id)}">${esc(st.text)}</span></div>
          <div class="scard__rows">
            <p class="scard__row">${ico('i-pin')}<span>${s.direccion}<small>${esc(s.distrito)}</small></span></p>
            <div class="scard__row">${ico('i-clock')}<span class="hours">${s.horarios.map((h) => `<span class="hrow"><span>${esc(h.etiqueta)}</span><b>${fmt(h.abre)} – ${fmt(h.cierra)}</b></span>`).join('')}${s.refrigerio ? `<span class="hrow hrow--soft"><span>Refrigerio</span><b>${fmt(s.refrigerio.desde)} – ${fmt(s.refrigerio.hasta)}</b></span>` : ''}</span></div>
            <p class="scard__row">${ico('i-phone')}<a href="${telHref(s.telefono)}">${esc(s.telefono)}</a></p>
          </div>
          <div class="scard__btns">
            <a class="btn btn--navy btn--sm" href="${esc(directions(s))}" target="_blank" rel="noopener noreferrer">${ico('i-pin')}<span>Cómo llegar</span></a>
            <a class="btn btn--outline btn--sm" href="#" data-wa data-wa-msg="Hola, quisiera saber cómo llegar a ${esc(s.nombre)}.">${WA_ICON}<span>WhatsApp</span></a>
          </div>
        </div>`;
      hydrateWa(card);
      $('.scard__x', card).addEventListener('click', () => { card.hidden = true; });
    }

    // el marcador queda en el centro de la zona libre (a un lado de la tarjeta o encima de ella)
    function targetCenter(ll, zoom) {
      let dx = 0, dy = 0;
      if (!card.hidden) {
        const cr = card.getBoundingClientRect();
        if (mqDesktop.matches) dx = (cr.width + 14) / 2; else dy = cr.height / 2;
      }
      const pt = map.project(ll, zoom);
      return map.unproject(L.point(pt.x - dx, pt.y + dy), zoom);
    }

    function select(id, animate) {
      const s = SEDES.find((x) => x.id === id);
      if (!s) return;
      current = id;
      $$('.sitem', list).forEach((b) => b.setAttribute('aria-current', String(b.dataset.id === id)));
      Object.entries(markers).forEach(([k, m]) => { const el = m.getElement(); if (el) el.classList.toggle('is-selected', k === id); });
      renderCard(s);
      card.hidden = false;
      if (map) {
        const ll = L.latLng(s.coordenadas.latitud, s.coordenadas.longitud);
        const zoom = 16;
        const target = targetCenter(ll, zoom);
        if (animate && !reduce()) map.flyTo(target, zoom, { duration: 0.9 });
        else map.setView(target, zoom, { animate: false });
      }
    }

    list.addEventListener('click', (e) => { const b = e.target.closest('.sitem'); if (b) select(b.dataset.id, true); });
    select(SEDES[0].id, false);
    if (map) {
      window.addEventListener('resize', () => {
        map.invalidateSize();
        if (current && !card.hidden) { const s = SEDES.find((x) => x.id === current); map.setView(targetCenter(L.latLng(s.coordenadas.latitud, s.coordenadas.longitud), map.getZoom()), map.getZoom(), { animate: false }); }
      });
      window.setTimeout(() => map.invalidateSize(), 400);
    }
    window.setInterval(() => {
      const el = $('.status[data-sede]', card);
      if (!el) return;
      const st = statusInfo(SEDES.find((x) => x.id === el.dataset.sede));
      el.dataset.open = String(st.open);
      el.textContent = st.text;
    }, 60000);
  }

  /* ==========================================================================
     CONTACTO: formulario que abre WhatsApp con el mensaje armado
     ========================================================================== */
  function initContacto() {
    const w = SITIO.whatsapp;
    $('#phone-link').href = `tel:+${w.numero}`;
    $('#phone-txt').textContent = w.mostrar;
    $('#mail-link').href = `mailto:${SITIO.correo}`;
    $('#mail-txt').textContent = SITIO.correo;
    $('#redes').innerHTML = `<div>${ico('i-users')}<span class="redes"><small>Redes</small>${(SITIO.redes || []).map((r) => `<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.nombre)} ${esc(r.usuario)}</a>`).join('')}</span></div>`;

    const area = $('#f-area');
    area.innerHTML = '<option value="">Elija un área</option>' + SERVICIOS.map((s) => `<option value="${esc(s.nombre)}">${esc(s.nombre)}</option>`).join('') + '<option value="Otro asunto">Otro asunto</option>';

    const form = $('#form-contacto');
    const fields = [
      { input: $('#f-nombre'), err: $('#f-nombre-err'), ok: (v) => v.trim().split(/\s+/).filter(Boolean).length >= 2 || v.trim().length >= 5 },
      { input: $('#f-tel'), err: $('#f-tel-err'), ok: (v) => v.replace(/\D/g, '').length >= 7 }
    ];
    const mark = (f, bad) => {
      f.input.closest('.field').toggleAttribute('data-invalid', bad);
      f.err.hidden = !bad;
      if (bad) { f.input.setAttribute('aria-invalid', 'true'); f.input.setAttribute('aria-describedby', f.err.id); } else f.input.removeAttribute('aria-invalid');
    };
    fields.forEach((f) => f.input.addEventListener('input', () => { if (f.ok(f.input.value)) mark(f, false); }));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = fields.filter((f) => !f.ok(f.input.value));
      fields.forEach((f) => mark(f, bad.includes(f)));
      if (bad.length) { bad[0].input.focus(); return; }
      const mail = $('#f-mail').value.trim();
      const caso = $('#f-caso').value.trim();
      const texto = `Hola, soy ${fields[0].input.value.trim()}. Mi teléfono es ${fields[1].input.value.trim()}.`
        + (mail ? ` Mi correo: ${mail}.` : '')
        + (area.value ? ` Quisiera consultar sobre: ${area.value}.` : '')
        + (caso ? `\n\n${caso}` : '');
      const a = document.createElement('a'); // un enlace evita que el navegador bloquee la ventana nueva
      a.href = waUrl(texto);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
    });
  }

  /* ==========================================================================
     APARICIONES, CONTADORES, BOTÓN FLOTANTE
     ========================================================================== */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  const observeReveals = () => $$('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el));

  function initCounters() {
    const ease = (t) => 1 - Math.pow(1 - t, 4);
    $$('[data-count]').forEach((el) => {
      const target = Number(el.dataset.count);
      const prefix = el.dataset.prefix || '';
      const set = (v) => { el.textContent = prefix + v; };
      if (reduce()) { set(target); return; }
      set(0);
      const co = new IntersectionObserver((es) => {
        if (!es[0].isIntersecting) return;
        co.disconnect();
        const t0 = performance.now() + 700;
        const tick = (now) => {
          const t = clamp((now - t0) / 1400, 0, 1);
          set(Math.round(target * ease(t)));
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, { threshold: 0.4 });
      co.observe(el);
    });
  }

  const fab = $('#fab');
  let ticking = false;
  function frame() {
    ticking = false;
    const y = window.scrollY;
    nav.toggleAttribute('data-scrolled', y > 8);
    fab.classList.toggle('is-visible', y > window.innerHeight * 0.6);
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });

  /* ---------- arranque ---------- */
  initHero();
  initServicios();
  initTeam();
  initReviews();
  initSedes();
  initContacto();
  initScrollSpy();
  hydrateWa();
  observeReveals();
  initCounters();
  $('#year').textContent = new Date().getFullYear();
  frame();
})();
