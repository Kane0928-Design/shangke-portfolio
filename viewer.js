(() => {
  'use strict';

  let reader;

  function createReader() {
    const dialog = document.createElement('dialog');
    dialog.className = 'plate-viewer';
    dialog.setAttribute('aria-label', '图稿阅览');
    const icon = (path) =>
      `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
    dialog.innerHTML = `
      <div class="pv-panel">
        <header class="pv-toolbar">
          <span class="pv-title">图稿阅览</span>
          <div class="pv-tools">
            <button type="button" class="pv-zoom" aria-pressed="false">
              ${icon('M10 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10m4 9 5 5M8 10h4').replace('</svg>', '<path class="pv-plus" d="M10 8v4"/></svg>')}<span>放大</span>
            </button>
            <button type="button" class="pv-close" aria-label="关闭图稿阅览" title="关闭 (Esc)">${icon('M6 6l12 12M18 6 6 18')}</button>
          </div>
        </header>
        <div class="pv-stage" tabindex="0" aria-label="图稿。放大后可拖动查看，左右方向键切换图稿。">
          <div class="pv-mount"><img draggable="false" alt=""></div>
          <p class="pv-load-error" hidden>图稿暂时未能载入。</p>
        </div>
        <footer class="pv-footer">
          <div class="pv-description" aria-live="polite" aria-atomic="true"><h2></h2><p></p></div>
          <div class="pv-arrows">
            <button type="button" class="pv-prev" aria-label="上一张图稿" title="上一张 (←)">${icon('M20 12H4m7-7-7 7 7 7')}</button>
            <span class="pv-counter"></span>
            <button type="button" class="pv-next" aria-label="下一张图稿" title="下一张 (→)">${icon('M4 12h16m-7-7 7 7-7 7')}</button>
          </div>
        </footer>
      </div>`;
    document.body.append(dialog);

    const get = (selector) => dialog.querySelector(selector);
    const stage = get('.pv-stage');
    const plate = get('.pv-mount img');
    const failure = get('.pv-load-error');
    const zoom = get('.pv-zoom');
    const close = get('.pv-close');
    const prev = get('.pv-prev');
    const next = get('.pv-next');
    const counter = get('.pv-counter');
    const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
    let items = [];
    let index = 0;
    let opener;
    let zoomed = false;
    let gesture;
    let suppressClickUntil = 0;
    let reveal;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');

    function fit() {
      if (!dialog.open || !items[index]) return;
      const item = items[index];
      const w = (plate.complete && plate.naturalWidth) || item.width;
      const h = (plate.complete && plate.naturalHeight) || item.height;
      if (!(w && h && stage.clientWidth && stage.clientHeight)) return;
      const fitScale = Math.min(stage.clientWidth / w, stage.clientHeight / h, 1);
      const scale = zoomed ? Math.max(fitScale * 2, Math.min(1, fitScale * 4)) : fitScale;
      plate.style.width = Math.max(1, Math.floor(w * scale)) + 'px';
      plate.style.height = Math.max(1, Math.floor(h * scale)) + 'px';
    }

    function setZoom(value, point) {
      if (!plate.complete || !plate.naturalWidth || value === zoomed) return;
      reveal?.cancel();
      const old = plate.getBoundingClientRect();
      const area = stage.getBoundingClientRect();
      const x = point?.x ?? area.left + area.width / 2;
      const y = point?.y ?? area.top + area.height / 2;
      const relativeX = clamp((x - old.left) / old.width, 0, 1);
      const relativeY = clamp((y - old.top) / old.height, 0, 1);
      zoomed = value;
      dialog.toggleAttribute('data-magnified', zoomed);
      zoom.setAttribute('aria-pressed', String(zoomed));
      zoom.querySelector('span').textContent = zoomed ? '适应窗口' : '放大';
      fit();
      const resized = plate.getBoundingClientRect();
      stage.scrollBy(
        resized.left + relativeX * resized.width - x,
        resized.top + relativeY * resized.height - y,
      );
    }

    function show(i) {
      if (i < 0 || i >= items.length) return;
      reveal?.cancel();
      index = i;
      const item = items[index];
      zoomed = false;
      gesture = null;
      dialog.removeAttribute('data-magnified');
      dialog.removeAttribute('data-dragging');
      zoom.setAttribute('aria-pressed', 'false');
      zoom.querySelector('span').textContent = '放大';
      zoom.disabled = true;
      failure.hidden = true;
      plate.hidden = false;
      plate.removeAttribute('style');
      plate.alt = item.alt || item.caption || '作品图稿';
      plate.src = item.src;
      get('.pv-description h2').textContent = item.caption || item.title || item.alt || '作品图稿';
      get('.pv-description p').textContent = item.source || '';
      counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
      prev.setAttribute('aria-disabled', String(index === 0));
      next.setAttribute('aria-disabled', String(index === items.length - 1));
      stage.scrollTo(0, 0);
      fit();
      if (plate.complete && plate.naturalWidth) zoom.disabled = false;
    }

    plate.addEventListener('load', () => {
      zoom.disabled = false;
      fit();
      if (dialog.open && !zoomed && !reduced.matches && plate.animate) {
        reveal = plate.animate(
          [{ opacity: 0.62, transform: 'scale(.982)' }, { opacity: 1, transform: 'none' }],
          { duration: 230, easing: 'cubic-bezier(.16,.78,.22,1)' },
        );
      }
    });
    plate.addEventListener('error', () => {
      plate.hidden = true;
      failure.hidden = false;
      zoom.disabled = true;
    });
    prev.addEventListener('click', () => show(index - 1));
    next.addEventListener('click', () => show(index + 1));
    close.addEventListener('click', () => dialog.close());
    zoom.addEventListener('click', () => setZoom(!zoomed));
    plate.addEventListener('click', (event) => {
      if (performance.now() > suppressClickUntil)
        setZoom(!zoomed, { x: event.clientX, y: event.clientY });
    });
    dialog.addEventListener('keydown', (event) => {
      if (event.altKey || event.shiftKey || event.ctrlKey || event.metaKey) return;
      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          show(index - 1);
          break;
        case 'ArrowRight':
          event.preventDefault();
          show(index + 1);
          break;
        case '+':
        case '=':
          event.preventDefault();
          setZoom(true);
          break;
        case '-':
        case '0':
          event.preventDefault();
          setZoom(false);
          break;
      }
    });
    stage.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || !event.isPrimary) return;
      suppressClickUntil = 0;
      gesture = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        left: stage.scrollLeft,
        top: stage.scrollTop,
        moved: false,
      };
    });
    stage.addEventListener('pointermove', (event) => {
      if (!gesture || gesture.id !== event.pointerId) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      if (!gesture.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
      gesture.moved = true;
      if (zoomed && event.pointerType === 'mouse') {
        stage.setPointerCapture(event.pointerId);
        dialog.setAttribute('data-dragging', '');
        stage.scrollTo(gesture.left - dx, gesture.top - dy);
      }
    });
    function endGesture(event) {
      if (!gesture || gesture.id !== event.pointerId) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      if (gesture.moved) suppressClickUntil = performance.now() + 250;
      if (
        event.type === 'pointerup' &&
        event.pointerType === 'touch' &&
        !zoomed &&
        Math.abs(dx) > 48 &&
        Math.abs(dx) > 1.4 * Math.abs(dy)
      ) {
        show(index + (dx < 0 ? 1 : -1));
      }
      gesture = null;
      dialog.removeAttribute('data-dragging');
    }
    window.addEventListener('pointerup', endGesture);
    stage.addEventListener('pointercancel', endGesture);
    window.addEventListener('resize', fit, { passive: true });
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      document.documentElement.classList.remove('pv-locked');
      gesture = null;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
      opener = null;
    });

    return (entries, startIndex, trigger) => {
      const selected = entries[startIndex];
      items = entries.filter((entry) => entry && typeof entry.src === 'string' && entry.src);
      if (!items.length) return;
      const first = Math.max(0, items.indexOf(selected));
      if (typeof dialog.showModal !== 'function') {
        location.href = items[first].src;
        return;
      }
      if (!dialog.open) {
        opener = trigger || document.activeElement;
        dialog.showModal();
        document.documentElement.classList.add('pv-locked');
      }
      show(first);
      close.focus({ preventScroll: true });
    };
  }
  window.openPlateViewer = (items, startIndex = 0, opener) => {
    if (!Array.isArray(items) || !items.length) return;
    reader ||= createReader();
    reader(items, startIndex, opener);
  };
})();
