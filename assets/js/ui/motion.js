// -----------------------------------------------------------------------
// MOTION (GSAP): ENTRANCES, DATA UPDATES, KPI COUNTERS & DRAWER
// Everything here is optional: without GSAP, or with reduced motion, the UI updates instantly.
// -----------------------------------------------------------------------
const Motion = (() => {
  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const enabled = () => typeof window.gsap !== 'undefined' && !reducedQuery.matches;
  const TRANSFORMS = 'transform,translate,rotate,scale';

  // Only containers are faded, never individual rows, so the cost does not grow with table size
  const DATA_REGIONS = [
    'screenerTableBody', 'indicesTableBody', 'valuationBody', 'sectorStocksBody', 'sectorSummaryBody',
    'dealsTableBody', 'foBuildupBody', 'foChainBody', 'cashSessionBody', 'fiiDiiFoBody', 'fiiStatsBody',
    'fiiDiiCashCards', 'foCards', 'sectorHeatmap', 'quickWatchlist', 'stockFlags'
  ];
  const FADE_GAP_MS = 300;

  const counters = new Map();
  const queuedCounts = new Map();
  let revealObserver = null;
  let ready = false;

  const isLoading = () => !document.getElementById('pageLoader').classList.contains('hidden');

  function reveal(elements) {
    elements.forEach(el => {
      el.classList.remove('motion-pending');
      revealObserver?.unobserve(el);
    });
    gsap.to(elements, {
      opacity: 1,
      y: 0,
      duration: 0.45,
      ease: 'power2.out',
      stagger: { amount: Math.min(0.24, elements.length * 0.06) },
      clearProps: `opacity,${TRANSFORMS}`
    });
  }

  function revealNow(root) {
    const pending = root.querySelectorAll('.motion-pending');
    if (!pending.length) return;
    pending.forEach(el => {
      el.classList.remove('motion-pending');
      revealObserver?.unobserve(el);
    });
    gsap.set(pending, { clearProps: `opacity,${TRANSFORMS}` });
  }

  function initReveals() {
    if (!enabled() || typeof IntersectionObserver === 'undefined') return;
    const targets = Array.from(document.querySelectorAll('#mainWorkspace section .editorial-container > *'))
      .filter(el => el.getClientRects().length);
    revealObserver = new IntersectionObserver(entries => {
      const visible = entries.filter(e => e.isIntersecting).map(e => e.target);
      if (visible.length) reveal(visible);
    });
    gsap.set(targets, { opacity: 0, y: 12 });
    targets.forEach(el => {
      el.classList.add('motion-pending');
      revealObserver.observe(el);
    });
  }

  function watchDataRegions() {
    DATA_REGIONS.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      let lastText = el.textContent;
      let lastFade = 0;
      new MutationObserver(() => {
        // Re-renders with identical content (selection, background reloads) stay still
        const text = el.textContent;
        if (text === lastText) return;
        lastText = text;
        const now = performance.now();
        if (!enabled() || isLoading() || el.closest('.motion-pending') || now - lastFade < FADE_GAP_MS) return;
        lastFade = now;
        gsap.fromTo(el, { opacity: 0.35 }, { opacity: 1, duration: 0.25, ease: 'power1.out', overwrite: 'auto', clearProps: 'opacity' });
      }).observe(el, { childList: true });
    });
  }

  // Always ends on format(value), so the figure shown is exactly what the caller computed
  function countUp(key, el, value, format) {
    const counter = counters.get(key) || { shown: 0, tween: null };
    counters.set(key, counter);
    counter.tween?.kill();
    counter.tween = null;

    if (!Number.isFinite(value)) {
      queuedCounts.delete(key);
      counter.shown = 0;
      el.textContent = '—';
      return;
    }
    el.textContent = format(value);
    if (!enabled()) {
      counter.shown = value;
      return;
    }
    if (isLoading()) {
      queuedCounts.set(key, [el, value, format]);
      return;
    }
    if (counter.shown === value) return;

    const proxy = { n: counter.shown };
    el.textContent = format(proxy.n);
    counter.tween = gsap.to(proxy, {
      n: value,
      duration: 0.7,
      ease: 'power2.out',
      onUpdate: () => {
        counter.shown = proxy.n;
        el.textContent = format(proxy.n);
      },
      onComplete: () => {
        counter.shown = value;
        el.textContent = format(value);
      }
    });
  }

  function pageReady() {
    if (!ready) {
      // Nothing to set up if the page sections failed to load
      if (!document.getElementById('mainWorkspace')?.querySelector('section')) return;
      ready = true;
      initReveals();
      watchDataRegions();
      bindSidebarResize();
      // Added late so restoring a collapsed sidebar does not animate on load
      requestAnimationFrame(() => document.body.classList.add('motion-ready'));
    }
    queuedCounts.forEach(([el, value, format], key) => {
      // A replaced element (innerHTML) has already been re-queued or is gone
      if (el.isConnected) countUp(key, el, value, format);
    });
    queuedCounts.clear();
  }

  // Canvas charts need a redraw once the sidebar has finished changing width
  function bindSidebarResize() {
    document.getElementById('sidebarRail').addEventListener('transitionend', e => {
      if (e.target === e.currentTarget && e.propertyName === 'width') window.dispatchEvent(new Event('resize'));
    });
  }

  function openDrawer(drawer) {
    if (!enabled()) return;
    gsap.fromTo(drawer, { xPercent: 100 }, { xPercent: 0, duration: 0.35, ease: 'power3.out', overwrite: true, clearProps: TRANSFORMS });
  }

  function closeDrawer(drawer) {
    if (!enabled()) return drawer.close();
    if (drawer.classList.contains('is-closing')) return;
    drawer.classList.add('is-closing');
    gsap.to(drawer, { xPercent: 100, duration: 0.25, ease: 'power2.in', overwrite: true, onComplete: () => drawer.close() });
  }

  function resetDrawer(drawer) {
    drawer.classList.remove('is-closing');
    if (typeof window.gsap === 'undefined') return;
    gsap.killTweensOf(drawer);
    gsap.set(drawer, { clearProps: TRANSFORMS });
  }

  reducedQuery.addEventListener('change', () => {
    if (reducedQuery.matches && typeof window.gsap !== 'undefined') revealNow(document);
  });

  return { enabled, pageReady, countUp, revealNow, openDrawer, closeDrawer, resetDrawer };
})();
