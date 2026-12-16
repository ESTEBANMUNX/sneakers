(() => {
  'use strict';
  const CFG = Object.assign({ whatsapp: '', instagram: '', sizes: [], perPage: 12 }, window.ANYWAYS_CONFIG || {});
  const BRANDS = window.ANYWAYS_BRANDS || [];
  const PRODUCTS = window.ANYWAYS_PRODUCTS || [];
  const BRAND = Object.fromEntries(BRANDS.map(b => [b.slug, b]));
  const NEWEST = PRODUCTS.reduce((m, p) => (p.date > m ? p.date : m), '');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const isNew = p => !!NEWEST && p.date === NEWEST;
  const brandName = p => (BRAND[p.brand] ? BRAND[p.brand].name : p.brand);
  const title = p => (p.name ? p.name : `REF. ${p.ref}`);
  const fullName = p => (BRAND[p.brand] && BRAND[p.brand].noPrefix ? title(p) : `${brandName(p)} ${title(p)}`);
  const priceText = p => (p.price ? '$ ' + Number(p.price).toLocaleString('es-CO') : 'Consultar');
  const pageUrl = () => location.href.split('#')[0].split('?')[0];

  function waLink(text) {
    const num = String(CFG.whatsapp || '').replace(/\D/g, '');
    return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
  }

  /* ---------- Shared links ---------- */
  $$('[data-wa]').forEach(a => { a.href = waLink('¡Hola Anyways Shoes! Vi el catálogo y quiero preguntar por un par.'); });
  if (CFG.whatsappLabel) $$('[data-wa-label]').forEach(a => { a.textContent = CFG.whatsappLabel; a.style.whiteSpace = 'nowrap'; });
  if (CFG.address) {
    $$('[data-address]').forEach(a => { a.textContent = CFG.address; a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(CFG.address); });
    $$('[data-address-item]').forEach(li => { li.hidden = false; });
  }
  if (CFG.instagram) { $$('[data-ig]').forEach(a => { a.href = CFG.instagram; }); $$('[data-ig-item]').forEach(li => { li.hidden = false; }); }
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- Mobile menu ---------- */
  const menuBtn = $('.menu-btn');
  const mobileNav = $('#mobile-nav');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    mobileNav.hidden = !open;
  }
  menuBtn.addEventListener('click', () => setMenu(mobileNav.hidden));
  mobileNav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

  /* ---------- Card ---------- */
  function card(p, i = 0) {
    const tag = isNew(p) ? '<span class="card-tag">Nuevo</span>' : (p.video ? '<span class="card-tag orange">Video</span>' : '');
    const play = p.video ? '<span class="play" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M5 3.5v9l7-4.5-7-4.5Z" fill="currentColor"/></svg></span>' : '';
    const media = p.video && finePointer.matches
      ? `<video muted loop playsinline preload="none" poster="${p.img}" data-hover-video><source src="${p.video}" type="video/mp4"></video>`
      : `<img src="${p.img}" alt="${esc(fullName(p))}" loading="lazy" decoding="async" width="720" height="${Math.round(720 * p.h / p.w)}">`;
    return `<article class="card is-entering" style="--i:${i}">
      <div class="card-frame" data-open="${p.id}" aria-hidden="true">${tag}<div class="card-photo">${media}</div>${play}</div>
      <h3 class="card-name"><span class="card-brand">${esc(brandName(p))} · REF. ${p.ref}</span>${esc(title(p))}</h3>
      <button class="btn btn-dark" type="button" data-open="${p.id}" aria-label="Ver ${esc(fullName(p))}"><span class="lbl">Ver el par -</span> <span class="price-tag">${esc(priceText(p))}</span></button>
    </article>`;
  }

  function mount(el, html) {
    el.innerHTML = html;
    $$('.is-entering', el).forEach(c => c.addEventListener('animationend', () => c.classList.remove('is-entering'), { once: true }));
  }

  /* ---------- New drops ---------- */
  const drops = PRODUCTS.filter(p => isNew(p) && !p.video).slice(0, 4);
  mount($('[data-drops]'), drops.map(card).join(''));

  /* ---------- Videos section ---------- */
  const videoPicks = ['louis-vuitton', 'adidas', 'converse'].map(b => PRODUCTS.find(p => p.brand === b && p.video)).filter(Boolean);
  mount($('[data-videos]'), videoPicks.map(card).join(''));

  /* ---------- Brands rail ---------- */
  const rail = $('[data-brand-rail]');
  rail.innerHTML = BRANDS.map(b => `
    <button class="brand-card" type="button" data-brand="${b.slug}" aria-label="Ver ${esc(b.name)}, ${b.count} referencias">
      <img src="${b.cover}" alt="" loading="lazy" decoding="async">
      <span class="brand-label">
        <span><span class="brand-name">${esc(b.name)}</span><span class="brand-count">${b.count} ${b.count === 1 ? 'referencia' : 'referencias'}</span></span>
        <span class="brand-go" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 20 20"><path d="M6 14 14 6M7 6h7v7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
      </span>
    </button>`).join('');
  const arrows = $$('[data-scroll]');
  function updateArrows() {
    const max = rail.scrollWidth - rail.clientWidth - 2;
    arrows[0].disabled = rail.scrollLeft <= 2;
    arrows[1].disabled = rail.scrollLeft >= max;
  }
  arrows.forEach(btn => btn.addEventListener('click', () => {
    const step = rail.firstElementChild ? rail.firstElementChild.getBoundingClientRect().width : rail.clientWidth;
    rail.scrollBy({ left: step * Number(btn.dataset.scroll), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  }));
  rail.addEventListener('scroll', updateArrows, { passive: true });
  addEventListener('resize', updateArrows);
  updateArrows();

  /* ---------- Footer brands ---------- */
  $('[data-footer-brands]').innerHTML = BRANDS.slice(0, 6).map(b => `<li><a href="?marca=${b.slug}#catalogo" data-brand-link="${b.slug}">${esc(b.name)}</a></li>`).join('');

  /* ---------- Catalog ---------- */
  const grid = $('[data-grid]');
  const pager = $('[data-pager]');
  const countEl = $('[data-catalog-count]');
  const titleEl = $('[data-catalog-title]');
  const searchEl = $('[data-search]');
  const onlyNewEl = $('[data-only-new]');
  const onlyVideoEl = $('[data-only-video]');
  const emptyEl = $('[data-empty]');
  const tagsEl = $('[data-brand-tags]');
  const params = new URLSearchParams(location.search);
  const state = { brand: BRAND[params.get('marca')] ? params.get('marca') : 'all', q: '', onlyNew: false, onlyVideo: false, page: 1 };

  tagsEl.innerHTML = [`<button type="button" class="tag" data-tag="all">Todas <span class="n">${PRODUCTS.length}</span></button>`]
    .concat(BRANDS.map(b => `<button type="button" class="tag" data-tag="${b.slug}">${esc(b.name)} <span class="n">${b.count}</span></button>`)).join('');

  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function filtered() {
    const q = norm(state.q.trim());
    return PRODUCTS.filter(p =>
      (state.brand === 'all' || p.brand === state.brand) &&
      (!state.onlyNew || isNew(p)) &&
      (!state.onlyVideo || !!p.video) &&
      (!q || norm(`${fullName(p)} ${p.ref} ref ${p.ref}`).includes(q)));
  }

  let swapTimer = 0;
  function render({ animate = true, scroll = false } = {}) {
    const list = filtered();
    const pages = Math.max(1, Math.ceil(list.length / CFG.perPage));
    state.page = Math.min(state.page, pages);
    const slice = list.slice((state.page - 1) * CFG.perPage, state.page * CFG.perPage);

    $$('[data-tag]', tagsEl).forEach(t => t.setAttribute('aria-pressed', String(t.dataset.tag === state.brand)));
    titleEl.textContent = state.brand === 'all' ? 'ENCUENTRA TU PAR' : BRAND[state.brand].name.toUpperCase();
    countEl.textContent = list.length === 1 ? '1 referencia' : `${list.length} referencias`;
    emptyEl.hidden = list.length > 0;

    const url = new URL(location.href);
    if (state.brand === 'all') url.searchParams.delete('marca'); else url.searchParams.set('marca', state.brand);
    history.replaceState(null, '', url);

    const paint = () => {
      grid.classList.remove('is-leaving');
      mount(grid, slice.map((p, i) => card(p, i)).join(''));
      renderPager(pages);
    };
    clearTimeout(swapTimer);
    if (animate && grid.children.length && !reduceMotion.matches) {
      grid.classList.add('is-leaving');
      swapTimer = setTimeout(paint, 140);
    } else paint();
    if (scroll) $('#catalogo').scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  }

  function renderPager(pages) {
    if (pages <= 1) { pager.innerHTML = ''; return; }
    const cur = state.page, nums = new Set([1, pages, cur - 1, cur, cur + 1]);
    let html = `<button type="button" data-page="${cur - 1}" ${cur === 1 ? 'disabled' : ''} aria-label="Página anterior">Anterior</button>`;
    let last = 0;
    for (let n = 1; n <= pages; n++) {
      if (!nums.has(n)) continue;
      if (n - last > 1) html += '<span class="gap" aria-hidden="true">…</span>';
      html += `<button type="button" data-page="${n}" ${n === cur ? 'aria-current="page"' : ''} aria-label="Página ${n}">${n}</button>`;
      last = n;
    }
    html += `<button type="button" data-page="${cur + 1}" ${cur === pages ? 'disabled' : ''} aria-label="Página siguiente">Siguiente</button>`;
    pager.innerHTML = html;
  }

  function setBrand(slug, scroll = true) {
    state.brand = slug; state.page = 1; render({ scroll });
  }

  tagsEl.addEventListener('click', e => { const t = e.target.closest('[data-tag]'); if (t) setBrand(t.dataset.tag, false); });
  pager.addEventListener('click', e => { const b = e.target.closest('[data-page]'); if (b && !b.disabled) { state.page = Number(b.dataset.page); render({ scroll: true }); } });
  let qTimer = 0;
  searchEl.addEventListener('input', () => { clearTimeout(qTimer); qTimer = setTimeout(() => { state.q = searchEl.value; state.page = 1; render(); }, 160); });
  onlyNewEl.addEventListener('change', () => { state.onlyNew = onlyNewEl.checked; state.page = 1; render(); });
  onlyVideoEl.addEventListener('change', () => { state.onlyVideo = onlyVideoEl.checked; state.page = 1; render(); });
  $('[data-reset]').addEventListener('click', () => {
    Object.assign(state, { brand: 'all', q: '', onlyNew: false, onlyVideo: false, page: 1 });
    searchEl.value = ''; onlyNewEl.checked = false; onlyVideoEl.checked = false; render();
  });
  $('[data-filter-new]').addEventListener('click', e => { e.preventDefault(); onlyNewEl.checked = true; state.onlyNew = true; state.brand = 'all'; state.page = 1; render({ scroll: true }); });
  $('[data-filter-video]').addEventListener('click', e => { e.preventDefault(); onlyVideoEl.checked = true; state.onlyVideo = true; state.brand = 'all'; state.page = 1; render({ scroll: true }); });
  rail.addEventListener('click', e => { const b = e.target.closest('[data-brand]'); if (b) setBrand(b.dataset.brand); });
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-brand-link]');
    if (a) { e.preventDefault(); setBrand(a.dataset.brandLink); }
  });
  $$('[data-open-search]').forEach(b => b.addEventListener('click', () => {
    $('#catalogo').scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    setTimeout(() => searchEl.focus({ preventScroll: true }), reduceMotion.matches ? 0 : 450);
  }));

  render({ animate: false });

  /* ---------- Hover preview for video cards ---------- */
  document.addEventListener('pointerover', e => {
    const v = e.target.closest('.card-frame') && $('[data-hover-video]', e.target.closest('.card-frame'));
    if (v && v.paused) { v.preload = 'auto'; v.play().catch(() => {}); }
  });
  document.addEventListener('pointerout', e => {
    const f = e.target.closest('.card-frame');
    if (f && !f.contains(e.relatedTarget)) { const v = $('[data-hover-video]', f); if (v) { v.pause(); v.currentTime = 0; } }
  });

  /* ---------- Hero thumbnails ---------- */
  const heroImg = $('.hero-img');
  const heroName = $('.hero-name');
  $$('.hero-thumb').forEach(btn => btn.addEventListener('click', () => {
    const prev = { src: heroImg.getAttribute('src').replace(/-xl\.webp$/, ''), name: heroName.textContent, alt: heroImg.alt };
    const next = { src: btn.dataset.hero, name: btn.dataset.name, alt: btn.dataset.alt };
    const apply = () => {
      heroImg.src = next.src + '-xl.webp'; heroImg.alt = next.alt; heroName.textContent = next.name;
      btn.dataset.hero = prev.src; btn.dataset.name = prev.name; btn.dataset.alt = prev.alt;
      btn.setAttribute('aria-label', 'Ver ' + prev.name.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()));
      $('img', btn).src = prev.src + '.webp';
      heroImg.classList.remove('swap');
    };
    if (reduceMotion.matches) return apply();
    heroImg.classList.add('swap');
    const pre = new Image(); pre.src = next.src + '-xl.webp';
    setTimeout(() => (pre.complete ? apply() : pre.addEventListener('load', apply, { once: true })), 220);
  }));

  /* ---------- Product dialog ---------- */
  const dlg = $('[data-product]');
  const sizesEl = $('[data-sizes]');
  let current = null, size = '';

  function orderText() {
    return `¡Hola Anyways Shoes! Me interesa este par: ${fullName(current)} (REF. ${current.ref})` + (size ? `, talla ${size}` : '') + `. ¿Está disponible? ${pageUrl()}?p=${current.id}`;
  }
  function openProduct(id) {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) return;
    current = p; size = '';
    $('[data-p-media]').innerHTML = p.video
      ? `<video controls autoplay muted playsinline poster="${p.img}"><source src="${p.video}" type="video/mp4"></video>`
      : `<img src="${p.xl}" alt="${esc(fullName(p))}" width="1400" height="${Math.round(1400 * p.h / p.w)}">`;
    $('[data-p-name]').textContent = fullName(p).toUpperCase();
    $('[data-p-ref]').textContent = `${brandName(p)} · REF. ${p.ref}`;
    $('[data-p-price]').textContent = p.price ? priceText(p) : 'Precio por WhatsApp';
    $('[data-p-new]').hidden = !isNew(p);
    $('[data-p-about]').textContent = p.about || `${fullName(p)}. Escoge tu talla, toca el botón y te llega todo listo por WhatsApp.`;
    sizesEl.innerHTML = CFG.sizes.map(s => `<button type="button" aria-pressed="false" data-size="${s}">${s}</button>`).join('');
    $('[data-p-order]').href = waLink(orderText());
    const brandBtn = $('[data-p-brand]');
    brandBtn.textContent = `Más de ${brandName(p)}`;
    brandBtn.dataset.brandSlug = p.brand;
    const same = PRODUCTS.filter(x => x.brand === p.brand && x.id !== p.id);
    const start = Math.max(0, same.findIndex(x => x.ref > p.ref));
    const more = same.slice(start, start + 4).concat(same.slice(0, Math.max(0, 4 - (same.length - start)))).slice(0, 4);
    mount($('[data-p-more]'), more.map(card).join(''));
    $('.product-more').hidden = more.length === 0;
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    const url = new URL(location.href); url.searchParams.set('p', p.id); history.replaceState(null, '', url);
  }
  function closeProduct() {
    if (!dlg.open || dlg.classList.contains('closing')) return;
    const v = $('video', dlg); if (v) v.pause();
    const done = () => { dlg.classList.remove('closing'); dlg.close(); };
    if (reduceMotion.matches) done();
    else { dlg.classList.add('closing'); setTimeout(done, 160); }
  }
  dlg.addEventListener('close', () => {
    $('[data-p-media]').innerHTML = '';
    const url = new URL(location.href); url.searchParams.delete('p'); history.replaceState(null, '', url);
  });
  dlg.addEventListener('cancel', e => { e.preventDefault(); closeProduct(); });
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) closeProduct(); });
  sizesEl.addEventListener('click', e => {
    const b = e.target.closest('[data-size]'); if (!b) return;
    size = b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.size;
    $$('[data-size]', sizesEl).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.size === size)));
    $('[data-p-order]').href = waLink(orderText());
  });
  $('[data-p-brand]').addEventListener('click', e => {
    const slug = e.currentTarget.dataset.brandSlug;
    closeProduct();
    setTimeout(() => setBrand(slug), reduceMotion.matches ? 0 : 170);
  });
  document.addEventListener('click', e => { const o = e.target.closest('[data-open]'); if (o) openProduct(o.dataset.open); });
  if (params.get('p')) openProduct(params.get('p'));

  /* ---------- Club form ---------- */
  const club = $('[data-club]');
  const clubErr = $('[data-club-error]');
  club.addEventListener('submit', e => {
    e.preventDefault();
    const name = club.name.value.trim();
    clubErr.hidden = !!name;
    club.name.setAttribute('aria-invalid', String(!name));
    if (!name) { club.name.focus(); return; }
    window.open(waLink(`¡Hola Anyways Shoes! Soy ${name} y quiero entrar al Club Anyways para enterarme de cada drop.`), '_blank', 'noopener');
  });
  club.name.setAttribute('aria-describedby', 'club-error');
  clubErr.id = 'club-error';
})();
