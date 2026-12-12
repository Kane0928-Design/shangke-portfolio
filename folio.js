(() => {
  const order = ['tongling', 'lace', 'coffee', 'horse', 'zoo', 'archive'];
  window.inPortfolioOrder = (items, getId = (item) => item.id) =>
    order.map((id) => items.find((item) => getId(item) === id));
  const projects = window.inPortfolioOrder(window.PORTFOLIO.projects);
  window.orderedWorks = projects;
  const dialog = document.createElement('dialog');
  dialog.id = 'project-index';
  dialog.className = 'drawer';
  dialog.setAttribute('aria-labelledby', 'drawer-title');
  dialog.innerHTML =
    '<div class="drawer-inner"><header><h2 id="drawer-title">项目索引</h2><button class="round" type="button" aria-label="关闭项目索引">×</button></header><nav aria-label="项目索引"><ol></ol></nav><div class="bottom"><a href="book.html">阅读原册 ↗</a><a href="index.html#about">关于尚可 ↗</a></div></div>';
  const list = dialog.querySelector('ol');
  for (const project of projects) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = 'project.html?id=' + project.id;
    if (
      location.pathname.endsWith('project.html') &&
      new URLSearchParams(location.search).get('id') === project.id
    ) {
      link.setAttribute('aria-current', 'page');
      link.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        dialog.close();
      });
    }
    const cover = document.createElement('img');
    cover.src = 'assets/signatures/' + project.id + '.webp';
    cover.alt = '';
    cover.loading = 'lazy';
    const title = document.createElement('span');
    title.textContent = project.title;
    const type = document.createElement('i');
    type.textContent = project.category;
    link.append(cover, title, type);
    item.append(link);
    list.append(item);
  }
  document.body.append(dialog);
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (
        event.clientX < bounds.left ||
        event.clientY < bounds.top ||
        event.clientX > bounds.right ||
        event.clientY > bounds.bottom
      )
        dialog.close();
    }
  });
  document.querySelectorAll('.index-trigger').forEach((button) => {
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', dialog.id);
    button.addEventListener('click', () => {
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });
  addEventListener('pageshow', (event) => {
    if (event.persisted && dialog.open) dialog.close();
  });
  // Each position is computed from native scroll. Reversing direction retraces the same frame.
  window.bindScrollScene = function (track, stage, paint) {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    function draw() {
      frame = 0;
      const rect = track.getBoundingClientRect();
      const distance = rect.height - stage.offsetHeight;
      const p =
        preference.matches || distance <= 1 ? 0 : Math.min(1, Math.max(0, -rect.top / distance));
      paint(p, preference.matches);
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue, { passive: true });
    addEventListener('pageshow', queue);
    preference.addEventListener('change', queue);
    if ('ResizeObserver' in window) new ResizeObserver(queue).observe(track);
    draw();
  };
})();
