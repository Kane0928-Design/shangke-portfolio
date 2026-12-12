(() => {
  const studies = {
    horse: {
      title: '从祝字到盒面',
      choicesLabel: '选择祝愿',
      stages: ['祝字', '骏马纹样', '天地盖成盒'],
      variants: [
        {
          label: '福',
          note: '蓝色「福」的菱形折面引出双鱼鞍纹。盒面留出整匹回首的蓝马，周围的松针向它收拢。',
          files: ['folded-fu', 'fu-horse', 'blue-shell'],
          captions: ['菱形折笔', '回首与双鱼', '全身入画'],
        },
        {
          label: '禄',
          note: '绿色「禄」的笔画相互穿插，马鞍以鹿、元宝寄托事业祝愿。盒面推近昂起的马头，让颈部跨过边缘。',
          files: ['folded-lu', 'lu-horse', 'green-lid'],
          captions: ['折角穿插', '昂首抬蹄', '马头特写'],
        },
        {
          label: '寿',
          note: '粉红「寿」字把横画层层叠起，展开的马身承载寿桃与仙鹤。盒面将单马翻转成一对，相向留出中轴。',
          files: ['folded-shou', 'shou-horse', 'red-lid'],
          captions: ['层叠横笔', '腾跃与寿桃', '镜像双马'],
        },
      ],
    },
  };

  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  let serial = 0;
  window.mountComparison = (container, projectId, edition) => {
    const study = studies[projectId];
    if (!container || !study || !edition?.chapters) return;
    const originals = new Map(
      edition.chapters.flatMap((chapter) => chapter.figures).map((figure) => [figure.src, figure]),
    );
    const variants = study.variants.map((variant) => ({
      ...variant,
      plates: variant.files.map((file) => originals.get(`assets/plates/${projectId}/${file}.webp`)),
    }));
    if (variants.some((variant) => variant.plates.some((plate) => !plate))) return;

    const id = 'package-comparison-' + ++serial;
    const frame = make('div', 'pack-compare pack-compare-' + projectId);
    const inner = make('div', 'pack-compare-inner');
    const header = make('header', 'pack-compare-header');
    const title = make('h2', '', study.title);
    title.id = id + '-title';
    container.setAttribute('aria-labelledby', title.id);
    const controls = make('div', 'pack-compare-tabs');
    controls.setAttribute('role', 'tablist');
    controls.setAttribute('aria-label', study.choicesLabel);
    const stack = make('div', 'pack-compare-stack');

    const foot = make('footer', 'pack-compare-foot');
    const details = make('details', 'pack-compare-details');
    const summary = make('summary', '', '设计说明');
    const notes = make('div', 'pack-compare-notes');
    details.append(summary, notes);
    const navigation = make('div', 'pack-compare-steps');
    navigation.setAttribute('aria-label', '浏览三个图稿');
    const previous = make('button', '', '‹');
    const next = make('button', '', '›');
    for (const [button, label] of [
      [previous, '上一个图稿'],
      [next, '下一个图稿'],
    ]) {
      button.type = 'button';
      button.setAttribute('aria-label', label);
    }
    const positionLabel = make('span');
    navigation.append(previous, positionLabel, next);
    let selectedIndex = 0;
    let stageIndex = 0;

    const panels = variants.map((variant, index) => {
      const tab = make('button', 'pack-compare-tab');
      tab.type = 'button';
      tab.id = id + '-tab-' + index;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', id + '-panel-' + index);
      tab.textContent = variant.label;
      controls.append(tab);
      const panel = make('div', 'pack-compare-panel');
      panel.id = id + '-panel-' + index;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      const figures = make('div', 'pack-compare-figures');

      variant.plates.forEach((plate, step) => {
        const figure = make('figure', 'pack-compare-figure');
        const opener = make('a', 'pack-compare-image');
        opener.href = plate.src;
        opener.setAttribute(
          'aria-label',
          '放大' + variant.label + '的' + study.stages[step] + '，' + variant.captions[step],
        );
        const image = make('img');
        image.alt = plate.alt;
        image.loading = 'lazy';
        image.decoding = 'async';
        if (plate.width && plate.height) {
          image.width = plate.width;
          image.height = plate.height;
        }
        image.src = plate.src;
        opener.append(image);
        opener.addEventListener('click', (event) => {
          if (
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey ||
            typeof window.openPlateViewer !== 'function'
          )
            return;
          event.preventDefault();
          window.openPlateViewer(variant.plates, step, opener);
        });
        const caption = make('figcaption', '', study.stages[step]);
        figure.append(opener, caption);
        figures.append(figure);
      });
      panel.append(figures);
      const note = make('p', 'pack-compare-note', variant.note);
      notes.append(note);
      figures.addEventListener(
        'scroll',
        () => {
          if (selectedIndex !== index || !figures.scrollWidth) return;
          const stride = figures.children[1].offsetLeft - figures.children[0].offsetLeft;
          if (stride <= 0) return;
          stageIndex = Math.min(2, Math.round(figures.scrollLeft / stride));
          showPosition();
        },
        { passive: true },
      );
      stack.append(panel);
      tab.addEventListener('click', () => select(index));
      tab.addEventListener('keydown', (event) => {
        const last = variants.length - 1;
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % variants.length;
        else if (event.key === 'ArrowLeft') next = (index + last) % variants.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = last;
        else return;
        event.preventDefault();
        select(next);
        panels[next].tab.focus({ preventScroll: true });
      });
      return { tab, panel, figures, note };
    });

    function showPosition() {
      positionLabel.textContent = `${stageIndex + 1} / 3`;
      previous.disabled = stageIndex === 0;
      next.disabled = stageIndex === 2;
    }

    function goToStage(target, behavior) {
      const figures = panels[selectedIndex].figures;
      const left = figures.children[target].offsetLeft - figures.children[0].offsetLeft;
      figures.scrollTo({ left, behavior });
    }

    previous.addEventListener('click', () => goToStage(Math.max(0, stageIndex - 1), 'auto'));
    next.addEventListener('click', () => goToStage(Math.min(2, stageIndex + 1), 'auto'));

    function select(index) {
      selectedIndex = index;
      panels.forEach(({ tab, panel, note }, position) => {
        const selected = index === position;
        tab.tabIndex = selected ? 0 : -1;
        tab.setAttribute('aria-selected', String(selected));
        panel.setAttribute('aria-hidden', String(!selected));
        panel.inert = !selected;
        note.setAttribute('aria-hidden', String(!selected));
      });
      goToStage(stageIndex, 'instant');
      showPosition();
    }
    select(0);
    header.append(title, controls);
    foot.append(details, navigation);
    inner.append(header, stack, foot);
    frame.append(inner);
    container.replaceChildren(frame);
  };
})();
