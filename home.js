(() => {
  const select = (query, root = document) => root.querySelector(query);
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));
  function ramp(from, to, t) {
    const u = clamp((t - from) / (to - from));
    return u * u * (3 - 2 * u);
  }
  const stage = select('.opening-screen'),
    track = select('.opening-scroll'),
    header = select('.float-header');
  const brand = select('.wordmark'),
    title = select('.brand-title'),
    signature = select('.brand-byline'),
    signatureSlot = select('.signature-slot'),
    cube = select('.solid'),
    surface = select('.reel-button');
  const orbit = select('.orbit-hint');
  const cursorText = 'DRAG · CLICK TO PLAY';
  Array.from(cursorText).forEach((letter, i) => {
    const part = document.createElement('span');
    part.textContent = letter;
    part.style.setProperty('--angle', (i - (cursorText.length - 1) / 2) * 9 + 'deg');
    orbit.append(part);
  });
  const silver = select('.silver-stage'),
    crossbar = select('.home-crossbar'),
    sign = select('.opening-sign'),
    caption = select('.screen-foot'),
    nav = select('.mini-nav');
  document.querySelectorAll('.roll').forEach((button) => {
    const word = document.createElement('span');
    word.textContent = button.textContent;
    button.replaceChildren(word);
  });
  let firstTime = true;
  try {
    firstTime = !sessionStorage.getItem('shangke-26-entered');
    sessionStorage.setItem('shangke-26-entered', '1');
  } catch {}
  const initialOffset = location.hash && location.hash !== '#top';
  const slate = select('.opening-slate');
  let intro = !firstTime || initialOffset || preference.matches ? 1 : 0;
  let playIntro = null,
    frame = 0,
    visible = true,
    drag = null,
    didDrag = false;
  let dragX = 0,
    dragY = 0,
    turnX = 0,
    turnY = 0,
    lastTurn = 0,
    leanX = 0,
    leanY = 0,
    wantX = 0,
    wantY = 0;
  const coverCurtain = 0.74;
  let brandWidth = 1,
    available = 1,
    full = 1,
    small = 1,
    coverNameTop = 0,
    coverNameScale = 1,
    coverRowBottom = 0,
    brandTop = 0,
    titleHeight = 1,
    signatureWidth = 1,
    signatureHeight = 1,
    screenW = 0,
    screenH = 0,
    trackH = 0,
    lastPaint = -1,
    stageVisible = true;
  // Compose rotation on each face. WebKit flattens nested preserve-3d layers inside a native button.
  const faces = ['front', 'right', 'back', 'left', 'top', 'bottom'].map(name =>
    cube.querySelector('.' + name + '-face'),
  );
  let nearPlane = 0;
  function metrics() {
    brandWidth = Math.max(1, brand.offsetWidth);
    const brandHeight = Math.max(1, brand.offsetHeight);
    brandTop = parseFloat(getComputedStyle(brand).top);
    titleHeight = parseFloat(getComputedStyle(title).height);
    const signatureStyle = getComputedStyle(signature);
    signatureWidth = parseFloat(signatureStyle.width);
    signatureHeight = parseFloat(signatureStyle.height);
    screenW = document.documentElement.clientWidth;
    screenH = stage.offsetHeight || innerHeight;
    trackH = track.offsetHeight;
    available = screenW * (screenW < 721 ? 0.94 : 0.969);
    full = Math.min(available / brandWidth, screenH * (screenH <= 520 ? 0.348 : 0.405) / brandHeight);
    small = Math.min(
      full,
      (screenW < 721 ? Math.min(132, screenW * 0.32) : Math.min(218, screenW * 0.19)) / brandWidth,
    );
    // Both wordmarks settle at the same height. Center the mobile links on that line.
    nav.style.setProperty('--nav-center', brandTop + titleHeight * small / 2 + 'px');

    // Center in the settled cover gap, independent of the scroll and fade animations.
    const titleBottom = brandTop + titleHeight * full;
    const signStyle = getComputedStyle(sign);
    const signTop = screenH * coverCurtain - parseFloat(signStyle.bottom) - parseFloat(signStyle.height);
    const rowCenter = (titleBottom + signTop) / 2;
    // Measure relative to the row so resize, restored scroll and sticky positioning
    // all produce the same two endpoints, even halfway through the transition.
    const row = crossbar.getBoundingClientRect();
    const slot = signatureSlot.getBoundingClientRect();
    coverNameTop = rowCenter - row.height / 2 + (slot.top - row.top);
    coverNameScale = slot.width / signatureWidth;
    coverRowBottom = rowCenter + row.height / 2;
    crossbar.style.setProperty('--crossbar-center', rowCenter + 'px');

    const distance = parseFloat(getComputedStyle(surface.parentElement).perspective);
    nearPlane = distance > 0 ? cube.offsetWidth / (2 * distance) : 0;
    lastPaint = -1;
    requestDraw();
  }
  function rotation(p) {
    const rx = -14 + 14 * ramp(0.13, 0.41, p) - 24 * ramp(0.39, 0.6, p) + 25 * ramp(0.72, 0.97, p);
    const ry =
      -26 + 32 * ramp(0.02, 0.38, p) + 114 * ramp(0.37, 0.63, p) + 229 * ramp(0.6, 0.97, p);
    const rz = -8 + 9 * ramp(0.02, 0.36, p) + 5 * ramp(0.39, 0.66, p) - 7 * ramp(0.73, 1, p);
    const x = rx + turnY + leanY, y = ry + turnX + leanX;
    cube.style.setProperty('--rx', x + 'deg');
    cube.style.setProperty('--ry', y + 'deg');
    cube.style.setProperty('--rz', rz + 'deg');
    const rad = Math.PI / 180;
    const sinX = Math.sin(x * rad), cosX = Math.cos(x * rad);
    const sinY = Math.sin(y * rad), cosY = Math.cos(y * rad);
    const sinZ = Math.sin(rz * rad), cosZ = Math.cos(rz * rad);
    // Compare each outward normal to the camera. This also handles near-edge perspective.
    const nx = sinX * sinZ - cosX * sinY * cosZ;
    const ny = sinX * cosZ + cosX * sinY * sinZ;
    const nz = cosX * cosY;
    [nz, nx, -nz, -nx, -ny, ny].forEach((normal, index) => {
      faces[index].toggleAttribute('data-away', normal <= nearPlane);
    });
  }
  function paint(time) {
    frame = 0;
    if (!visible) return;
    const y = scrollY,
      reduced = preference.matches;
    const p = reduced ? 0 : clamp(y / Math.max(1, trackH - screenH));
    stageVisible = y < trackH + 3 && y + innerHeight > 0;
    if (playIntro !== null) {
      intro = ramp(0, 1040, time - playIntro);
      if (intro >= 1) playIntro = null;
    }
    if (y !== lastPaint || playIntro !== null || stage.dataset.intro !== String(intro)) {
      lastPaint = y;
      stage.dataset.intro = String(intro);
      // The wide title clears the center just ahead of the rising signature.
      const shrink = reduced ? clamp(y / Math.max(1, screenH * 0.25)) : ramp(0, screenW < 721 ? .165 : .18, p);
      const scale = full + (small - full) * shrink;
      header.style.setProperty('--brand-scale', scale);
      header.style.setProperty('--brand-offset', (available - full * brandWidth) * 0.5 * (1 - shrink) + 'px');
      const navAlpha = reduced ? ramp(.84, 1, shrink) : ramp(.175, .228, p);
      header.style.setProperty('--nav-visible', navAlpha);
      // Keep one SVG on the centerline. The header's difference blend follows
      // the moving curtain, so the lettering needs no opacity handoff.
      const navScale = small * titleHeight / signatureHeight;
      const travel = reduced ? Number(y >= coverRowBottom) : ramp(0, .222, p);
      const startTop = reduced ? coverNameTop - y : coverNameTop;
      const nameTop = startTop + (brandTop - startTop) * travel;
      const nameScale = coverNameScale + (navScale - coverNameScale) * travel;
      signature.style.transform = `translate3d(-50%, ${nameTop}px, 0) scale(${nameScale})`;
      signature.style.opacity = 1;
      nav.inert = navAlpha < 0.15;
      nav.setAttribute('aria-hidden', String(nav.inert));
      const curtain = (coverCurtain + 0.25 * (1 - intro)) * (1 - ramp(0.001, 0.17, p));
      const floor = ramp(0.23, 0.395, p);
      const opacity = 1 - ramp(0.015, 0.112, p);
      // Stop rendering the folds when fully covered, including the 2D fallback.
      if (silver.hidden !== (floor === 1)) silver.hidden = floor === 1;
      stage.style.setProperty('--curtain', curtain);
      stage.style.setProperty('--floor', floor);
      stage.style.setProperty('--mast-alpha', opacity);
      stage.style.setProperty('--sign-alpha', ramp(.92, 1, intro) * (1 - ramp(.005, .054, p)));
      stage.style.setProperty('--travel', p);
      const noteStart = screenH <= 520 ? .125 : .108;
      stage.style.setProperty('--note', ramp(noteStart, noteStart + .027, p) * (1 - ramp(0.254, 0.313, p)));
      stage.style.setProperty('--note-zh', ramp(noteStart, 0.181, p));
      stage.style.setProperty('--note-rule', ramp(noteStart + .019, 0.19, p));
      stage.style.setProperty('--note-en', ramp(noteStart + .012, 0.196, p));
      const smallObject = screenH <= 520 ? 0.205 : screenW < 721 ? Math.min(0.36, 0.21 * screenH / screenW) : 0.235;
      const size =
        smallObject * (0.6 + 0.4 * intro) -
        0.065 * ramp(0.012, 0.14, p) +
        (1.05 - smallObject + 0.065) * ramp(0.254, 0.483, p) +
        0.065 * ramp(0.52, 0.75, p) -
        0.09 * ramp(0.86, 1, p);
      stage.style.setProperty('--size', size);
      const start = screenH < 440 ? 80.5 : 82.4;
      stage.style.setProperty('--cube-y',
        start - (start - 60) * ramp(0.041, 0.165, p) - 10 * ramp(0.265, 0.47, p) + '%');
      crossbar.inert = opacity < 0.15;
      caption.inert = opacity < 0.15;
    }
    if (stageVisible) {
      const dt = clamp(time - lastTurn, 1, 32);
      lastTurn = time;
      const follow = reduced ? 1 : 1 - Math.exp(-dt / 108);
      const turn = reduced ? 1 : 1 - Math.exp(-dt / (drag ? 36 : 78));
      leanX += (wantX - leanX) * follow;
      leanY += (wantY - leanY) * follow;
      turnX += (dragX - turnX) * turn;
      turnY += (dragY - turnY) * turn;
      rotation(p);
    }
    // A single short easing interval responds to pointer motion. Idle scroll geometry stays untouched.
    if (
      playIntro !== null ||
      (stageVisible && !reduced &&
        Math.abs(leanX - wantX) + Math.abs(leanY - wantY) +
          Math.abs(turnX - dragX) + Math.abs(turnY - dragY) > 0.025)
    )
      requestDraw();
  }
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  window.addEventListener('scroll', requestDraw, { passive: true });
  window.addEventListener('resize', metrics, { passive: true });
  addEventListener('pageshow', metrics);
  if ('ResizeObserver' in window) {
    const sizes = new ResizeObserver(metrics);
    sizes.observe(track);
    sizes.observe(brand);
    sizes.observe(title);
    sizes.observe(signature);
    sizes.observe(signatureSlot);
    sizes.observe(sign);
    sizes.observe(crossbar);
  }
  preference.addEventListener('change', () => {
    lastPaint = -1;
    intro = 1;
    playIntro = null;
    metrics();
  });
  document.addEventListener('visibilitychange', () => {
    visible = !document.hidden;
    if (visible) requestDraw();
  });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || preference.matches) return;
    const hovering = surface.contains(e.target) || Boolean(drag && didDrag);
    orbit.classList.toggle('show', hovering);
    if (hovering) {
      orbit.style.left = e.clientX + 'px';
      orbit.style.top = e.clientY - stage.getBoundingClientRect().top + 'px';
    }
    if (drag) return;
    wantX = (e.clientX / screenW - 0.5) * 8;
    wantY = (e.clientY / screenH - 0.5) * -5;
    requestDraw();
  });
  stage.addEventListener('pointerleave', () => {
    orbit.classList.remove('show');
    wantX = 0;
    wantY = 0;
    requestDraw();
  });
  window.addEventListener('scroll', () => orbit.classList.remove('show'), { passive: true });
  surface.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lastX: dragX, lastY: dragY };
    surface.setPointerCapture(e.pointerId);
    didDrag = false;
  });
  surface.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!didDrag && Math.abs(dx) + Math.abs(dy) < 8) return;
    if (!didDrag && e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) {
      didDrag = true;
      release(e);
      return;
    }
    didDrag = true;
    dragX = drag.lastX + dx * 0.44;
    dragY = clamp(drag.lastY - dy * 0.27, -48, 48);
    requestDraw();
  });
  function release(e) {
    if (!drag || drag.id !== e.pointerId) return;
    drag = null;
    if (surface.hasPointerCapture(e.pointerId)) surface.releasePointerCapture(e.pointerId);
  }
  surface.addEventListener('pointerup', release);
  surface.addEventListener('pointercancel', release);
  surface.addEventListener('lostpointercapture', release);
  window.addEventListener('blur', () => {
    drag = null;
    orbit.classList.remove('show');
  });
  surface.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    dragX += e.key === 'ArrowRight' ? 45 : -45;
    requestDraw();
  });
  metrics();
  if (document.fonts) document.fonts.ready.then(metrics);
  if (intro === 0) {
    slate.hidden = false;
    let ready = 0;
    const critical = [...document.querySelectorAll('.wordmark img, .brand-byline, .opening-sign'), ...document.querySelectorAll('.facet img')];
    const label = select('.load-no', slate);
    const load = Promise.allSettled(
      critical.map((image) =>
        image
          .decode()
          .catch(() => {})
          .then(() => {
            ready++;
            label.textContent =
              '( ' + String(Math.round((ready * 100) / critical.length)).padStart(2, '0') + '% )';
          }),
      ),
    );
    const after = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    Promise.all([Promise.race([load, after(900)]), after(270)]).then(() => {
      label.textContent = '( 100% )';
      slate.classList.add('spread');
      setTimeout(() => slate.classList.add('depart'), 170);
      playIntro = performance.now() + 250;
      requestDraw();
      setTimeout(() => {
        slate.hidden = true;
      }, 790);
    });
  }
  const about = select('#about-dialog');
  function openAbout() {
    if (about.open) return;
    about.classList.remove('closing');
    about.showModal();
    about.scrollTop = 0;
  }
  async function closeAbout() {
    if (!about.open || about.classList.contains('closing')) return;
    // Closing during the entrance should reverse from the current position.
    about.style.setProperty('--about-exit-start', getComputedStyle(about).transform);
    about.classList.add('closing');
    if (!preference.matches && about.getAnimations)
      await Promise.allSettled(about.getAnimations().map(anim => anim.finished));
    about.close();
    about.classList.remove('closing');
    about.style.removeProperty('--about-exit-start');
    if (location.hash === '#about') history.replaceState(history.state, '', location.pathname + location.search);
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-about]')) {
      e.preventDefault();
      openAbout();
    }
  });
  select('[data-close]', about).addEventListener('click', closeAbout);
  about.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeAbout();
  });
  about.addEventListener('click', (e) => {
    if (e.target === about && e.clientX < about.getBoundingClientRect().left) closeAbout();
  });
  if (location.hash === '#about') openAbout();
  window.addEventListener('hashchange', () => {
    if (location.hash === '#about') openAbout();
    else if (about.open) closeAbout();
  });
  select('#down-reel').addEventListener('click', (e) => {
    if (preference.matches) {
      e.preventDefault();
      select('.quiet-reel').scrollIntoView();
    }
  });
  const recordings = window.inPortfolioOrder([
    ['tongling', '铜陵印象', ['hero', 'earrings', 'lid']],
    ['lace', '鞋带体', ['sneaker-field', 'caps', 'facade']],
    ['coffee', '上海咖啡 · 再遇传奇', ['poster-tower', 'cup-family', 'street']],
    ['horse', '骏禄迎春', ['three-bindings', 'trio-in-sunlight', 'blue-hinge']],
    ['zoo', '动物园导视', ['study-panda', 'onsite-junction', 'route-map']],
    ['archive', '其他作品', ['jinping-building', 'fan-frontal', 'sketch-window']],
  ], ([id]) => id);
  const player = select('#reel-player'),
    stills = [...player.querySelectorAll('.reel-image')],
    playButton = select('.reel-play', player);
  const bar = select('.reel-chapters', player),
    jump = select('.reel-project', player);
  const duration = 6000;
  let chapter = 0,
    used = -1,
    active = 0,
    elapsed = 0,
    running = false,
    stamp = 0,
    ticker = 0,
    serial = 0;
  const buttons = recordings.map((item, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', '放映' + item[1]);
    b.addEventListener('click', () => go(i));
    bar.append(b);
    return b;
  });
  function displayFrame(which) {
    const token = ++serial,
      [id, name, files] = recordings[chapter],
      old = stills[active];
    // Keep the last decoded frame on screen, even during rapid chapter changes.
    const pending = 1 - active, next = stills[pending];
    next.src = 'assets/plates/' + id + '/' + files[which] + '.webp';
    next.alt = name + '，第 ' + (which + 1) + ' 幅';
    const show = () => {
      if (token !== serial || !player.open) return;
      active = pending;
      old.setAttribute('aria-hidden', 'true');
      next.setAttribute('aria-hidden', 'false');
    };
    if (next.complete && next.naturalWidth) show();
    else
      next
        .decode()
        .then(show)
        .catch(() => {
          if (next.complete && next.naturalWidth) show();
        });
  }
  function renderReel() {
    const which = Math.min(2, Math.floor((elapsed / duration) * 3));
    if (which !== used) {
      used = which;
      displayFrame(which);
    }
    buttons[chapter].style.setProperty('--played', elapsed / duration);
  }
  function go(i) {
    chapter = (i + recordings.length) % recordings.length;
    elapsed = 0;
    used = -1;
    const [id, name] = recordings[chapter];
    jump.href = 'project.html?id=' + id;
    jump.textContent = name + ' ↗';
    buttons.forEach((b, index) => {
      b.style.setProperty('--played', index < chapter ? 1 : 0);
      b.setAttribute('aria-pressed', String(index === chapter));
    });
    renderReel();
  }
  function tick(now) {
    ticker = 0;
    if (!player.open || !running || document.hidden) return;
    elapsed += Math.min(100, now - stamp);
    stamp = now;
    if (elapsed >= duration) go(chapter + 1);
    else renderReel();
    ticker = requestAnimationFrame(tick);
  }
  function setPlay(value) {
    running = value;
    playButton.textContent = value ? '暂停' : '播放';
    playButton.setAttribute('aria-label', value ? '暂停放映' : '继续放映');
    if (ticker) cancelAnimationFrame(ticker);
    ticker = 0;
    if (running && !document.hidden) {
      stamp = performance.now();
      ticker = requestAnimationFrame(tick);
    }
  }
  function openReel() {
    if (player.open) return;
    orbit.classList.remove('show');
    player.showModal();
    go(0);
    setPlay(!preference.matches);
  }
  surface.addEventListener('click', (e) => {
    if (didDrag && e.detail) {
      didDrag = false;
      return;
    }
    openReel();
  });
  document.querySelectorAll('.reel-start').forEach((n) => n.addEventListener('click', openReel));
  playButton.addEventListener('click', () => setPlay(!running));
  select('.reel-prev', player).addEventListener('click', () => go(chapter - 1));
  select('.reel-next', player).addEventListener('click', () => go(chapter + 1));
  select('[data-close]', player).addEventListener('click', () => player.close());
  player.addEventListener('click', (e) => {
    if (e.target !== player) return;
    const box = player.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
      player.close();
  });
  const mount = select('.reel-mount', player);
  let swipe = null;
  mount.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || !e.isPrimary) return;
    mount.setPointerCapture(e.pointerId);
    swipe = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  mount.addEventListener('pointerup', (e) => {
    if (swipe?.id !== e.pointerId) return;
    const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
    if (Math.abs(dx) > Math.max(36, Math.abs(dy) * 1.3)) go(chapter + (dx < 0 ? 1 : -1));
    swipe = null;
  });
  mount.addEventListener('pointercancel', () => { swipe = null; });
  player.addEventListener('close', () => {
    if (player.open) return;
    setPlay(false);
    serial++;
    stills.forEach(el => el.setAttribute('aria-hidden', 'true'));
  });
  player.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      go(chapter + (e.key === 'ArrowRight' ? 1 : -1));
    } else if (e.code === 'Space' && !e.target.closest('button')) {
      e.preventDefault();
      setPlay(!running);
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (player.open && running) setPlay(true);
  });
  requestAnimationFrame(() => {
    if (location.hash && location.hash !== '#about') {
      const el = document.getElementById(location.hash.slice(1));
      if (el && !performance.getEntriesByType('navigation').some((n) => n.type === 'back_forward'))
        el.scrollIntoView({ behavior: 'instant' });
    }
  });
})();
