(() => {
  'use strict';

  const vertexSource = `
    attribute vec2 position;
    attribute vec2 flowOffset;
    varying vec2 bend;
    void main() {
      bend = flowOffset;
      gl_Position = vec4(position, 0., 1.);
    }
  `;

  // Reflected light follows two broad, gently warped folds. Grain stays anchored
  // to the screen so that motion comes from the material instead of sparkling pixels.
  const fragmentSource = `
    precision highp float;
    uniform vec2 resolution;
    uniform vec2 pointer;
    uniform float elapsed;
    uniform float seed;
    uniform float travel;
    uniform bool interactive;
    varying vec2 bend;
    float grain(vec2 frag) {
      vec3 p = fract(vec3(frag.xyx) * .1031);
      p += dot(p, p.yzx + 33.33);
      return fract((p.x + p.y) * p.z);
    }
    void main() {
      vec2 uv = gl_FragCoord.xy / resolution;
      uv.y = 1. - uv.y;
      float aspect = resolution.x / resolution.y;
      // Move the coordinates used to draw the material. The gesture never
      // contributes an additional light, outline, or shape to the image.
      vec2 p = (uv - bend - .5) * vec2(clamp(aspect, .88, 1.94), 1.16);
      float t = elapsed * .115 + seed;
      p += pointer * (interactive ? 0. : .033) + vec2(.021, -.048) * travel;
      if (interactive) {
        float swell = sin(4.9*p.y - 2.4*p.x - .49*elapsed)
                    + .45*sin(3.2*p.x + 3.1*p.y + .37*elapsed);
        p += vec2(.043, -.034) * swell;
      }
      float fold = 4.75*p.x + 1.12*p.y
                 + 1.73*sin(2.7*p.y + .82*p.x + .22 + .44*sin(t))
                 + .76*sin(2.24*p.x - 3.1*p.y + .48 + .5*sin(t*.71));
      float metal = .5 + .5*cos(fold + .43*sin(t*.82));
      metal = metal*metal*(3. - 2.*metal);
      float ridge = (metal - .755) / .195;
      float shine = exp(-ridge*ridge);
      float light = .102 + .572*metal + .145*shine + .022*cos(1.7*p.x - 2.1*p.y + t*.14);
      float dust = .067*(grain(gl_FragCoord.xy)-.5) + .028*(grain(gl_FragCoord.yx+83.9)-.5);
      vec3 silver = vec3(light + .018*metal, light + .012*metal, light + .016*(1.-metal));
      gl_FragColor = vec4(silver + dust, 1.);
    }
  `;

  function createRenderer(canvas, field) {
    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!gl) return null;
    const shaders = [];
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertexSource],
      [gl.FRAGMENT_SHADER, fragmentSource],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        shaders.forEach((item) => gl.deleteShader(item));
        gl.deleteProgram(program);
        return null;
      }
      gl.attachShader(program, shader);
      shaders.push(shader);
    }
    gl.linkProgram(program);
    shaders.forEach((shader) => gl.deleteShader(shader));
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }
    gl.useProgram(program);
    let positions = new Float32Array([-1, -1, 3, -1, -1, 3]);
    let offsetBuffer, indexCount;
    if (field) {
      const { cols, rows } = field;
      positions = new Float32Array(rows * cols * 2);
      const indices = new Uint16Array((rows - 1) * (cols - 1) * 6);
      let next = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          positions[i * 2] = 2 * c / (cols - 1) - 1;
          positions[i * 2 + 1] = 1 - 2 * r / (rows - 1);
          if (r + 1 < rows && c + 1 < cols) {
            indices.set([i, i + cols, i + 1, i + 1, i + cols, i + cols + 1], next);
            next += 6;
          }
        }
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
      indexCount = indices.length;
      offsetBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, offsetBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, field.offsets, gl.DYNAMIC_DRAW);
      const flow = gl.getAttribLocation(program, 'flowOffset');
      gl.enableVertexAttribArray(flow);
      gl.vertexAttribPointer(flow, 2, gl.FLOAT, false, 0, 0);
    }
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const loc = {};
    for (const name of ['resolution', 'pointer', 'elapsed', 'seed', 'travel'])
      loc[name] = gl.getUniformLocation(program, name);
    gl.uniform1i(gl.getUniformLocation(program, 'interactive'), field ? 1 : 0);
    return (w, h, px, py, time, seed, travel) => {
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(loc.resolution, w, h);
      gl.uniform2f(loc.pointer, px, py);
      gl.uniform1f(loc.elapsed, time);
      gl.uniform1f(loc.seed, seed);
      gl.uniform1f(loc.travel, travel);
      if (field) {
        gl.bindBuffer(gl.ARRAY_BUFFER, offsetBuffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, field.offsets);
        gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
      } else gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }

  // Each node stores how far back to sample the original reflection. Both
  // renderers read this same field, including during its return to rest.
  function createFoldField() {
    const cols = 29, rows = 23;
    const offsets = new Float32Array(cols * rows * 2);
    const targets = new Float32Array(offsets.length);
    return {
      cols, rows, offsets, moving: false,
      pull(from, to, w, h, seconds) {
        const short = Math.min(w, h);
        const mx = w / short, my = h / short;
        const dx = (to.x - from.x) * mx, dy = (to.y - from.y) * my;
        const distance = Math.hypot(dx, dy);
        if (distance < .00025) return;

        const ux = dx / distance, uy = dy / distance;
        const speed = Math.min(1, distance / Math.max(.008, seconds) / 1.4);
        const along = .22 + speed * .09, across = .13 + speed * .075;
        const reach = .145 + speed * .083;
        const centerX = (from.x + to.x) * .5, centerY = (from.y + to.y) * .5;
        for (let r = 0; r < rows; r++) {
          const v = r / (rows - 1), y = (v - centerY) * my;
          for (let c = 0; c < cols; c++) {
            const u = c / (cols - 1), x = (u - centerX) * mx;
            const tangent = (x * ux + y * uy) / along;
            const normal = (y * ux - x * uy) / across;
            const radius = tangent * tangent + normal * normal;
            if (radius > 12) continue;
            const weight = 1 - Math.exp(-5.6 * Math.min(distance, .28) * Math.exp(-.5 * radius));
            const i = 2 * (r * cols + c);
            // Keep the outside edges anchored as the centre stretches.
            const aimX = ux * reach / mx * Math.min(1, 8 * Math.min(u, 1-u));
            const aimY = uy * reach / my * Math.min(1, 8 * Math.min(v, 1-v));
            targets[i] += (aimX - targets[i]) * weight;
            targets[i + 1] += (aimY - targets[i + 1]) * weight;
          }
        }
        this.moving = true;
      },
      advance(dt) {
        if (!this.moving || dt <= 0) return;
        const relax = Math.exp(-2.1 * dt), follow = 1 - Math.exp(-16 * dt);
        let peak = 0;
        for (let i = 0; i < targets.length; i++) {
          targets[i] *= relax;
          offsets[i] += (targets[i] - offsets[i]) * follow;
          peak = Math.max(peak, Math.abs(targets[i]), Math.abs(offsets[i]));
        }
        if (peak < .00012) this.reset();
      },
      reset() {
        targets.fill(0);
        offsets.fill(0);
        this.moving = false;
      },
    };
  }

  function trackStroke(stage, layer, calm, wake) {
    let previous = null;
    const reset = () => { previous = null; };
    stage.addEventListener('pointermove', (event) => {
      if (calm.matches || event.pointerType === 'touch' || !layer.onScreen) {
        reset();
        return;
      }
      const box = stage.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      const curtain = Number(stage.style.getPropertyValue('--curtain'));
      const floor = Number(stage.style.getPropertyValue('--floor'));
      if (y < curtain || y > (1 - floor) * 1.02) {
        reset();
        return;
      }
      const now = performance.now() / 1000;
      const current = { x, y, at: now, id: event.pointerId };
      if (previous && previous.id === current.id && now - previous.at < .55) {
        layer.field.pull(previous, current, box.width, box.height, now - previous.at);
        wake();
      }
      previous = current;
    }, { passive: true });
    stage.addEventListener('pointerleave', reset);
    stage.addEventListener('pointercancel', reset);
    window.addEventListener('blur', reset);
  }

  function enableFallback(canvas, layer) {
    layer.failed = true;
    if (!layer.field || layer.surface) return;
    // A canvas that previously owned a WebGL context cannot switch to 2D.
    const surface = document.createElement('canvas');
    surface.className = 'liquid fold-surface';
    surface.setAttribute('aria-hidden', 'true');
    layer.fallback = window.createSilverFoldFallback?.(surface);
    if (layer.fallback) {
      canvas.after(surface);
      canvas.style.visibility = 'hidden';
      layer.surface = surface;
    }
  }

  function mount() {
    const canvases = [...document.querySelectorAll('canvas.liquid')];
    if (!canvases.length) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const layers = new Map();
    let targetX = 0,
      targetY = 0,
      px = 0,
      py = 0;
    let last = 0,
      frame = 0,
      time = 0;
    function active() {
      return (
        !document.hidden &&
        !calm.matches &&
        [...layers.values()].some((layer) => layer.onScreen &&
          (!layer.failed || (layer.fallback && layer.field.moving)))
      );
    }
    function updateClock() {
      if (active() && !frame) {
        last = 0;
        frame = requestAnimationFrame(paint);
      } else if (!active() && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
      }
    }
    function paint(stamp) {
      frame = 0;
      if (!active()) return;
      const disturbed = [...layers.values()].some(layer => layer.onScreen && layer.field?.moving);
      if (!last || stamp - last >= 1000 / (disturbed ? 60 : 30) - 1) {
        const dt = last ? Math.min((stamp - last) / 1000, 0.08) : 0;
        last = stamp;
        time += dt;
        const ease = 1 - Math.exp(-4.2 * dt);
        px += (targetX - px) * ease;
        py += (targetY - py) * ease;
        for (const [canvas, layer] of layers) {
          if (!layer.onScreen || (layer.failed && !layer.fallback)) continue;
          if (!layer.paint && !layer.failed) {
            try {
              layer.paint = createRenderer(canvas, layer.field);
            } catch {
              layer.paint = null;
            }
            if (!layer.paint) enableFallback(canvas, layer);
          }
          const box = canvas.getBoundingClientRect();
          if (box.width < 1 || box.height < 1) continue;
          const scale = Math.min(
            devicePixelRatio || 1,
            1.25,
            Math.sqrt(1250000 / (box.width * box.height)),
          );
          const travel = Math.max(
            -1,
            Math.min(
              1,
              (innerHeight / 2 - box.top - box.height / 2) / Math.max(innerHeight, box.height),
            ),
          );
          const w = Math.max(1, Math.round(box.width * scale));
          const h = Math.max(1, Math.round(box.height * scale));
          layer.field?.advance(dt);
          if (layer.paint) layer.paint(w, h, px, py, time, layer.seed, travel);
          else if (layer.fallback) layer.fallback(w, h, layer.field);
        }
      }
      if (active()) frame = requestAnimationFrame(paint);
    }
    function clearFold(layer) {
      layer.field?.reset();
      if (layer.surface) layer.fallback(layer.surface.width, layer.surface.height, layer.field);
    }
    const observer =
      'IntersectionObserver' in window
        ? new IntersectionObserver((entries) => {
            for (const entry of entries) {
              const layer = layers.get(entry.target);
              layer.onScreen = entry.isIntersecting;
              if (!entry.isIntersecting) clearFold(layer);
            }
            updateClock();
          })
        : null;
    canvases.forEach((canvas, i) => {
      canvas.setAttribute('aria-hidden', 'true');
      const phase = Number(canvas.dataset.phase);
      const stage = canvas.closest('.opening-screen');
      const layer = {
        onScreen: !observer,
        failed: false,
        paint: null,
        field: stage ? createFoldField() : null,
        fallback: null,
        surface: null,
        seed: Number.isFinite(phase) ? phase : i * 1.42,
      };
      layers.set(canvas, layer);
      if (stage) trackStroke(stage, layer, calm, updateClock);
      observer?.observe(canvas);
      canvas.addEventListener('webglcontextlost', (event) => {
        event.preventDefault();
        enableFallback(canvas, layer);
        layer.paint = null;
        updateClock();
      });
      canvas.addEventListener('webglcontextrestored', () => {
        canvas.style.removeProperty('visibility');
        layer.surface?.remove();
        layer.surface = null;
        layer.fallback = null;
        layer.failed = false;
        updateClock();
      });
    });
    window.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType === 'touch') return;
        targetX = (event.clientX / innerWidth) * 2 - 1;
        targetY = (event.clientY / innerHeight) * 2 - 1;
      },
      { passive: true },
    );
    window.addEventListener('blur', () => {
      targetX = 0;
      targetY = 0;
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) layers.forEach(clearFold);
      updateClock();
    });
    calm.addEventListener('change', () => {
      layers.forEach(clearFold);
      updateClock();
    });
    updateClock();
  }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
