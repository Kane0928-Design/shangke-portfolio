(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = 'cubic-bezier(.16,.78,.22,1)';
  const element = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  function imageFor(figure) {
    const image = element('img');
    image.src = figure.src;
    image.alt = figure.alt || figure.caption;
    image.decoding = 'async';
    image.draggable = false;
    return image;
  }
  function dialogRoot(cls, label) {
    const dialog = element('dialog', cls);
    dialog.setAttribute('aria-label', label);
    document.body.append(dialog);
    return dialog;
  }
  function motion(node, frames, options) {
    if (reduced.matches || !node.animate) return null;
    return node.animate(frames, { duration: 540, easing: ease, ...options });
  }
  window.mountDetailMotion = ({
    edition,
    featured,
    show,
    signature,
    destinations,
    groupPlates,
    next,
    get,
    anchorTo,
  }) => {
    mountStrip(show, get);
    buildContents(destinations, groupPlates, featured, edition, signature, get, anchorTo);
    buildProjectSwitch(next, get);
    addSpreadMotion();
    document.documentElement.classList.add('detail-ready');
  };

  function mountStrip(show, get) {
    const strip = get('case-strip');
    const prev = get('strip-prev'),
      next = get('strip-next'),
      count = get('strip-count');
    const panels = [];
    let active = 0,
      pending = null,
      frame = 0,
      drag = null,
      suppressClick = 0;
    const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
    show.forEach((art, index) => {
      const panel = element('figure', 'case-panel');
      panel.style.setProperty('--ratio', art.width / art.height);
      const button = element('button', 'panel-zoom');
      button.type = 'button';
      button.setAttribute('aria-label', '放大' + art.caption);
      const image = imageFor(art);
      image.width = art.width;
      image.height = art.height;
      image.loading = index < 3 ? 'eager' : 'lazy';
      if (index === 0) {
        image.id = 'lead-img';
        image.fetchPriority = 'high';
        image.setAttribute('data-transit-cover', '');
      }
      button.append(image);
      button.addEventListener('click', (event) => {
        if (event.detail && performance.now() < suppressClick) return;
        window.openPlateViewer(show, index, button);
      });
      // The short label belongs with the strip. The viewer carries the full caption.
      panel.append(button, element('figcaption', '', art.caption.split('｜')[0].trim()));
      panels.push(panel);
      strip.append(panel);
    });
    function startOf(index) {
      const left = panels[index].offsetLeft - panels[0].offsetLeft;
      return Math.min(left, strip.scrollWidth - strip.clientWidth);
    }
    function sync() {
      frame = 0;
      const left = strip.scrollLeft;
      let index = 0;
      for (let i = 1; i < panels.length; i++) {
        if (Math.abs(startOf(i) - left) < Math.abs(startOf(index) - left)) index = i;
      }
      active = index;
      if (pending !== null && Math.abs(startOf(pending) - left) < 3) pending = null;
      const selected = pending ?? active;
      prev.disabled = selected === 0;
      next.disabled = selected === panels.length - 1;
      const tally = String(active + 1).padStart(2, '0') + ' / ' + String(panels.length).padStart(2, '0');
      if (count.textContent !== tally) count.textContent = tally;
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(sync);
    }
    function measure() {
      const pad = parseFloat(getComputedStyle(strip).paddingLeft) || 0;
      const last = panels.at(-1);
      const free = strip.clientWidth - last.offsetWidth;
      // Center the closing signature, keeping its stop distinct from the penultimate image.
      const prevStep = last.offsetLeft - panels.at(-2).offsetLeft;
      const end = Math.max(pad, free / 2, free - pad - prevStep * 0.65);
      strip.style.paddingRight = end + 'px';
      if (pending !== null || active > 0) {
        strip.scrollTo({ left: startOf(pending ?? active), behavior: 'instant' });
        pending = null;
      }
      queue();
    }
    function go(index) {
      pending = clamp(index, 0, panels.length - 1);
      const dest = startOf(pending);
      strip.scrollTo({ left: dest, behavior: reduced.matches ? 'instant' : 'smooth' });
      sync();
    }
    prev.addEventListener('click', () => go((pending ?? active) - 1));
    next.addEventListener('click', () => go((pending ?? active) + 1));
    strip.addEventListener('keydown', (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const selected = pending ?? active;
      const dest = {
        ArrowLeft: selected - 1,
        ArrowRight: selected + 1,
        Home: 0,
        End: panels.length - 1,
      }[event.key];
      if (dest !== undefined) {
        event.preventDefault();
        panels[clamp(dest, 0, panels.length - 1)].querySelector('button').focus({ preventScroll: true });
        go(dest);
      }
    });
    strip.addEventListener('scroll', queue, { passive: true });
    strip.addEventListener(
      'touchstart',
      () => {
        pending = null;
      },
      { passive: true },
    );
    strip.addEventListener(
      'wheel',
      (event) => {
        if (event.ctrlKey) return;
        pending = null;
        if (event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? strip.clientWidth : 1;
        const max = strip.scrollWidth - strip.clientWidth;
        const left = clamp(strip.scrollLeft + event.deltaY * unit, 0, max);
        if (Math.abs(left - strip.scrollLeft) < 1) return;
        event.preventDefault();
        strip.scrollTo({ left, behavior: 'instant' });
      },
      { passive: false },
    );
    strip.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      pending = null;
      suppressClick = 0;
      drag = { id: event.pointerId, x: event.clientX, start: strip.scrollLeft, captured: false };
    });
    strip.addEventListener('pointermove', (event) => {
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      if (!drag.captured && Math.abs(dx) < 6) return;
      if (!drag.captured) {
        strip.setPointerCapture(event.pointerId);
        strip.classList.add('scrubbing');
        drag.captured = true;
      }
      strip.scrollTo({ left: drag.start - dx, behavior: 'instant' });
    });
    function release(event) {
      if (!drag || event.pointerId !== drag.id) return;
      if (drag.captured) suppressClick = performance.now() + 350;
      drag = null;
      strip.classList.remove('scrubbing');
      if (strip.hasPointerCapture(event.pointerId)) strip.releasePointerCapture(event.pointerId);
    }
    window.addEventListener('pointerup', release);
    strip.addEventListener('pointercancel', release);
    strip.addEventListener('lostpointercapture', release);
    if ('ResizeObserver' in window) {
      // Changing end padding inside ResizeObserver can retrigger layout during rotation.
      const observer = new ResizeObserver(() => requestAnimationFrame(measure));
      observer.observe(strip, { box: 'border-box' });
      observer.observe(panels.at(-1));
    } else addEventListener('resize', measure, { passive: true });
    measure();
    sync();
    document.addEventListener('keydown', (event) => {
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        document.querySelector('dialog[open]')
      )
        return;
      if (document.activeElement?.matches('input,textarea,select')) return;
      event.preventDefault();
      document.querySelector('.show-close').click();
    });
  }

  function buildContents(destinations, groupPlates, featured, edition, signature, get, anchorTo) {
    const toggle = get('browse-chapters');
    const dialog = dialogRoot('motion-contents', '章节目录');
    dialog.innerHTML = `
      <div class="contents-shell"><header><h2>章节目录</h2><button type="button" aria-label="关闭章节目录">×</button></header>
      <div class="contents-layout"><figure class="contents-preview"><img alt=""><figcaption></figcaption></figure>
      <div class="contents-list"></div></div></div>`;
    const list = dialog.querySelector('.contents-list');
    const preview = dialog.querySelector('.contents-preview img');
    const label = dialog.querySelector('figcaption');
    const originalChapters = element('details', 'contents-chapters');
    originalChapters.append(element('summary', '', '设计过程与原始图稿'));
    const archives = element('div');
    originalChapters.append(archives);
    let lastSrc = '';
    function paint(figure) {
      if (figure.src === lastSrc) return;
      lastSrc = figure.src;
      preview.src = figure.src;
      label.textContent = figure.caption;
      motion(
        preview,
        [
          { opacity: 0.43, transform: 'translateY(7px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 220 },
      );
    }
    const select = get('jump');
    for (const [index, target] of destinations.entries()) {
      const archive = target.tagName === 'DETAILS';
      const link = element('a', 'contents-link', select.options[index].text);
      link.href = '#' + target.id;
      const ordinal = Number(target.id.split('-').pop()) - 1;
      let figure = featured[0];
      if (target.classList.contains('spread')) figure = groupPlates[ordinal][0];
      else if (target.classList.contains('chapter')) figure = edition.chapters[ordinal].figures[0];
      else if (target.id === 'originals') figure = signature;
      else if (target.id === 'specimen')
        figure = featured.find((item) => item.src.endsWith('/caps.webp')) || featured[0];
      link.addEventListener('focus', () => paint(figure));
      link.addEventListener('pointerenter', () => paint(figure));
      link.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        dialog.close();
        history.replaceState(history.state, '', '#' + target.id);
        select.value = target.id;
        anchorTo(target, 'auto');
        const nextFocus =
          target.tagName === 'DETAILS'
            ? target.querySelector('summary')
            : target.querySelector('h2,summary') || target;
        if (!nextFocus.hasAttribute('tabindex') && nextFocus.tagName !== 'SUMMARY')
          nextFocus.tabIndex = -1;
        nextFocus.focus({ preventScroll: true });
      });
      (archive ? archives : list).append(link);
    }
    list.append(originalChapters);
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      const active = list.querySelector('a[href="#' + select.value + '"]');
      originalChapters.open = !!active && archives.contains(active);
      dialog.showModal();
      const focus = active || list.querySelector('a');
      focus.focus({ preventScroll: true });
      focus.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    });
    dialog.querySelector('header button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  }

  function buildProjectSwitch(next, get) {
    const link = get('next-project');
    const image = element('img', 'next-cover');
    image.src = 'assets/signatures/' + next.id + '.webp';
    image.alt = '';
    image.loading = 'lazy';
    image.draggable = false;
    link.prepend(image);
  }

  function addSpreadMotion() {
    if (!('IntersectionObserver' in window)) return;
    const stages = [...document.querySelectorAll('.spread')];
    const visible = new Set();
    const observer = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          const stage = record.target;
          if (record.isIntersecting) {
            visible.add(stage);
            stage.classList.add('spread-entered');
          } else visible.delete(stage);
        }
        queue();
      },
      { rootMargin: '0px 0px -3% 0px', threshold: 0 },
    );
    for (const stage of stages) {
      const heading = stage.querySelector('h2');
      const text = element('span', 'title-line', heading.textContent);
      heading.replaceChildren(text);
      stage.classList.add('spread-observed');
      observer.observe(stage);
    }
    let frame = 0;
    function draw() {
      frame = 0;
      for (const stage of visible) {
        const bounds = stage.getBoundingClientRect();
        const fraction = Math.max(
          -1,
          Math.min(
            1,
            (bounds.top + bounds.height / 2 - innerHeight / 2) /
              ((bounds.height + innerHeight) / 2),
          ),
        );
        stage.style.setProperty(
          '--art-drift',
          (reduced.matches ? 0 : fraction * (innerWidth > 720 ? 19 : 6)).toFixed(2) + 'px',
        );
      }
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue, { passive: true });
    reduced.addEventListener('change', queue);
  }
})();
