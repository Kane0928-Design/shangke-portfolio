(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const home = document.body.classList.contains('motion-home');
  const originKey = 'shangke.case-origin';
  const returnKey = 'shangke.case-return';
  const plateKey = 'shangke.plate-entry';
  let leaving = false;
  let projectOrigin = history.state?.portfolioFromHome;

  // Keep the original reading context even after paging through the book.
  for (const link of document.querySelectorAll('a[href^="book.html"]')) {
    const source = home
      ? link.closest('#about-dialog')
        ? 'about'
        : 'contact'
      : new URLSearchParams(location.search).get('id');
    if (!source) continue;
    const url = new URL(link.href);
    url.searchParams.set('from', source);
    link.href = url.href;
  }

  function read(key) {
    try {
      return JSON.parse(sessionStorage.getItem(key));
    } catch {
      return null;
    }
  }
  function store(key, value) {
    try {
      if (value) sessionStorage.setItem(key, JSON.stringify(value));
      else sessionStorage.removeItem(key);
    } catch {
      /* Direct local files can have storage disabled. */
    }
  }
  function clearTransition() {
    leaving = false;
    document.querySelectorAll('.transition-film').forEach((node) => node.remove());
  }
  function fadeTo(event, link, url, returning = false) {
    if (reduced.matches || !document.body.animate) return;
    event.preventDefault();
    if (leaving) return;
    leaving = true;
    const veil = document.createElement('div');
    veil.className = returning ? 'transition-film return-film' : 'transition-film';
    veil.setAttribute('aria-hidden', 'true');
    (link.closest('dialog[open]') || document.body).append(veil);
    const navigate = () => location.assign(url.href);
    veil
      .animate([{ opacity: 0 }, { opacity: 1 }], { duration: 155, fill: 'forwards' })
      .finished.then(navigate, navigate);
  }
  function recordOrigin(id, link) {
    let kind = 'other';
    if (link.closest('#reel-player')) kind = 'reel';
    else if (link.closest('.exh-preview')) kind = 'cards';
    else if (link.closest('#exh-directory')) kind = 'directory';
    const origin = {
      id,
      kind,
      y: scrollY,
      width: innerWidth,
      height: innerHeight,
      reduced: reduced.matches,
    };
    try {
      history.replaceState({ ...history.state, portfolioCaseOrigin: origin }, '');
    } catch {}
    store(originKey, origin);
  }

  // The destination is assembled from the project's local edition. Carry the visible sheet
  // across the load without depending on the new document's first paint.
  function showIncomingPlate() {
    const target = document.querySelector('[data-transit-cover]');
    if (!target) return;
    const entry = read(plateKey);
    store(plateKey, null);
    if (
      !entry ||
      reduced.matches ||
      !target.animate ||
      target.src !== entry.src ||
      location.hash ||
      Date.now() - entry.at > 10000 ||
      Math.abs(innerWidth - entry.screen) > 10
    )
      return;
    const panel = target.closest('.case-panel');
    panel?.classList.add('continuing-plate');
    const rect = target.getBoundingClientRect();
    const fittedWidth = Math.min(rect.width, rect.height * entry.ratio);
    const fittedHeight = fittedWidth / entry.ratio;
    if (fittedWidth < 1 || fittedHeight < 1) return;
    const left = rect.left + (rect.width - fittedWidth) / 2;
    const top = rect.top + (rect.height - fittedHeight) / 2;
    const dx = entry.left - left,
      dy = entry.top - top;
    const clone = target.cloneNode(false);
    clone.removeAttribute('id');
    clone.removeAttribute('data-transit-cover');
    clone.removeAttribute('width');
    clone.removeAttribute('height');
    clone.alt = '';
    clone.setAttribute('aria-hidden', 'true');
    clone.className = 'arriving-plate';
    Object.assign(clone.style, {
      left: left + 'px',
      top: top + 'px',
      width: fittedWidth + 'px',
      height: fittedHeight + 'px',
    });
    document.body.append(clone);
    target.style.visibility = 'hidden';
    const animation = clone.animate(
      [
        {
          transform:
            'translate(' + dx + 'px,' + dy + 'px) scale(' + entry.width / fittedWidth + ')',
        },
        { transform: 'none' },
      ],
      { duration: 420, easing: 'cubic-bezier(.18,.8,.2,1)' },
    );
    const finish = () => {
      target.style.visibility = '';
      clone.remove();
    };
    animation.finished.then(finish, finish);
  }
  if (!home) {
    document.addEventListener('portfolio:case-ready', showIncomingPlate, { once: true });
    showIncomingPlate();
  }

  document.addEventListener('click', (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return;
    // Same-document chapter jumps never fire pageshow to remove the transition.
    if (url.pathname === location.pathname && url.search === location.search) return;
    if (leaving) {
      event.preventDefault();
      return;
    }
    if (link.hasAttribute('data-return-to-works')) {
      const currentId = new URL(location.href).searchParams.get('id');
      const origin = projectOrigin || read(originKey);
      store(returnKey, origin?.id === currentId ? origin : null);
      fadeTo(event, link, url, true);
      return;
    }
    const id = url.searchParams.get('id');
    if (!url.pathname.endsWith('/project.html') || !id) {
      if (home && history.state?.portfolioCaseOrigin) {
        try {
          history.replaceState({ ...history.state, portfolioCaseOrigin: null }, '');
        } catch {}
      }
      return;
    }
    if (home) recordOrigin(id, link);
    if (reduced.matches) return;
    const origin = link.dataset.origin ? document.querySelector(link.dataset.origin) : null;
    const picture =
      origin ||
      link.querySelector('img') ||
      link.closest('#reel-player')?.querySelector('.reel-image[aria-hidden="false"]');
    if (link.matches('.exh-visit') && picture?.naturalWidth && url.searchParams.has('plate')) {
      const rect = picture.getBoundingClientRect();
      store(plateKey, {
        src: picture.src,
        left: rect.x,
        top: rect.y,
        width: rect.width,
        ratio: picture.naturalWidth / picture.naturalHeight,
        screen: innerWidth,
        at: Date.now(),
      });
      return;
    }
    fadeTo(event, link, url);
  });

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) clearTransition();
    if (!home) {
      const origin = read(originKey);
      if (origin && new URLSearchParams(location.search).get('id') === origin.id) {
        projectOrigin = origin;
        try {
          history.replaceState({ ...history.state, portfolioFromHome: origin }, '');
        } catch {}
      }
      store(originKey, null);
      return;
    }
    const back =
      event.persisted || performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
    const id = new URL(location.href).searchParams.get('work');
    const origin = back ? history.state?.portfolioCaseOrigin : id && read(returnKey);
    if (back ? !origin : !id) return;
    store(returnKey, null);
    // Allow the native hash jump and the sticky scene to initialize before restoring the card.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const wanted = origin && back ? origin.id : id;
        const card = [...document.querySelectorAll('.exh-card')].find(
          (el) => el.dataset.project === wanted,
        );
        if (!card) return;
        document.querySelectorAll('dialog[open]').forEach((dialog) => dialog.close());
        const sameViewport =
          origin?.id === wanted &&
          origin.reduced === reduced.matches &&
          Math.abs(innerWidth - origin.width) < 8 &&
          Math.abs(innerHeight - origin.height) < 80;
        if (back && origin.kind === 'reel') {
          const button = document.querySelector(reduced.matches ? '.reel-start' : '.reel-button');
          if (sameViewport) scrollTo({ top: origin.y, behavior: 'instant' });
          else if (reduced.matches)
            button?.scrollIntoView({ block: 'center', behavior: 'instant' });
          else document.getElementById('reel-stop')?.scrollIntoView({ behavior: 'instant' });
          button?.focus({ preventScroll: true });
          return;
        }
        if (origin?.id === wanted && origin.kind === 'directory') {
          const row = [...document.querySelectorAll('.exh-index-link')].find(
            (el) => new URL(el.href).searchParams.get('id') === wanted,
          );
          if (sameViewport) scrollTo({ top: origin.y, behavior: 'instant' });
          const bounds = row?.getBoundingClientRect();
          if (bounds && (!sameViewport || bounds.top < 0 || bounds.bottom > innerHeight))
            row.scrollIntoView({ block: 'center', behavior: 'instant' });
          row?.focus({ preventScroll: true });
          return;
        }
        if (sameViewport && origin.kind === 'cards') {
          scrollTo({ top: origin.y, behavior: 'instant' });
          let attempts = 0;
          function focusVisibleRow() {
            if (!card.inert && getComputedStyle(card).visibility !== 'hidden') {
              card.focus({ preventScroll: true });
            } else if (++attempts < 16) {
              requestAnimationFrame(focusVisibleRow);
            }
          }
          requestAnimationFrame(focusVisibleRow);
        } else {
          document.dispatchEvent(
            new CustomEvent('portfolio:locate-card', { detail: { id: wanted, focus: !!origin } }),
          );
        }
      }),
    );
  });
})();
