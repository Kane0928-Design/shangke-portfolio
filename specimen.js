(() => {
  let instance = 0;

  window.mountSpecimen = (container, edition) => {
    const specimen = edition?.specimen;
    if (!container || !specimen?.glyphs?.length) return;

    const glyphs = new Map(specimen.glyphs.map(({ char, src }) => [char, src]));
    const id = 'lace-proof-' + ++instance;
    const section = document.createElement('section');
    section.className = 'lace-proof';
    section.setAttribute('aria-labelledby', id + '-title');
    section.style.setProperty('--proof-paper', specimen.bg);
    section.style.setProperty('--proof-ink', specimen.ink);
    section.innerHTML = `
      <div class="lace-proof-inner">
        <header class="lace-proof-head"><h2 id="${id}-title"></h2></header>
        <div class="lace-proof-stage" role="img"></div>
        <div class="lace-proof-controls">
          <div class="lace-proof-entry">
            <label for="${id}-text">试排文字</label>
            <input id="${id}-text" type="text" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="${id}-help">
            <button type="button" class="lace-proof-reset" aria-label="恢复原样" title="恢复原样">↺</button>
          </div>
          <div class="lace-proof-scale">
            <label for="${id}-size">字号</label>
            <input id="${id}-size" type="range" min="28" max="112" step="1">
            <output for="${id}-size"></output>
          </div>
        </div>
        <p class="lace-proof-status" role="status" aria-live="polite"></p>
        <details class="lace-proof-foot">
          <summary>字形说明</summary>
          <p id="${id}-help">支持英文字母、数字和空格，最多 60 个字符。</p>
          <p class="lace-proof-source"></p>
        </details>
      </div>`;

    const preview = section.querySelector('.lace-proof-stage');
    const text = section.querySelector('input[type="text"]');
    const size = section.querySelector('input[type="range"]');
    const amount = section.querySelector('output');
    const status = section.querySelector('.lace-proof-status');
    const defaultText = 'Lace Is More';
    const defaultSize = Math.max(
      28,
      Math.min(96, Math.floor((container.clientWidth || innerWidth) * 0.075)),
    );

    section.querySelector('h2').textContent = specimen.title;
    section.querySelector('.lace-proof-source').textContent = '原稿字形取自 ' + specimen.source;
    container.replaceChildren(section);

    function draw() {
      const phrase = text.value.trim();
      const missing = new Set();
      const fragment = document.createDocumentFragment();

      if (!phrase) {
        const empty = document.createElement('span');
        empty.className = 'lace-proof-empty';
        empty.textContent = '输入文字后，字样会出现在这里。';
        fragment.append(empty);
      } else {
        for (const token of phrase.match(/\s+|\S+/gu)) {
          if (/^\s/u.test(token)) {
            const gap = document.createElement('span');
            gap.className = 'lace-proof-gap';
            gap.style.setProperty('--space-count', token.length);
            fragment.append(gap);
            continue;
          }
          const word = document.createElement('span');
          word.className = 'lace-proof-word';
          for (const char of token) {
            const src = glyphs.get(char);
            if (src) {
              const glyph = document.createElement('img');
              glyph.src = src;
              glyph.alt = '';
              glyph.width = 192;
              glyph.height = 192;
              glyph.draggable = false;
              word.append(glyph);
            } else {
              const placeholder = document.createElement('span');
              placeholder.className = 'lace-proof-missing';
              placeholder.textContent = char;
              word.append(placeholder);
              missing.add(char);
            }
          }
          fragment.append(word);
        }
      }
      preview.replaceChildren(fragment);
      if (text.selectionEnd === text.value.length) preview.scrollTop = preview.scrollHeight;
      preview.setAttribute('aria-label', phrase ? '字形试排，' + phrase : '试排为空');
      const message = missing.size ? '原稿未收录的字符　' + [...missing].join('、') : '';
      if (message !== status.textContent) status.textContent = message;
    }

    function resize() {
      section.style.setProperty('--proof-size', size.value + 'px');
      amount.textContent = size.value + ' px';
      size.setAttribute('aria-valuetext', size.value + ' 像素');
    }

    function reset() {
      text.value = defaultText;
      size.value = defaultSize;
      draw();
      resize();
    }

    text.addEventListener('input', draw);
    size.addEventListener('input', resize);
    section.querySelector('button').addEventListener('click', () => {
      reset();
      text.focus({ preventScroll: true });
    });
    reset();
  };
})();
