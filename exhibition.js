(() => {
  'use strict';
  const works = document.getElementById('works');
  const contact = document.getElementById('contact');
  if (!works || !contact) return;

  const cases = window.inPortfolioOrder([
    {
      id: 'tongling',
      title: '铜陵印象',
      en: 'Tongling Impressions',
      kind: '文创设计',
      hoverAlt: '铜陵印象三联图，从文创饰品全套、礼盒开盒到蓝金手提袋',
      note: '从爵足、龙首与凤鸟纹，到首饰和礼盒。',
      color: '#1f3e55',
      media: [
        ['hero', '铜陵印象的饰品与礼盒组合', 1921, 1098],
        ['earrings', '取自龙柄盉的陵龙耳环', 1620, 930],
        ['gift-open', '套装开启后的三个饰品盒', 1620, 849],
        ['worn-pin', '黑白侧后视角中凤形簪横穿发髻', 1620, 970],
        ['lid-detail', '中央置入独立兽面纹印记的第二种盒盖展示', 1620, 1512],
        ['hu-illustration', '绿锈龙柄盉与牡丹、云气及两只蝴蝶的透明底插画', 1240, 1620],
        ['gift-bags', '一组深蓝色礼品袋，金色纹饰位于袋口附近', 1620, 766],
      ],
    },
    {
      id: 'lace',
      title: '鞋带体',
      en: 'Lace Is More',
      kind: '字体设计',
      hoverAlt: '黑底球鞋线描，每双鞋的白色鞋带穿成不同字母',
      note: '在球鞋的孔眼之间，穿出一套字母。',
      color: '#221f20',
      media: [
        ['sneaker-field', '球鞋收藏的黑白俯拍', 1373, 1900],
        ['shoe-ab', '鞋带在鞋面上形成 A 与 B', 653, 859],
        ['fashion-runway', '鞋带体在时装海报上的应用', 1142, 1560],
        ['caps', '大写字母放在等宽方格中检视间距和重心', 1850, 1303],
        ['shoe-wx', '白色绳带沿 W 与 X 的斜向路径交错', 639, 960],
        ['flag', '阳光下悬挂的浅色字样旗', 849, 523],
        ['facade', 'LACE IS MORE 细线字安装在店面立面上', 1478, 1022],
      ],
    },
    {
      id: 'coffee',
      title: '再遇传奇',
      en: 'Shanghai Coffee',
      kind: '品牌设计',
      hoverAlt: '上海咖啡海报，冰咖啡杯叠在「重磅回归」字样上方',
      note: '东方明珠的塔身与咖啡豆共用一条轮廓。',
      color: '#bd1d2a',
      media: [
        ['street', '上海牌咖啡临街店面效果', 1387, 946],
        ['poster-type', '以大号汉字和红色英文构成的咖啡海报', 1326, 1900],
        ['cup-pattern', '使用满版图案的外带杯', 835, 1190],
        ['tower-outline', '线描塔形连成一列', 1200, 581],
        ['poster-tower', '以放大的塔形为中心的品牌海报', 1317, 1900],
        ['cup-family', '品牌格纹外盒与红白两款杯体', 1402, 951],
        ['street-posters', '品牌系列海报的墙面应用', 1080, 753],
      ],
    },
    {
      id: 'horse',
      title: '骏禄迎春',
      en: 'Spring Festival Gift Set',
      kind: '礼品包装',
      hoverAlt: '骏禄迎春礼盒三联图，上方为三色礼盒合影，下方为绿盒和蓝盒的开盒陈列',
      note: '蓝、绿、红三匹骏马，分别寄托福、禄、寿。',
      color: '#30265a',
      media: [
        ['trio-in-sunlight', '三款春节礼盒在自然光下并列', 1023, 802],
        ['fu-horse', '蓝色求福骏马与双鱼鞍纹', 1187, 895],
        ['inner-wrap', '打开的蓝盒与衬纸、封贴', 1440, 1080],
        ['outline-lu', '禄马昂首、前蹄抬起的线稿', 700, 740],
        ['red-lid', '红色天地盖方盒的透视图', 1475, 1500],
        ['packet-green', '墨绿红包正背面和右下角云纹', 1026, 1112],
        ['bag-light', '两款尺寸的紫色礼品袋陈列效果', 1043, 697],
      ],
    },
    {
      id: 'zoo',
      title: '动物园导视',
      en: 'Zoo Wayfinding',
      kind: '导视设计',
      hoverImage: 'zoo-map',
      hoverAlt: '动物园手绘导览图，河流与步道串联动物场馆和服务设施',
      note: '从图上的动物轮廓，找到园里的场馆与车站。',
      color: '#e5c459',
      media: [
        ['onsite-junction', '动物园路口立杆的园景合成', 1699, 1199],
        ['study-panda', '熊猫参考照片与几何造型对照', 1200, 680],
        ['route-map', '动物园路线索引导视地图', 2200, 2014],
        [
          'atlas-walking',
          '羚羊、猫科、猩猩、斑马、大象、美洲豹、犀牛、犬科、马科与梅花鹿的十种侧身造型',
          1700,
          605,
        ],
        ['symbols-amenity', '男厕、女厕、母婴室、休息区、当心绊倒五枚单色图标', 1668, 439],
        ['onsite-elephant', '大象馆蓝绿色立碑在岩石与园区入口前的效果图', 1700, 1203],
        ['station-pair', '熊猫馆站与极地馆站的刺猬站名和动物底座', 1348, 1550],
      ],
    },
    {
      id: 'archive',
      title: '其他作品',
      en: 'Work & Practice',
      kind: '综合创作',
      hoverAlt: '白底浅绿色 Work & Practice 斜向重复字样',
      note: '从展览平面、社区图案，到扇面与手绘。',
      color: '#144b28',
      media: [
        ['fan-object', '带木柄和流苏的国风团扇', 1420, 1900],
        ['jinping-building', '锦屏里建筑立面的几何图案', 1215, 1805],
        ['sketch-window', '窗边座椅的手绘素描', 840, 1195],
        ['gallery-hall', '自然光进入展厅，墙上陈列一排作品', 854, 572],
        ['magnolia-family', '杯、纸盒、手提袋、豆袋与印刷品围合成一组', 1675, 1330],
        ['rug-rosette', '以中心花形和同心纹带构成的多色圆形设计', 1152, 1162],
        ['textile-poster', '渐变厚重的汉字与日期信息位于多色区块之间', 1416, 1037],
      ],
    },
  ]);
  const mediaURL = (project, index) =>
    `assets/plates/${project.id}/${project.media[index][0]}.webp`;
  const signature = (project) => `assets/signatures/${project.id}.webp`;
  const projectURL = (project) => 'project.html?id=' + project.id;
  const number = (value) => String(value).padStart(2, '0');
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 720px)');
  const portraitCards = matchMedia('(max-width: 720px) and (orientation: portrait)');
  function make(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value) node.textContent = value;
    return node;
  }
  function img(src, alt) {
    const node = make('img');
    node.src = src;
    node.alt = alt;
    node.loading = 'lazy';
    node.decoding = 'async';
    node.draggable = false;
    return node;
  }
  function button(label, content, className) {
    const node = make('button', className, content);
    node.type = 'button';
    node.setAttribute('aria-label', label);
    return node;
  }
  function link(href, content, className) {
    const node = make('a', className, content);
    node.href = href;
    return node;
  }

  works.classList.add('exh-works');
  works.setAttribute('aria-labelledby', 'exh-title');
  works.innerHTML = `<div class="exh-runway"><div class="exh-pin">
    <h2 class="exh-title" id="exh-title" lang="en"><svg viewBox="0 0 370.5148 76.1435" focusable="false"><title>PROJECTS</title><use href="#art-projects"/></svg></h2>
    <div class="exh-trail" aria-label="项目预览卡，共 ${cases.length} 项"></div>
    <div class="exh-top"><span>作品选集</span><a href="#exh-directory">项目目录 ↘</a></div>
    <div class="exh-stepper"><button type="button" aria-label="上一个项目">←</button><span class="exh-count">01 / ${number(cases.length)}</span><button type="button" aria-label="下一个项目">→</button></div>
  </div></div><div class="exh-directory" id="exh-directory"><div class="exh-directory-inner"><h2>项目目录</h2><nav aria-label="直接进入完整项目" class="exh-index-links"></nav></div></div>`;
  const runway = works.querySelector('.exh-runway');
  const stage = works.querySelector('.exh-pin');
  const trail = works.querySelector('.exh-trail');
  const meter = works.querySelector('.exh-count');
  const topLinks = works.querySelector('.exh-top');
  const stepper = works.querySelector('.exh-stepper');
  const [previousCase, nextCase] = works.querySelectorAll('.exh-stepper button');
  let selectedCase = 0,
    blockingTap = 0,
    requestedCase = null,
    focusOnLanding = false;
  const endOfCards = 0.86;
  const landingRoll = [-7, 9, -4, 8, 5, -6];
  const outgoingRoll = [-46, -44, -39, 43, -40, 42];
  const cards = cases.map((project, index) => {
    const card = button('预览' + project.title, '', 'exh-card');
    card.dataset.project = project.id;
    card.setAttribute('aria-haspopup', 'dialog');
    const visual = make('span', 'exh-card-visual');
    visual.style.setProperty('--exh-cover-color', project.color);
    const cover = img(signature(project), project.title + '原始简图封面');
    cover.loading = 'eager';
    cover.className = 'exh-front';
    const picture = img(`assets/hover/${project.hoverImage || project.id}.webp`, project.hoverAlt);
    picture.loading = 'eager';
    picture.className = 'exh-hover-art';
    visual.append(cover, picture);
    const heading = make('span', 'exh-card-name');
    heading.append(make('strong', '', project.title), make('span', 'exh-card-en', project.en));
    const lower = make('span', 'exh-card-foot');
    const text = make('span', 'exh-card-note', project.note);
    const plus = make('span', 'exh-preview-symbol', '+');
    plus.setAttribute('aria-hidden', 'true');
    lower.append(text, plus);
    card.append(visual, heading, lower);
    card.addEventListener('pointerenter', (event) => {
      card.classList.toggle('pointer-over', event.pointerType === 'mouse' || event.pointerType === 'pen');
    });
    card.addEventListener('pointerleave', () => card.classList.remove('pointer-over'));
    card.addEventListener('pointercancel', () => card.classList.remove('pointer-over'));
    card.addEventListener('click', () => {
      if (performance.now() > blockingTap) {
        cancelStep();
        openPreview(index, card);
      }
    });
    trail.append(card);
    return card;
  });

  const listing = works.querySelector('.exh-index-links');
  function highlightDirectoryRow(index) {
    Array.from(listing.children).forEach((row, i) => {
      row.dataset.active = String(i === index);
    });
  }
  // Every project also has its own ordinary link outside the scroll experience.
  cases.forEach((project, index) => {
    const row = link(projectURL(project), '', 'exh-index-link');
    row.append(make('span', '', project.kind), make('small', '', project.title));
    row.addEventListener('pointerenter', () => highlightDirectoryRow(index));
    row.addEventListener('focus', () => highlightDirectoryRow(index));
    row.addEventListener('pointerdown', () => highlightDirectoryRow(index));
    listing.append(row);
  });
  function resetDirectory() {
    if (listing.matches(':focus-within, :hover')) return;
    for (const row of listing.children) delete row.dataset.active;
    readDirectory();
  }
  listing.addEventListener('pointerleave', resetDirectory);
  listing.addEventListener('focusout', () => requestAnimationFrame(resetDirectory));
  mobile.addEventListener('change', resetDirectory);
  let trackedDirectory = false,
    trackingFrame = 0;
  const directory = works.querySelector('.exh-directory');
  function readDirectory() {
    trackingFrame = 0;
    if (!trackedDirectory || !mobile.matches || motion.matches || listing.matches(':focus-within'))
      return;
    const center = innerHeight * 0.49;
    const distances = Array.from(listing.children, (row) => {
      const rect = row.getBoundingClientRect();
      return Math.abs(rect.top + rect.height / 2 - center);
    });
    highlightDirectoryRow(distances.indexOf(Math.min(...distances)));
  }
  if ('IntersectionObserver' in window)
    new IntersectionObserver(([entry]) => {
      trackedDirectory = entry.isIntersecting;
      if (trackedDirectory) readDirectory();
    }).observe(directory);
  addEventListener(
    'scroll',
    () => {
      if (trackedDirectory && mobile.matches && !trackingFrame)
        trackingFrame = requestAnimationFrame(readDirectory);
    },
    { passive: true },
  );

  const preview = make('dialog', 'exh-preview');
  preview.setAttribute('aria-labelledby', 'exh-preview-title');
  preview.innerHTML = `<div class="exh-fog" aria-hidden="true"></div>
    <div class="exh-preview-shell">
      <header class="exh-preview-hint"><span lang="en">[ SCROLL / DRAG TO EXPLORE ]</span><span class="exh-touch-hint">［ 横滑浏览 ］</span></header>
      <div class="exh-filmstrip"><div class="exh-preview-stage" role="region" aria-label="横向作品图廊，左右方向键翻图" tabindex="0"></div></div>
      <section class="exh-preview-info"><h2 id="exh-preview-title"></h2><p class="exh-preview-note"></p></section>
      <footer class="exh-preview-controls">
        <a class="exh-visit" data-origin="#exh-modal-image" href="project.html?id=tongling">完整项目 ↗</a>
        <button class="exh-close" type="button" aria-label="关闭项目预览">×</button>
        <div class="exh-media-nav"><button type="button" aria-label="上一张图稿">←</button><span></span><button type="button" aria-label="下一张图稿">→</button></div>
      </footer>
    </div>`;
  document.body.append(preview);
  const shell = preview.querySelector('.exh-preview-shell');
  const previewStage = preview.querySelector('.exh-preview-stage');
  const close = preview.querySelector('.exh-close');
  const visit = preview.querySelector('.exh-visit');
  const indicator = preview.querySelector('.exh-media-nav span');
  const [previousImage, nextImage] = preview.querySelectorAll('.exh-media-nav button');
  let opened = null,
    invoker = null,
    mediaIndex = -1;
  let openingMotion = [],
    closing = false,
    railRead = 0,
    scrollTarget = null;
  let drag = null;
  let stops = [];

  // Map image centres onto all the available travel. Wide screens show several
  // images at once, so aligning each one left would give the last two the same stop.
  function measureRail() {
    const centres = Array.from(previewStage.children, (image) =>
      image.offsetLeft + image.offsetWidth / 2,
    );
    const span = centres[centres.length - 1] - centres[0];
    const limit = previewStage.scrollWidth - previewStage.clientWidth;
    stops = centres.map((x) => ((x - centres[0]) / Math.max(1, span)) * limit);
  }

  function markMedia(index) {
    if (!opened || index === mediaIndex) return;
    if (mediaIndex >= 0) previewStage.children[mediaIndex]?.removeAttribute('id');
    mediaIndex = index;
    const picture = previewStage.children[index];
    picture.id = 'exh-modal-image';
    indicator.textContent = number(index + 1) + ' / ' + number(opened.media.length);
    previousImage.disabled = index === 0;
    nextImage.disabled = index === opened.media.length - 1;
    visit.href = projectURL(opened) + '&plate=' + encodeURIComponent(opened.media[index][0]);
  }
  function showMedia(index, immediate = false) {
    if (!opened || closing) return;
    const next = clamp(index, 0, opened.media.length - 1);
    scrollTarget = stops[next];
    markMedia(next);
    previewStage.scrollTo({
      left: scrollTarget,
      behavior: immediate || motion.matches ? 'instant' : 'smooth',
    });
  }
  function readRail() {
    railRead = 0;
    if (!opened || closing) return;
    const left = previewStage.scrollLeft;
    if (scrollTarget !== null) {
      if (Math.abs(left - scrollTarget) < 1) scrollTarget = null;
      return;
    }
    const nearest = stops.reduce(
      (best, x, i) => (Math.abs(x - left) < Math.abs(stops[best] - left) ? i : best),
      0,
    );
    markMedia(nearest);
  }
  new ResizeObserver(() => {
    if (!preview.open || closing || !opened) return;
    measureRail();
    showMedia(mediaIndex, true);
  }).observe(previewStage);
  previewStage.addEventListener(
    'scroll',
    () => {
      if (!railRead) railRead = requestAnimationFrame(readRail);
    },
    { passive: true },
  );

  // Keep the browser's touch and trackpad physics. Vertical wheels traverse the same strip.
  shell.addEventListener(
    'wheel',
    (event) => {
      if (!opened || closing || event.ctrlKey) return;
      scrollTarget = null;
      if (previewStage.contains(event.target) && Math.abs(event.deltaX) >= Math.abs(event.deltaY))
        return;
      event.preventDefault();
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const factor =
        event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? previewStage.clientWidth : 1;
      previewStage.scrollLeft += delta * factor;
    },
    { passive: false },
  );
  previewStage.addEventListener('pointerdown', (event) => {
    scrollTarget = null;
    if (event.pointerType === 'touch' || event.button !== 0 || !event.isPrimary || closing) return;
    drag = { id: event.pointerId, x: event.clientX, left: previewStage.scrollLeft };
    previewStage.setPointerCapture(event.pointerId);
    previewStage.classList.add('is-dragging');
  });
  previewStage.addEventListener('pointermove', (event) => {
    if (drag?.id === event.pointerId) previewStage.scrollLeft = drag.left + drag.x - event.clientX;
  });
  function stopDrag() {
    if (drag && previewStage.hasPointerCapture(drag.id))
      previewStage.releasePointerCapture(drag.id);
    drag = null;
    previewStage.classList.remove('is-dragging');
  }
  previewStage.addEventListener('pointerup', stopDrag);
  previewStage.addEventListener('pointercancel', stopDrag);
  previewStage.addEventListener('lostpointercapture', stopDrag);

  // The source film turns the card into a central hairline, raises its height, then opens its width.
  function unfold(card) {
    if (motion.matches || !shell.animate) return;
    const duration = 860;
    const play = (el, frames) => el.animate(frames, { duration, fill: 'both' });
    const ease = 'cubic-bezier(.16,.76,.22,1)';
    openingMotion = [
      play(shell, [
        { offset: 0, opacity: 0, transform: 'scale(.34,.002)', easing: 'ease-out' },
        { offset: 0.12, opacity: 1, transform: 'scale(.40,.004)' },
        { offset: 0.26, opacity: 1, transform: 'scale(.40,.004)', easing: ease },
        { offset: 0.48, transform: 'scale(.405,.41)', easing: 'cubic-bezier(.47,.02,.22,1)' },
        { offset: 0.79, transform: 'scale(1.005,1.005)', easing: 'ease-out' },
        { offset: 0.92, transform: 'scale(1,1)' },
        { offset: 1, opacity: 1, transform: 'scale(1,1)' },
      ]),
      play(preview.querySelector('.exh-fog'), [
        { offset: 0, opacity: 0, easing: 'ease-out' },
        { offset: 0.25, opacity: 1 },
        { offset: 1, opacity: 1 },
      ]),
      play(card, [
        { offset: 0, scale: '1', translate: '0 0', easing: 'ease-out' },
        { offset: 0.09, scale: '.971', translate: '0 4px', easing: ease },
        { offset: 0.24, scale: '1.006', translate: '0 -2px' },
        { offset: 0.38, scale: '1', translate: '0 0' },
        { offset: 1, scale: '1', translate: '0 0' },
      ]),
    ];
    const rail = preview.querySelector('.exh-filmstrip');
    openingMotion.push(
      play(rail, [
        { offset: 0, opacity: 0, transform: 'translateX(40px)' },
        { offset: 0.76, opacity: 0, transform: 'translateX(40px)', easing: ease },
        { offset: 1, opacity: 1, transform: 'translateX(0)' },
      ]),
    );
    for (const [selector, start] of [
      ['.exh-preview-hint', 0.67],
      ['.exh-preview-info', 0.74],
      ['.exh-preview-controls', 0.69],
    ]) {
      openingMotion.push(
        play(preview.querySelector(selector), [
          { offset: 0, opacity: 0, transform: 'translateY(8px)' },
          { offset: start, opacity: 0, transform: 'translateY(8px)', easing: ease },
          { offset: 1, opacity: 1, transform: 'translateY(0)' },
        ]),
      );
    }
  }
  function openPreview(index, card) {
    if (preview.open) return;
    opened = cases[index];
    invoker = card;
    closing = false;
    preview.querySelector('h2').textContent = opened.title;
    preview.querySelector('.exh-preview-note').textContent = opened.note;
    previewStage.replaceChildren(
      ...opened.media.map(([, caption, width, height], i) => {
        const picture = img(mediaURL(opened, i), caption);
        picture.width = width;
        picture.height = height;
        picture.style.setProperty('--plate-ratio', width / height);
        picture.loading = i < 3 ? 'eager' : 'lazy';
        return picture;
      }),
    );
    const cardScrollY = window.scrollY;
    preview.showModal();
    measureRail();
    showMedia(0, true);
    close.focus({ preventScroll: true });
    unfold(card);
    // Cancel WebKit's pending focus scroll before it can advance the card behind the dialog.
    window.scrollTo({ top: cardScrollY, behavior: 'instant' });
  }
  function closePreview() {
    if (!preview.open || closing) return;
    closing = true;
    stopDrag();
    if (motion.matches || openingMotion.length === 0) {
      preview.close();
      return;
    }
    for (const anim of openingMotion) {
      anim.playbackRate = -1.65;
      anim.play();
    }
    openingMotion[0].finished.then(
      () => {
        if (closing && preview.open) preview.close();
      },
      () => {},
    );
  }
  close.addEventListener('click', closePreview);
  preview.addEventListener('cancel', (event) => {
    event.preventDefault();
    closePreview();
  });
  preview.addEventListener('click', (event) => {
    if (event.target === preview || event.target.classList.contains('exh-fog')) closePreview();
  });
  preview.addEventListener('close', () => {
    for (const anim of openingMotion) anim.cancel();
    openingMotion = [];
    cancelAnimationFrame(railRead);
    railRead = 0;
    stopDrag();
    opened = null;
    mediaIndex = -1;
    scrollTarget = null;
    closing = false;
    previewStage.replaceChildren();
    invoker?.focus({ preventScroll: true });
    invoker = null;
  });
  addEventListener('pageshow', (event) => {
    if (event.persisted && preview.open) preview.close();
  });
  motion.addEventListener('change', () => {
    if (!motion.matches) return;
    for (const anim of openingMotion) anim.cancel();
    openingMotion = [];
    if (closing && preview.open) preview.close();
  });
  previousImage.addEventListener('click', () => showMedia(mediaIndex - 1));
  nextImage.addEventListener('click', () => showMedia(mediaIndex + 1));
  preview.addEventListener('keydown', (event) => {
    if (!opened || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = {
      ArrowLeft: mediaIndex - 1,
      ArrowRight: mediaIndex + 1,
      Home: 0,
      End: opened.media.length - 1,
    }[event.key];
    if (typeof target !== 'number') return;
    event.preventDefault();
    showMedia(target);
  });

  // Cards enter from the right, touch down just right of centre and bank upward
  // on the way out. Native scroll sets their place on the arc in either direction.
  function entryDistance() {
    return portraitCards.matches ? 0.42 : 0.95;
  }
  function runwayOffset(index) {
    const lead = entryDistance();
    const fraction = endOfCards * (index + lead) / (cards.length - 1 + lead);
    return fraction * (runway.offsetHeight - stage.clientHeight);
  }
  // Native #works navigation lands on the first card. Scrolling down by hand
  // still shows its entrance. Keep the same geometry for return links and arrows.
  function placeAnchor() {
    const offset = motion.matches ? 0 : runwayOffset(0);
    works.style.scrollMarginTop = 'calc(-1 * var(--mast) - ' + offset + 'px)';
  }
  placeAnchor();
  new ResizeObserver(placeAnchor).observe(runway);
  let lastFrame = 0,
    lastTravel = null,
    trailingRoll = 0;
  let queued = 0,
    inRange = true;

  function layout(immediate = false) {
    if (preview.open) return;
    if (motion.matches) {
      stepper.inert = topLinks.inert = false;
      cards.forEach((card) => {
        card.tabIndex = 0;
        card.inert = false;
      });
      return;
    }

    const bounds = runway.getBoundingClientRect();
    const height = stage.clientHeight,
      width = stage.clientWidth,
      cardHeight = cards[0].offsetHeight;
    const p = clamp(-bounds.top / Math.max(1, bounds.height - height), 0, 1);
    const lead = entryDistance(),
      last = cards.length - 1;
    const travel = clamp(p / endOfCards, 0, 1) * (last + lead) - lead;
    selectedCase = clamp(Math.round(travel), 0, last);

    // A little rotational follow-through after fast input. Stop repainting at rest.
    const now = performance.now();
    const dt = clamp((now - lastFrame) / 1000, 0.001, 0.09);
    const change = lastTravel === null ? 0 : travel - lastTravel;
    const reset =
      immediate || lastTravel === null || Math.abs(change) > 0.9 || now - lastFrame > 220;
    const velocity = clamp(change / dt, -8, 8);
    trailingRoll = reset
      ? 0
      : trailingRoll + (velocity * 0.6 - trailingRoll) * (1 - Math.exp(-dt * 14));
    lastFrame = now;
    lastTravel = travel;

    const fade = clamp((p - 0.88) / 0.12, 0, 1);
    const shade = Math.round(237 - 221 * fade);
    stage.style.setProperty('--exh-stage-shade', `rgb(${shade},${shade},${shade})`);
    stage.style.setProperty('--exh-stage-ink', fade > 0.55 ? '#efefed' : '#121212');
    const narrow = portraitCards.matches;
    const compact = height <= 520;
    const spacing = narrow ? Math.min(width * 0.82, 360) : width * 0.36;
    const impactX = narrow ? 0.53 : 0.61;
    const floor = narrow ? 0.54 : compact ? 0.55 : Math.min(0.69, 0.84 - (0.38 * cardHeight) / height);
    const rotationScale = narrow ? 0.73 : compact ? 0.78 : 1;
    stage.style.setProperty('--exh-controls', String(1 - Math.min(1, fade * 2.4)));
    stepper.inert = topLinks.inert = fade > 0.41;

    cards.forEach((card, index) => {
      const d = index - travel;
      const x = d * spacing - fade * width * 0.8;
      const fromImpact = x / width + 0.5 - impactX;
      const exiting = fromImpact < 0;
      const span = exiting ? 0.6 : 0.55;
      const distance = Math.min(Math.abs(fromImpact) / span, 1.28);
      // A rounded touchdown between two parabolic flights gives the reversal its bounce.
      const rounded = (Math.sqrt(distance * distance + 0.0025) - 0.05) / 0.95;
      const flight = rounded * (2 - rounded);
      const rise = narrow ? (exiting ? 0.22 : 0.14) : exiting ? 0.28 : 0.16;
      const y = (floor - rise * flight - 0.5) * height;
      const liftAngle = exiting ? outgoingRoll[index] : -landingRoll[index] * 1.8;
      const angle =
        (landingRoll[index] +
          (liftAngle - landingRoll[index]) * Math.min(distance, 1) +
          trailingRoll) *
        rotationScale;

      card.style.setProperty('--exh-x', `${x.toFixed(2)}px`);
      card.style.setProperty('--exh-y', `${y.toFixed(2)}px`);
      card.style.setProperty('--exh-angle', `${angle.toFixed(2)}deg`);
      card.style.zIndex = String(12 - Math.min(11, Math.round(Math.abs(d))));
      card.style.visibility = Math.abs(d) > 2.85 ? 'hidden' : 'visible';
      card.inert = Math.abs(d) > 2.85 || fade > 0.82;
      card.tabIndex = selectedCase === index && !card.inert ? 0 : -1;
    });
    if (requestedCase !== null && Math.abs(requestedCase - travel) < 0.008) {
      if (focusOnLanding) cards[requestedCase].focus({ preventScroll: true });
      requestedCase = null;
      focusOnLanding = false;
    }
    const navigationIndex = requestedCase ?? selectedCase;
    const count = number(selectedCase + 1) + ' / ' + number(cards.length);
    if (meter.textContent !== count) meter.textContent = count;
    previousCase.disabled = navigationIndex === 0;
    nextCase.disabled = navigationIndex === last;
    if (Math.abs(trailingRoll) > 0.04) schedule();
  }

  function schedule() {
    if (!queued && inRange) {
      queued = requestAnimationFrame(() => {
        queued = 0;
        layout();
      });
    }
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        inRange = entry.isIntersecting;
        if (inRange) schedule();
      },
      { rootMargin: '100% 0px' },
    );
    observer.observe(runway);
  }

  function cancelStep() {
    if (requestedCase === null) return;
    requestedCase = null;
    focusOnLanding = false;
    window.scrollTo({ top: scrollY, behavior: 'instant' });
    schedule();
  }
  function jump(index, focusCard = false, immediate = false) {
    const last = cards.length - 1,
      target = clamp(index, 0, last);
    if (motion.matches) {
      cards[target].scrollIntoView({ block: 'center', behavior: 'instant' });
      if (focusCard) cards[target].focus({ preventScroll: true });
      return;
    }
    requestedCase = target;
    focusOnLanding = focusCard;
    const y = scrollY + runway.getBoundingClientRect().top + runwayOffset(target);
    window.scrollTo({ top: y, behavior: immediate ? 'instant' : 'smooth' });
    layout(immediate);
  }
  const step = (direction, focusCard = false) =>
    jump((requestedCase ?? selectedCase) + direction, focusCard);
  previousCase.addEventListener('click', () => step(-1));
  nextCase.addEventListener('click', () => step(1));
  trail.addEventListener('keydown', (event) => {
    const focused = cards.indexOf(event.target);
    if (focused >= 0 && ['ArrowRight', 'ArrowLeft'].includes(event.key)) {
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      if (motion.matches) jump(focused + direction, true);
      else step(direction, true);
    }
  });
  document.addEventListener('portfolio:locate-card', (event) => {
    const index = cases.findIndex((project) => project.id === event.detail?.id);
    if (index >= 0) jump(index, event.detail.focus === true, true);
  });
  addEventListener('wheel', cancelStep, { passive: true });
  addEventListener('touchstart', cancelStep, { passive: true });
  addEventListener('keydown', (event) => {
    if (['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'].includes(event.key))
      cancelStep();
  });
  preview.addEventListener('close', schedule);
  function swipe(element, action) {
    let touch;
    element.addEventListener(
      'touchstart',
      (event) => {
        const t = event.touches[0];
        touch = event.touches.length === 1 ? [t.clientX, t.clientY] : null;
      },
      { passive: true },
    );
    element.addEventListener(
      'touchcancel',
      () => {
        touch = null;
      },
      { passive: true },
    );
    element.addEventListener(
      'touchend',
      (event) => {
        if (!touch) return;
        const t = event.changedTouches[0],
          dx = t.clientX - touch[0],
          dy = t.clientY - touch[1];
        touch = null;
        if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) action(dx < 0 ? 1 : -1);
      },
      { passive: true },
    );
  }
  swipe(trail, (direction) => {
    if (!motion.matches) {
      blockingTap = performance.now() + 450;
      step(direction);
    }
  });
  // The modal strip uses native, unconstrained horizontal touch scrolling.
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  addEventListener('pageshow', schedule);
  motion.addEventListener('change', () => {
    cancelStep();
    lastTravel = null;
    trailingRoll = 0;
    placeAnchor();
    layout(true);
  });
  layout();
  contact.classList.add('exh-contact');
  contact.setAttribute('aria-labelledby', 'exh-contact-title');
  contact.innerHTML = `<canvas class="liquid" aria-hidden="true"></canvas>
    <div class="exh-contact-head"><h2 id="exh-contact-title">联系方式</h2><a href="mailto:18987015978@163.com">18987015978@163.com ↗</a></div>
    <div class="exh-folders"><a href="book.html" class="exh-folder exh-folder-book" draggable="false"><span class="exh-folder-shape" aria-hidden="true"></span><span>作品原册</span></a><button type="button" class="exh-folder exh-party"><span class="exh-folder-shape" aria-hidden="true"></span><span>Party!</span></button></div>
    <div class="exh-paper" aria-hidden="true"></div><p class="exh-party-status" role="status"></p>
    <a class="exh-back" href="#top" aria-label="返回顶部"><span>↑</span><small>返回顶部</small></a>
    <div class="exh-contact-base"><a class="exh-contact-type" href="mailto:18987015978@163.com" aria-label="通过电子邮件联系尚可" lang="en"><svg viewBox="0 0 584.5827 62.9403" focusable="false"><title>GET IN TOUCH</title><use href="#art-get-in-touch"/></svg></a><div class="exh-credit"><span>设计作品 / 尚可</span><span lang="en">Visual Communication</span></div></div>`;
  contact.querySelector('.exh-back').addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const top = document.getElementById('top');
    if (top && !top.hasAttribute('tabindex')) top.setAttribute('tabindex', '-1');
    top?.focus({ preventScroll: true });
    const url = new URL(location.href);
    url.searchParams.delete('work');
    url.hash = 'top';
    try {
      history.replaceState(history.state, '', url.href);
    } catch {}
    window.scrollTo({ top: 0, behavior: motion.matches ? 'instant' : 'smooth' });
  });
  const paper = contact.querySelector('.exh-paper');
  const party = contact.querySelector('.exh-party');
  const status = contact.querySelector('.exh-party-status');
  let clearPaper = 0;
  function celebrate() {
    clearTimeout(clearPaper);
    paper.replaceChildren();
    const bounds = contact.getBoundingClientRect(),
      start = party.getBoundingClientRect();
    const sx = start.x + start.width / 2 - bounds.x,
      sy = start.y + start.height / 2 - bounds.y;
    const reduced = motion.matches || !Element.prototype.animate;
    const total = cases.length * (reduced ? 2 : 7);
    for (let i = 0; i < total; i++) {
      const bit = make('i');
      bit.style.color = cases[i % cases.length].color;
      bit.style.width = 5 + (i % 6) * 1.6 + 'px';
      bit.style.height = 9 + (i % 7) * 2 + 'px';
      const ax = (Math.random() - 0.5) * bounds.width * 1.1;
      const ay = Math.random() * bounds.height * 0.45 + 35;
      bit.style.left = (reduced ? Math.random() * bounds.width : sx) + 'px';
      bit.style.top = (reduced ? Math.random() * bounds.height : sy) + 'px';
      paper.append(bit);
      if (!reduced) {
        const rotation = (i % 2 ? 1 : -1) * (75 + Math.random() * 340);
        bit.animate(
          [
            { transform: 'translate(0,0) rotate(0deg)', opacity: 0 },
            { offset: 0.08, opacity: 1 },
            {
              offset: 0.32,
              transform: `translate(${ax * 0.46}px,${-ay}px) rotate(${rotation * 0.4}deg)`,
              opacity: 1,
            },
            {
              transform: `translate(${ax}px,${bounds.height - sy + 35}px) rotate(${rotation}deg)`,
              opacity: 0,
            },
          ],
          { duration: 1250 + Math.random() * 1050, easing: 'linear', fill: 'forwards' },
        );
      } else bit.style.transform = `rotate(${i * 17}deg)`;
    }
    status.textContent = `${cases.length} 款封面的颜色已散开。`;
    clearPaper = setTimeout(() => {
      paper.replaceChildren();
      status.textContent = '';
    }, 2500);
  }
  party.addEventListener('click', celebrate);
  const bookFolder = contact.querySelector('.exh-folder-book');
  const fileDialog = make('dialog', 'exh-file-dialog');
  fileDialog.setAttribute('aria-labelledby', 'exh-file-name');
  fileDialog.innerHTML = `<div class="exh-file-content">
    <div class="exh-file-bar"><span id="exh-file-name">作品原册</span><button type="button" aria-label="关闭文件夹">×</button></div>
    <p>55 页 · 11.1 MB</p>
    <a href="book.html">打开原册 ↗</a>
    <a href="assets/original/东华大学 尚可 作品集.pdf" download="东华大学 尚可 作品集.pdf">下载 PDF ↓</a>
  </div>`;
  document.body.append(fileDialog);
  bookFolder.setAttribute('aria-haspopup', 'dialog');
  bookFolder.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    fileDialog.showModal();
  });
  fileDialog.querySelector('button').addEventListener('click', () => fileDialog.close());
  fileDialog.addEventListener('click', (event) => {
    if (event.target === fileDialog) fileDialog.close();
  });
  fileDialog.addEventListener('close', () => bookFolder.focus({ preventScroll: true }));
  contact.querySelectorAll('.exh-folder').forEach((folder) => {
    let pointer = null,
      startX = 0,
      startY = 0,
      dx = 0,
      dy = 0,
      previousX = 0,
      previousY = 0,
      moved = false,
      suppress = 0;
    folder.addEventListener('pointerdown', (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      suppress = 0;
      pointer = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      previousX = dx;
      previousY = dy;
      moved = false;
      folder.setPointerCapture(pointer);
    });
    folder.addEventListener('pointermove', (event) => {
      if (pointer !== event.pointerId) return;
      const x = event.clientX - startX,
        y = event.clientY - startY;
      if (!moved && Math.hypot(x, y) < 6) return;
      moved = true;
      if (!folder.hasPointerCapture(pointer)) folder.setPointerCapture(pointer);
      const parent = contact.getBoundingClientRect(),
        rect = folder.getBoundingClientRect();
      dx = clamp(
        previousX + x,
        dx + parent.left + 3 - rect.left,
        dx + parent.right - rect.right - 3,
      );
      dy = clamp(
        previousY + y,
        dy + parent.top + 3 - rect.top,
        dy + parent.bottom - rect.bottom - 3,
      );
      folder.style.setProperty('--exh-drag-x', dx + 'px');
      folder.style.setProperty('--exh-drag-y', dy + 'px');
    });
    function end(event) {
      if (pointer !== event.pointerId) return;
      if (moved) suppress = performance.now() + 400;
      if (folder.hasPointerCapture(pointer)) folder.releasePointerCapture(pointer);
      pointer = null;
    }
    folder.addEventListener('pointerup', end);
    folder.addEventListener('pointercancel', end);
    folder.addEventListener('lostpointercapture', end);
    new ResizeObserver(() => {
      if (pointer !== null || (!dx && !dy)) return;
      const parent = contact.getBoundingClientRect();
      const rect = folder.getBoundingClientRect();
      if (rect.left >= parent.left && rect.right <= parent.right &&
          rect.top >= parent.top && rect.bottom <= parent.bottom) return;
      dx = dy = 0;
      folder.style.removeProperty('--exh-drag-x');
      folder.style.removeProperty('--exh-drag-y');
    }).observe(contact);
    folder.addEventListener(
      'click',
      (event) => {
        if (event.detail && performance.now() < suppress) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      },
      true,
    );
  });
})();
