(() => {
  'use strict';

  const textureURL = new URL('assets/motion/metal-fallback.webp', document.currentScript.src);

  // The reflected tiles give the sampling mesh room to bend at the outer edges.
  function mirroredTexture(image) {
    const tile = document.createElement('canvas');
    const w = image.naturalWidth;
    const h = image.naturalHeight;
    tile.width = 2 * w;
    tile.height = 2 * h;
    const brush = tile.getContext('2d');
    for (const flipY of [false, true]) {
      for (const flipX of [false, true]) {
        brush.setTransform(flipX ? -1 : 1, 0, 0, flipY ? -1 : 1, flipX ? 2 * w : 0, flipY ? 2 * h : 0);
        brush.drawImage(image, 0, 0);
      }
    }
    return tile;
  }

  window.createSilverFoldFallback = (canvas) => {
    const brush = canvas.getContext('2d');
    if (!brush) return null;
    const image = new Image();
    image.src = textureURL.href;
    const matrix = new DOMMatrix();
    let pattern, samples, columns, rows, painted = false;

    function fillMappedPath(origin, across, down, x, y, dx, dy, cover) {
      const sx = samples[origin];
      const sy = samples[origin + 1];
      const ux = samples[across] - sx;
      const uy = samples[across + 1] - sy;
      const vx = samples[down] - sx;
      const vy = samples[down + 1] - sy;
      const area = ux * vy - uy * vx;
      if (Math.abs(area) < 0.0001) {
        matrix.a = matrix.d = cover;
        matrix.b = matrix.c = 0;
      } else {
        matrix.a = dx * vy / area;
        matrix.c = -dx * vx / area;
        matrix.b = -dy * uy / area;
        matrix.d = dy * ux / area;
      }
      matrix.e = x - matrix.a * sx - matrix.c * sy;
      matrix.f = y - matrix.b * sx - matrix.d * sy;
      // The path is already in destination space. The transform maps the texture
      // for this fill, including in file-based WebKit views.
      brush.setTransform(matrix);
      brush.fill();
      brush.resetTransform();
    }

    return (width, height, field) => {
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        painted = false;
      }
      if (!field?.moving) {
        if (painted) brush.clearRect(0, 0, width, height);
        painted = false;
        return;
      }
      if (!image.complete || !image.naturalWidth) return;
      if (!pattern) pattern = brush.createPattern(mirroredTexture(image), 'repeat');

      const {cols, rows: rowCount, offsets} = field;
      if (!columns || columns.length !== cols || rows.length !== rowCount) {
        samples = new Float32Array(2 * cols * rowCount);
        columns = new Int32Array(cols);
        rows = new Int32Array(rowCount);
      }
      const cover = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const sourceW = width / cover;
      const sourceH = height / cover;
      const left = (image.naturalWidth - sourceW) / 2;
      const top = (image.naturalHeight - sourceH) / 2;
      brush.drawImage(image, left, top, sourceW, sourceH, 0, 0, width, height);
      painted = true;
      for (let col = 0; col < cols; col++) columns[col] = Math.round(col * width / (cols - 1));
      for (let row = 0; row < rowCount; row++) {
        rows[row] = Math.round(row * height / (rowCount - 1));
        for (let col = 0; col < cols; col++) {
          const i = 2 * (row * cols + col);
          samples[i] = left + columns[col] / cover - offsets[i] * sourceW;
          samples[i + 1] = top + rows[row] / cover - offsets[i + 1] * sourceH;
        }
      }

      brush.fillStyle = pattern;
      for (let row = 0; row < rowCount - 1; row++) {
        const y = rows[row], bottom = rows[row + 1];
        for (let col = 0; col < cols - 1; col++) {
          const a = 2 * (row * cols + col), b = a + 2;
          const c = a + 2 * cols, d = c + 2;
          if (Math.max(
            Math.abs(offsets[a]), Math.abs(offsets[b]), Math.abs(offsets[c]), Math.abs(offsets[d]),
            Math.abs(offsets[a + 1]), Math.abs(offsets[b + 1]), Math.abs(offsets[c + 1]), Math.abs(offsets[d + 1]),
          ) < 0.00015) continue;
          const x = columns[col], right = columns[col + 1];
          // Cover each whole cell first. Antialiasing on the shared diagonal mixes
          // two samples of the same fold and never opens a transparent mesh seam.
          brush.beginPath();
          brush.rect(x, y, right - x, bottom - y);
          fillMappedPath(a, b, c, x, y, right - x, bottom - y, cover);
          brush.beginPath();
          brush.moveTo(right, bottom);
          brush.lineTo(x, bottom);
          brush.lineTo(right, y);
          brush.closePath();
          fillMappedPath(d, c, b, right, bottom, x - right, y - bottom, cover);
        }
      }
    };
  };
})();
