(function () {
  const path = () => window.location.pathname;
  const send = (name, props) => {
    try {
      const payload = { name, props, path: path() };
      fetch('/api/eventlog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {});
      console.info('[eventlog]', name, payload);
    } catch (err) {
      console.error('[eventlog] failed', err);
    }
  };

  const trackPageView = () => send('page_view');

  const patchHistory = () => {
    const wrap = (type) => {
      const orig = history[type];
      if (!orig) return;
      history[type] = function (...args) {
        const res = orig.apply(this, args);
        setTimeout(trackPageView, 0);
        return res;
      };
    };
    wrap('pushState');
    wrap('replaceState');
    window.addEventListener('popstate', () => setTimeout(trackPageView, 0));
  };

  const handleClick = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const navEl = target.closest('[data-qa^="nav-"]');
    if (navEl) {
      const id = navEl.getAttribute('data-qa');
      send('nav_click', { id });
      return;
    }

    const ctaEl = target.closest('[data-qa^="cta-"], [data-qa$="-cta"], [data-event="cta"]');
    if (ctaEl) {
      const id = ctaEl.getAttribute('data-qa') || ctaEl.getAttribute('data-event-id') || 'cta';
      send('cta_click', { id });
      return;
    }

    const cancelEl = target.closest('[data-qa="cancel"]');
    if (cancelEl) {
      const id = cancelEl.getAttribute('data-qa');
      send('cta_click', { id });
    }
  };

  window.addEventListener('load', () => {
    patchHistory();
    trackPageView();
    document.addEventListener('click', handleClick, { capture: true });
  });
})();
