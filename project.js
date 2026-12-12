(() => {
  const catalogs = {
    tongling: {
      opening: ['gift-open', 'lid', 'earrings', 'hu-illustration', 'worn-pin', 'tote'],
      groups: [
        ['从器足找到一笔', 'study', ['jue', 'stroke', 'type-final']],
        ['龙首、凤鸟与双鱼', 'series', ['earrings', 'hairpin', 'mirror']],
        ['盒面上的山河', 'panorama', ['lid']],
        ['插画与伞面', 'diptych', ['hu-illustration', 'umbrella']],
      ],
    },
    lace: {
      opening: [
        'facade',
        'fashion-black',
        'shoe-gh',
        'word-list',
        'fashion-runway',
        'sneaker-field',
      ],
      groups: [
        ['球鞋与穿带路径', 'study', ['sneaker-field', 'shoe-gh', 'shoe-wx']],
        ['穿成一套字母', 'diptych', ['caps', 'lower']],
        ['街头字样', 'series', ['fashion-black', 'coffee-poster', 'fashion-runway']],
      ],
      interactive: { after: 1, id: 'specimen', label: '字形试排' },
    },
    coffee: {
      opening: ['street', 'poster-type', 'cup-family', 'poster-tower', 'mark', 'chairs'],
      groups: [
        ['从一枚标志到连续纹样', 'study', ['mark', 'loop', 'tile-flower']],
        ['三张上海咖啡海报', 'series', ['poster-cup', 'poster-type', 'poster-tower']],
        ['两只纸杯', 'diptych', ['cup-mark', 'cup-pattern']],
      ],
    },
    horse: {
      opening: [
        'trio-in-sunlight',
        'fu-horse',
        'blue-hinge',
        'green-insert',
        'bag-light',
        'cards-red',
      ],
      groups: [
        ['福、禄、寿', 'series', ['fu-horse', 'lu-horse', 'shou-horse']],
        ['礼盒的内与外', 'offset', ['blue-shell', 'green-insert']],
        ['从礼卡延伸到提袋', 'study', ['bag-light', 'cards-red', 'packet-red']],
      ],
      interactive: { after: 0, id: 'comparison', label: '三款礼盒对读' },
    },
    zoo: {
      opening: [
        'onsite-junction',
        'study-panda',
        'cow-hanging',
        'onsite-ape',
        'flower-pole',
        'route-map',
      ],
      groups: [
        ['从动物形态取形', 'offset', ['study-panda', 'atlas-walking']],
        ['园路上的信息', 'study', ['onsite-ape', 'cow-hanging', 'flower-pole']],
        ['全园路线', 'panorama', ['route-map']],
      ],
    },
    archive: {
      opening: [
        'fan-object',
        'gallery-red',
        'city-shanghai',
        'jinping-totes',
        'motto-plaid',
        'sketch-window',
      ],
      groups: [
        ['简韵与白玉兰', 'offset', ['jian-bottles', 'magnolia-family']],
        ['两座城，两张海报', 'diptych', ['city-shanghai', 'city-nanjing']],
        ['锦屏里的街与物', 'study', ['jinping-building', 'jinping-totes', 'jinping-tape']],
        ['织纹、人物与素描', 'series', ['motto-plaid', 'fan-frontal', 'sketch-window']],
      ],
    },
  };

  const get = (id) => document.getElementById(id);
  const number = (value) => String(value).padStart(2, '0');
  function make(tag, className = '', value = '') {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value) element.textContent = value;
    return element;
  }
  const projects = window.orderedWorks;
  const id = new URLSearchParams(location.search).get('id') || 'tongling';
  const project = projects.find((item) => item.id === id);
  const plan = catalogs[id];
  function fail() {
    get('failure').hidden = false;
  }
  // Old bookmarks should never attempt to load a removed edition.
  if (!project || !plan) return location.replace('index.html#works');

  const script = make('script');
  script.src = 'editions/' + id + '.js';
  script.addEventListener('load', () => {
    const edition = window.EDITIONS?.[id];
    if (edition) render(edition);
    else fail();
  });
  script.addEventListener('error', fail);
  document.head.append(script);

  function render(edition) {
    document.title = project.title + ' · 尚可作品集';
    document.body.dataset.project = id;
    const all = edition.chapters.flatMap((chapter) => chapter.figures);
    const byName = new Map(
      all.map((figure) => [figure.src.split('/').pop().split('.')[0], figure]),
    );
    const heroName = edition.hero.src.split('/').pop().split('.')[0];
    if (!byName.has(heroName)) {
      byName.set(heroName, {
        ...edition.hero,
        caption: edition.hero.caption || project.title + ' · 主视觉',
      });
    }
    const groupPlates = plan.groups.map((group) => group[2].map((name) => byName.get(name)));
    const featured = groupPlates.flat();
    const signature = {
      src: 'assets/signatures/' + id + '.webp',
      alt: project.title + '的原作封面',
      caption: '原作封面',
      source: '封面.ai',
      width: 1753,
      height: 890,
    };
    const entry = new URLSearchParams(location.search).get('plate');
    const chosen = byName.get(entry) || (entry === 'signature' ? signature : null);
    const opening = plan.opening.map((name) => byName.get(name));
    const show = [...new Set([chosen, ...opening, signature].filter(Boolean))];
    for (const link of document.querySelectorAll('[data-return-to-works]'))
      link.href = 'index.html?work=' + encodeURIComponent(id) + '#works';
    const part = 'Part ' + number(projects.indexOf(project) + 1);
    get('part-label').textContent = part + ' / ' + project.category;
    get('case-title').textContent = project.title;
    get('case-en').textContent = project.en;
    get('local-title').textContent = project.title;
    get('show-intro').textContent = project.summary;
    get('archive-count').textContent = all.length + ' 张';
    get('archive-lead').append(make('p', '', edition.lead), make('p', '', edition.note));

    const jump = get('jump');
    const destinations = [];
    function addDestination(anchor, label) {
      destinations.push(anchor);
      jump.add(new Option(label, anchor.id));
    }
    function galleryPlate(figure, collection) {
      const item = make('figure', 'plate');
      const reader = make('button', 'plate-open');
      reader.type = 'button';
      reader.setAttribute('aria-label', '放大图稿，' + figure.caption);
      reader.addEventListener('click', () =>
        window.openPlateViewer(collection, collection.indexOf(figure), reader),
      );
      const image = make('img');
      image.src = figure.src;
      image.alt = figure.alt || figure.caption;
      image.width = figure.width;
      image.height = figure.height;
      image.loading = 'lazy';
      image.decoding = 'async';
      const zoom = make('span', 'zoom-mark', '＋');
      zoom.setAttribute('aria-hidden', 'true');
      reader.append(image, zoom);
      item.append(reader, make('figcaption', '', figure.caption));
      return item;
    }

    for (const [index, [title, layout]] of plan.groups.entries()) {
      const spread = make('section', 'spread spread-' + layout);
      spread.id = 'selection-' + number(index + 1);
      const head = make('div', 'spread-head exhibit-width');
      const heading = make('h2', '', title);
      heading.id = spread.id + '-title';
      spread.setAttribute('aria-labelledby', heading.id);
      head.append(heading);
      const gallery = make('div', 'spread-gallery exhibit-width');
      const plates = groupPlates[index];
      plates.forEach((figure) => gallery.append(galleryPlate(figure, featured)));
      if (layout === 'series') {
        const controls = make('div', 'rail-controls');
        for (const [direction, arrow] of [
          [-1, '←'],
          [1, '→'],
        ]) {
          const button = make('button', '', arrow);
          button.type = 'button';
          button.setAttribute('aria-label', direction < 0 ? '上一幅' : '下一幅');
          button.addEventListener('click', () => {
            const step = gallery.children[1].offsetLeft - gallery.children[0].offsetLeft;
            const destination = Math.round(gallery.scrollLeft / step) + direction;
            gallery.scrollTo({
              left: Math.max(0, destination) * step,
              behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
                ? 'instant'
                : 'smooth',
            });
          });
          controls.append(button);
        }
        const updateControls = () => {
          controls.firstElementChild.disabled = gallery.scrollLeft <= 1;
          controls.lastElementChild.disabled =
            gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 2;
        };
        gallery.addEventListener('scroll', updateControls, { passive: true });
        if ('ResizeObserver' in window) new ResizeObserver(updateControls).observe(gallery);
        head.append(controls);
      }
      spread.append(head, gallery);
      get('selections').append(spread);
      addDestination(spread, title);
      if (plan.interactive?.after === index) {
        const study = make('section', 'interactive-study');
        study.id = plan.interactive.id;
        get('selections').append(study);
        if (study.id === 'specimen') window.mountSpecimen(study, edition);
        else window.mountComparison(study, id, edition);
        addDestination(study, plan.interactive.label);
      }
    }

    addDestination(get('archive'), '全部图稿');
    for (const [index, chapter] of edition.chapters.entries()) {
      const details = make('details', 'chapter');
      details.id = 'chapter-' + number(index + 1);
      const summary = make('summary');
      summary.id = details.id + '-title';
      summary.append(
        make('span', '', chapter.title),
        make('small', '', chapter.figures.length + ' 张'),
      );
      const content = make('div', 'chapter-content');
      content.append(make('p', 'chapter-analysis', chapter.body));
      const plates = make('div', 'chapter-plates');
      content.append(plates);
      details.append(summary, content);
      details.addEventListener('toggle', () => {
        if (details.open && !plates.childElementCount)
          chapter.figures.forEach((figure) => plates.append(galleryPlate(figure, all)));
      });
      get('chapter-list').append(details);
      addDestination(details, chapter.title);
    }

    const originals = project.slides.map((s) => ({
      ...s,
      alt: s.title,
      caption: s.title,
      source: part + ' · 项目原稿',
    }));
    get('board-count').textContent = originals.length + ' 张';
    const originalSection = document.querySelector('.originals');
    originalSection.id = 'originals';
    addDestination(originalSection, '项目原稿');
    const boardList = get('board-list');
    for (const [index, plate] of originals.entries()) {
      const btn = make('button', 'board-link');
      btn.type = 'button';
      btn.append(make('span', '', number(index + 1)), document.createTextNode(plate.caption));
      btn.addEventListener('click', () => window.openPlateViewer(originals, index, btn));
      boardList.append(btn);
    }

    const next = projects[(projects.indexOf(project) + 1) % projects.length];
    get('next-title').textContent = next.title;
    get('next-project').href = 'project.html?id=' + next.id;
    function anchorTo(target, behavior) {
      if (!target) return;
      const details = target.closest('details');
      if (details) details.open = true;
      requestAnimationFrame(() => target.scrollIntoView({ block: 'start', behavior }));
    }
    jump.addEventListener('change', () => {
      history.replaceState(history.state, '', '#' + jump.value);
      anchorTo(get(jump.value), 'auto');
    });

    let pending = false;
    function syncJump() {
      pending = false;
      const limit =
        document.querySelector('.chapternav').offsetHeight + Math.min(innerHeight * 0.18, 115);
      let active = destinations[0];
      for (const item of destinations) {
        if (item.getBoundingClientRect().top > limit) break;
        if (item.tagName !== 'DETAILS' || item.open) active = item;
      }
      if (document.activeElement !== jump) jump.value = active.id;
    }
    addEventListener(
      'scroll',
      () => {
        if (!pending) {
          pending = true;
          requestAnimationFrame(syncJump);
        }
      },
      { passive: true },
    );

    get('case').hidden = false;
    window.mountDetailMotion({
      edition,
      featured,
      show,
      signature,
      destinations,
      groupPlates,
      next,
      get,
      anchorTo,
    });
    function restoreAnchor() {
      let anchor;
      try {
        anchor = decodeURIComponent(location.hash.slice(1));
      } catch {
        return;
      }
      if (anchor) anchorTo(get(anchor), 'instant');
    }
    restoreAnchor();
    document.dispatchEvent(new Event('portfolio:case-ready'));
    // Let native in-page links keep their smooth scroll and keyboard focus.
    // Only closed accordions need expanding before the browser can show their contents.
    addEventListener('hashchange', () => {
      const target = get(location.hash.slice(1));
      if (target?.closest('details:not([open])')) anchorTo(target, 'auto');
    });
  }
})();
