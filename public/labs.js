const lab = document.querySelector('[data-lab]');
if (lab) {
  const slider = lab.querySelector('input');
  const output = lab.querySelector('output');
  const bars = lab.querySelector('.bars');
  const result = lab.querySelector('.lab-result');
  function row(label, fraction, value) {
    const line = document.createElement('div');
    const name = document.createElement('span');
    const track = document.createElement('i');
    const fill = document.createElement('b');
    const text = document.createElement('span');
    name.textContent = label;
    text.textContent = value;
    fill.style.width = Math.min(100, Math.abs(fraction) * 100) + '%';
    track.append(fill);
    line.append(name, track, text);
    bars.append(line);
  }
  function update() {
    const value = Number(slider.value);
    output.value = value.toLocaleString();
    bars.replaceChildren();
    if (lab.dataset.lab === 'attention') {
      const exps = [value, 1, 0].map(Math.exp);
      const sum = exps.reduce((total, score) => total + score, 0);
      const weights = exps.map(score => score / sum);
      weights.forEach((weight, index) => row('Token ' + (index + 1), weight, (weight * 100).toFixed(1) + '%'));
      result.textContent = 'Weighted output: ' + (4 * weights[0] - 2 * weights[2]).toFixed(3);
    } else if (lab.dataset.lab === 'inference') {
      row('Cache size', value / 32768, (value / 8).toLocaleString() + ' MiB');
      result.textContent = (value / 8192).toFixed(3) + ' GiB per sequence. Eight sequences use ' + (value / 1024).toFixed(2) + ' GiB.';
    } else {
      const signal = Math.sqrt(value) * 0.8;
      const noise = -Math.sqrt(1 - value) * 0.6;
      row('Signal term', signal, signal.toFixed(3));
      row('Noise term', noise, noise.toFixed(3));
      result.textContent = 'Noisy coordinate: ' + (signal + noise).toFixed(3);
    }
  }
  slider.addEventListener('input', update);
  update();
}

// --- Chapter 01 Interactive Widgets & 3D Scenes ---
(function initAIWidgets() {
  const COLORS = {
    blue: '#7699b7',
    green: '#729c81',
    purple: '#9581b4',
    gold: '#c39b62',
    red: '#bd786c',
    gray: '#8b929c'
  };

  // 1. Interactive Neuron
  document.querySelectorAll('[data-ai-widget="neuron"]').forEach(root => {
    const features = [0.9, 0.8, 0.6];
    const bias = -0.8;
    const defaults = [0.7, 0.5, 0.3];
    const weights = [...defaults];
    const sliders = [0, 1, 2].map(i => root.querySelector(`[data-slider="${i}"]`));
    const outputs = [0, 1, 2].map(i => root.querySelector(`[data-output="${i}"]`));
    const edges = [0, 1, 2].map(i => root.querySelector(`[data-edge="${i}"]`));
    const wLabels = [0, 1, 2].map(i => root.querySelector(`[data-weight-label="${i}"]`));
    const sumEl = root.querySelector('[data-sum]');
    const classEl = root.querySelector('[data-class]');
    const barEl = root.querySelector('[data-bar]');
    const resetBtn = root.querySelector('button');
    const scoreText = root.querySelector('svg g:last-of-type text:first-of-type');

    function render() {
      const sum = weights.reduce((s, w, i) => s + w * features[i], bias);
      const score = 1 / (1 + Math.exp(-sum));
      weights.forEach((w, i) => {
        if (sliders[i]) sliders[i].value = String(w);
        if (outputs[i]) outputs[i].textContent = w.toFixed(1);
        if (wLabels[i]) wLabels[i].textContent = w.toFixed(1);
        if (edges[i]) {
          edges[i].setAttribute('stroke', w >= 0 ? COLORS.green : COLORS.red);
          edges[i].setAttribute('stroke-width', String(1 + Math.abs(w) * 2));
        }
      });
      if (sumEl) sumEl.textContent = sum.toFixed(2);
      if (scoreText) scoreText.textContent = `${Math.round(score * 100)}%`;
      if (classEl) classEl.textContent = score >= 0.5 ? 'Apple' : 'Not apple';
      if (barEl) {
        barEl.style.width = `${score * 100}%`;
        barEl.style.background = score >= 0.5 ? COLORS.green : COLORS.red;
      }
    }

    sliders.forEach((sl, i) => {
      sl?.addEventListener('input', () => {
        weights[i] = Number(sl.value);
        render();
      });
    });
    resetBtn?.addEventListener('click', () => {
      weights.splice(0, 3, ...defaults);
      render();
    });
    render();
  });

  // 2. Interactive Request Pipeline
  document.querySelectorAll('[data-ai-widget="pipeline"]').forEach(root => {
    const phases = [
      { title: 'Receiving a request', desc: 'The application receives the customer’s question.', data: 'Can I get a cappuccino under ₹200?' },
      { title: 'Retrieving information', desc: 'The application queries the menu database for current information.', data: 'Cappuccino: ₹180 · Available' },
      { title: 'Constructing context', desc: 'The application combines instructions, the question and retrieved information.', data: 'Answer using the verified menu. Cappuccino costs ₹180.' },
      { title: 'Running inference', desc: 'The model processes the supplied context and generates a response.', data: 'Yes! A cappuccino costs ₹180.' },
      { title: 'Validating the response', desc: 'Application logic checks the price and availability against the menu.', data: 'Price verified · Item available' },
      { title: 'Delivering the answer', desc: 'The application displays the verified response and records operational metrics.', data: 'Yes! You can get a cappuccino for ₹180.' }
    ];
    let step = 0;
    const stages = Array.from(root.querySelectorAll('[data-stage]'));
    const counterEl = root.querySelector('[data-step-counter]');
    const titleEl = root.querySelector('[data-stage-title]');
    const descEl = root.querySelector('[data-stage-desc]');
    const dataEl = root.querySelector('[data-stage-data]');
    const buttons = root.querySelectorAll('button');
    const prevBtn = buttons[0];
    const nextBtn = buttons[1];

    function render() {
      const p = phases[step];
      if (counterEl) counterEl.textContent = `Follow the request · Step ${step + 1} of ${phases.length} (click any stage)`;
      if (titleEl) titleEl.textContent = p.title;
      if (descEl) descEl.textContent = p.desc;
      if (dataEl) dataEl.textContent = p.data;
      if (prevBtn) {
        prevBtn.disabled = step === 0;
        prevBtn.style.opacity = step === 0 ? '0.4' : '1';
        prevBtn.style.cursor = step === 0 ? 'default' : 'pointer';
      }
      if (nextBtn) nextBtn.textContent = step === phases.length - 1 ? 'Replay' : 'Next step →';

      stages.forEach((g, i) => {
        g.setAttribute('opacity', i <= step ? '1' : '0.45');
        g.style.cursor = 'pointer';
        const rect = g.querySelector('rect');
        if (rect) {
          rect.setAttribute('fill-opacity', i === step ? '0.28' : '0.11');
          rect.setAttribute('stroke-width', i === step ? '2.2' : '1');
        }
        const existingDot = g.querySelector('circle');
        if (existingDot) existingDot.style.display = i === step ? '' : 'none';
      });
    }

    stages.forEach((g, i) => {
      g.addEventListener('click', () => {
        step = i;
        render();
      });
    });
    prevBtn?.addEventListener('click', () => {
      step = Math.max(0, step - 1);
      render();
    });
    nextBtn?.addEventListener('click', () => {
      step = (step + 1) % phases.length;
      render();
    });
    render();
  });

  // 3. Interactive Context Demo
  document.querySelectorAll('[data-ai-widget="context"]').forEach(root => {
    let withContext = true;
    const buttons = root.querySelectorAll('button');
    const withoutBtn = buttons[0];
    const withBtn = buttons[1];
    const menuNode = root.querySelector('[data-menu-node]');
    const flowNode = root.querySelector('[data-context-flow]');
    const outNode = root.querySelector('[data-output-node]');
    const captionEl = root.querySelector('[data-caption]');
    const quoteEl = root.querySelector('[data-quote]');
    const explainEl = root.querySelector('[data-explain]');

    function render() {
      if (withoutBtn) {
        withoutBtn.disabled = !withContext;
        withoutBtn.style.opacity = !withContext ? '0.4' : '1';
        withoutBtn.style.cursor = !withContext ? 'default' : 'pointer';
      }
      if (withBtn) {
        withBtn.disabled = withContext;
        withBtn.style.opacity = withContext ? '0.4' : '1';
        withBtn.style.cursor = withContext ? 'default' : 'pointer';
      }
      if (menuNode) menuNode.setAttribute('opacity', withContext ? '1' : '0.22');
      if (flowNode) flowNode.style.display = withContext ? '' : 'none';
      if (outNode) {
        const rect = outNode.querySelector('rect');
        const texts = outNode.querySelectorAll('text');
        const col = withContext ? COLORS.green : COLORS.gold;
        if (rect) {
          rect.setAttribute('fill', col);
          rect.setAttribute('stroke', col);
        }
        if (texts[0]) texts[0].textContent = withContext ? '₹180' : '₹250?';
        if (texts[1]) texts[1].textContent = withContext ? 'Grounded' : 'Possible guess';
      }
      if (captionEl) captionEl.textContent = withContext ? 'Model + relevant information' : 'Model without shop-specific information';
      if (quoteEl) quoteEl.textContent = withContext ? '“A cappuccino costs ₹180.”' : '“A cappuccino might cost ₹250.”';
      if (explainEl) explainEl.textContent = withContext
        ? 'The response is grounded in the supplied menu.'
        : 'The model could generate a plausible price without knowing the actual price.';
    }

    withoutBtn?.addEventListener('click', () => { withContext = false; render(); });
    withBtn?.addEventListener('click', () => { withContext = true; render(); });
    render();
  });

  // 4. Interactive Temperature Softmax
  document.querySelectorAll('[data-ai-widget="temperature"]').forEach(root => {
    const logits = [2.5, 1.5, 0.7, 0.2];
    const slider = root.querySelector('[data-temp-slider]');
    const valEl = root.querySelector('[data-temp-val]');
    const bars = logits.map((_, i) => root.querySelector(`[data-prob-bar="${i}"]`));
    const outs = logits.map((_, i) => root.querySelector(`[data-prob-out="${i}"]`));

    function render() {
      const t = Number(slider?.value || 0.7);
      const maxL = Math.max(...logits);
      const exp = logits.map(v => Math.exp((v - maxL) / t));
      const total = exp.reduce((a, b) => a + b, 0);
      const probs = exp.map(v => v / total);
      if (valEl) valEl.textContent = t.toFixed(1);
      probs.forEach((p, i) => {
        if (bars[i]) bars[i].style.width = `${p * 100}%`;
        if (outs[i]) outs[i].textContent = `${(p * 100).toFixed(1)}%`;
      });
    }

    slider?.addEventListener('input', render);
    render();
  });

  // --- Shared 3D Orbit Camera Helper (Three.js-style drag, inertia, zoom, projection) ---
  function createOrbitScene(container, opts) {
    const { height = 340, initialYaw = -0.55, initialPitch = 0.35, initialZoom = 1 } = opts;
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:relative;border:1px solid #8884;border-radius:10px;overflow:hidden;background:radial-gradient(circle at 50% 35%, rgba(118,153,183,0.12), rgba(20,24,38,0.03) 70%);user-select:none;touch-action:none;';

    const canvas = document.createElement('canvas');
    canvas.style.cssText = `display:block;width:100%;height:${height}px;cursor:grab;`;
    wrap.appendChild(canvas);

    const hud = document.createElement('div');
    hud.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;border-top:1px solid #8883;font-family:var(--mono,monospace);font-size:12px;';
    wrap.appendChild(hud);

    const hint = document.createElement('span');
    hint.style.opacity = '0.72';
    hint.textContent = 'Drag to orbit · Scroll to zoom';
    hud.appendChild(hint);

    const controls = document.createElement('div');
    controls.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:6px;';
    hud.appendChild(controls);

    container.replaceChildren(wrap);

    const state = {
      yaw: initialYaw,
      pitch: initialPitch,
      vyaw: 0,
      vpitch: 0,
      zoom: initialZoom,
      autoRotate: true,
      dragging: false,
      lastX: 0,
      lastY: 0,
      pointerX: -9999,
      pointerY: -9999,
      hovered: null,
      selected: null
    };

    function addButton(label, onClick) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.style.cssText = 'font:inherit;color:inherit;background:transparent;border:1px solid #8886;padding:3px 8px;border-radius:5px;cursor:pointer;';
      btn.addEventListener('click', onClick);
      controls.appendChild(btn);
      return btn;
    }

    const autoBtn = addButton('Pause orbit', () => {
      state.autoRotate = !state.autoRotate;
      autoBtn.textContent = state.autoRotate ? 'Pause orbit' : 'Auto-orbit';
    });
    addButton('Reset view', () => {
      state.yaw = initialYaw;
      state.pitch = initialPitch;
      state.zoom = initialZoom;
      state.vyaw = 0;
      state.vpitch = 0;
    });

    canvas.addEventListener('pointerdown', e => {
      state.dragging = true;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      canvas.style.cursor = 'grabbing';
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', e => {
      const rect = canvas.getBoundingClientRect();
      state.pointerX = e.clientX - rect.left;
      state.pointerY = e.clientY - rect.top;
      if (!state.dragging) return;
      const dx = e.clientX - state.lastX;
      const dy = e.clientY - state.lastY;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      state.vyaw = dx * 0.008;
      state.vpitch = dy * 0.008;
      state.yaw += state.vyaw;
      state.pitch = Math.max(-1.25, Math.min(1.25, state.pitch + state.vpitch));
    });
    const endDrag = () => {
      state.dragging = false;
      canvas.style.cursor = 'grab';
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('pointerleave', () => {
      state.pointerX = -9999;
      state.pointerY = -9999;
    });
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      state.zoom = Math.max(0.6, Math.min(1.8, state.zoom - e.deltaY * 0.001));
    }, { passive: false });

    function project(x, y, z, w, h) {
      const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
      const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
      const rx = x * cy - z * sy;
      const rz = x * sy + z * cy;
      const ry = y * cp - rz * sp;
      const fz = y * sp + rz * cp;
      const dist = 620 / state.zoom;
      const scale = dist / (dist + fz);
      return { x: w / 2 + rx * scale, y: h / 2 + ry * scale, z: fz, scale };
    }

    function stepPhysics() {
      if (!state.dragging) {
        if (state.autoRotate) state.yaw += 0.0032;
        state.yaw += state.vyaw;
        state.pitch = Math.max(-1.25, Math.min(1.25, state.pitch + state.vpitch));
        state.vyaw *= 0.92;
        state.vpitch *= 0.92;
      }
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 600;
      const h = height;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      return { w, h, dpr };
    }

    return { wrap, canvas, controls, state, project, stepPhysics, resize, addButton };
  }

  // 5. Three.js-style 3D Neural Network
  document.querySelectorAll('[data-ai-widget="network3d"]').forEach(root => {
    const scene = createOrbitScene(root, { height: 330, initialYaw: -0.45, initialPitch: 0.22, initialZoom: 1.02 });
    const counts = [3, 5, 4, 2];
    const layerNames = ['Input', 'Hidden 1', 'Hidden 2', 'Output'];
    const layerColors = [COLORS.blue, COLORS.purple, COLORS.purple, COLORS.green];
    const nodes = [];
    counts.forEach((count, l) => {
      const x = (l - 1.5) * 125;
      for (let i = 0; i < count; i++) {
        const y = (i - (count - 1) / 2) * 52;
        const z = ((i % 2 === 0 ? 1 : -1) * 28) + (l === 1 || l === 2 ? Math.sin(i * 1.7) * 24 : 0);
        nodes.push({ id: `${l}-${i}`, l, i, x, y, z, color: layerColors[l], label: `${layerNames[l]} #${i + 1}` });
      }
    });

    const edges = [];
    for (let l = 0; l < counts.length - 1; l++) {
      const a = nodes.filter(n => n.l === l);
      const b = nodes.filter(n => n.l === l + 1);
      a.forEach(na => b.forEach(nb => {
        const w = ((na.i + nb.i) % 3 === 0) ? 1 : 0.45;
        edges.push({ a: na, b: nb, w });
      }));
    }

    let pulseT = 0;
    scene.addButton('Pulse signal', () => { pulseT = 0; });

    const info = document.createElement('div');
    info.style.cssText = 'padding:8px 12px;font-size:13px;border-top:1px solid #8883;opacity:0.85;';
    info.textContent = '3D neural network: 14 neurons across 4 layers. Hover any neuron or drag to rotate in 3D.';
    scene.wrap.appendChild(info);

    const ctx = scene.canvas.getContext('2d');
    function frame() {
      scene.stepPhysics();
      const { w, h, dpr } = scene.resize();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      pulseT = (pulseT + 0.012) % 3.2;
      const projNodes = nodes.map(n => ({ ...n, p: scene.project(n.x, n.y, n.z, w, h) }));
      const projMap = new Map(projNodes.map(n => [n.id, n]));

      // Hit test
      let hovered = null;
      let bestDist = 18;
      projNodes.forEach(n => {
        const d = Math.hypot(n.p.x - scene.state.pointerX, n.p.y - scene.state.pointerY);
        if (d < bestDist) { bestDist = d; hovered = n; }
      });
      if (hovered) {
        info.textContent = `${hovered.label} · Layer ${hovered.l + 1} of 4 · Connected to ${hovered.l < 3 ? counts[hovered.l + 1] : 0} downstream & ${hovered.l > 0 ? counts[hovered.l - 1] : 0} upstream neurons.`;
      }

      // Draw edges
      edges.forEach(e => {
        const pa = projMap.get(e.a.id).p;
        const pb = projMap.get(e.b.id).p;
        const activeEdge = hovered && (hovered.id === e.a.id || hovered.id === e.b.id);
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.strokeStyle = activeEdge ? COLORS.gold : (e.w > 0.8 ? COLORS.green : COLORS.gray);
        ctx.globalAlpha = activeEdge ? 0.9 : (hovered ? 0.12 : (e.w > 0.8 ? 0.42 : 0.2));
        ctx.lineWidth = activeEdge ? 2 : e.w;
        ctx.stroke();

        // Forward-pass particle
        const localT = pulseT - e.a.l;
        if (localT >= 0 && localT <= 1 && (e.w > 0.8 || activeEdge)) {
          const px = pa.x + (pb.x - pa.x) * localT;
          const py = pa.y + (pb.y - pa.y) * localT;
          ctx.beginPath();
          ctx.arc(px, py, 2.6 * ((pa.scale + pb.scale) / 2), 0, Math.PI * 2);
          ctx.fillStyle = COLORS.gold;
          ctx.globalAlpha = 0.95;
          ctx.fill();
        }
      });

      // Depth-sorted nodes
      projNodes.sort((a, b) => b.p.z - a.p.z).forEach(n => {
        const r = 11 * n.p.scale;
        const isHov = hovered && hovered.id === n.id;
        ctx.globalAlpha = 1;
        const grad = ctx.createRadialGradient(n.p.x - r * 0.3, n.p.y - r * 0.3, r * 0.15, n.p.x, n.p.y, r);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.35, n.color);
        grad.addColorStop(1, '#262b38');
        ctx.beginPath();
        ctx.arc(n.p.x, n.p.y, isHov ? r * 1.28 : r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = isHov ? 2.2 : 1;
        ctx.strokeStyle = isHov ? COLORS.gold : 'rgba(255,255,255,0.45)';
        ctx.stroke();
      });

      ctx.globalAlpha = 0.78;
      ctx.font = '11px var(--mono, monospace)';
      ctx.textAlign = 'center';
      ctx.fillStyle = getComputedStyle(root).color || '#1b1b1e';
      counts.forEach((_, l) => {
        const p = scene.project((l - 1.5) * 125, 138, 0, w, h);
        ctx.fillText(layerNames[l], p.x, p.y);
      });

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });

  // 6. Three.js-style 3D Exploded AI Engineering Stack
  document.querySelectorAll('[data-ai-widget="stack3d"]').forEach(root => {
    const stackLayers = [
      { title: 'Application', sub: 'User interface · API · Business logic', color: COLORS.blue, role: 'Delivers the product experience, enforces business rules, and presents verified results to users.' },
      { title: 'Agent orchestration', sub: 'Tools · Workflows · MCP', color: COLORS.purple, role: 'Coordinates multi-step reasoning, tool calls, permissions, and retries.' },
      { title: 'Context engineering', sub: 'Retrieval · Memory · Embeddings', color: COLORS.gold, role: 'Supplies the right instructions, live data, and conversation state at inference time.' },
      { title: 'Model', sub: 'Neural networks · Transformers', color: COLORS.green, role: 'Provides core pattern recognition and language generation from learned weights.' },
      { title: 'Inference runtime', sub: 'Scheduling · Batching · KV cache', color: COLORS.blue, role: 'Serves the model efficiently with continuous batching and KV-cache memory management.' },
      { title: 'AI compiler', sub: 'Graph optimization · Kernels', color: COLORS.purple, role: 'Fuses operations and compiles tensor graphs into fast hardware kernels.' },
      { title: 'Infrastructure', sub: 'Containers · Virtualization · Networking', color: COLORS.gray, role: 'Manages clusters, autoscaling, routing, and isolation across machines.' },
      { title: 'Hardware', sub: 'CPU · GPU · NPU · Memory', color: COLORS.red, role: 'Executes the underlying matrix multiplications and stores weights in high-bandwidth memory.' }
    ];

    const scene = createOrbitScene(root, { height: 390, initialYaw: -0.62, initialPitch: 0.42, initialZoom: 0.95 });
    let explode = 1.0;

    const explodeWrap = document.createElement('label');
    explodeWrap.style.cssText = 'display:inline-flex;align-items:center;gap:6px;';
    explodeWrap.textContent = 'Explode';
    const explodeSlider = document.createElement('input');
    explodeSlider.type = 'range';
    explodeSlider.min = '0.45';
    explodeSlider.max = '1.5';
    explodeSlider.step = '0.05';
    explodeSlider.value = '1.0';
    explodeSlider.style.width = '76px';
    explodeSlider.addEventListener('input', () => { explode = Number(explodeSlider.value); });
    explodeWrap.appendChild(explodeSlider);
    scene.controls.prepend(explodeWrap);

    const inspector = document.createElement('div');
    inspector.style.cssText = 'padding:10px 12px;font-size:13px;border-top:1px solid #8883;line-height:1.45;';
    inspector.innerHTML = '<strong>Click or hover any 3D layer</strong> — Security, evaluation, and observability span all eight layers.';
    scene.wrap.appendChild(inspector);

    const ctx = scene.canvas.getContext('2d');
    let hitPolys = [];

    scene.canvas.addEventListener('click', () => {
      if (scene.state.hovered !== null) {
        scene.state.selected = scene.state.selected === scene.state.hovered ? null : scene.state.hovered;
        const idx = scene.state.selected;
        if (idx !== null) {
          const L = stackLayers[idx];
          inspector.innerHTML = `<strong>${L.title}</strong> (${L.sub}) — ${L.role}`;
        }
      }
    });

    function hexToRgba(hex, a) {
      const n = parseInt(hex.slice(1), 16);
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
    }

    function drawPoly(pts, fill, stroke, lineWidth = 1.2) {
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
    }

    function frame() {
      scene.stepPhysics();
      const { w, h, dpr } = scene.resize();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const slabW = 115, slabD = 72, slabH = 12;
      const gap = 34 * explode;
      const startY = -((stackLayers.length - 1) * gap) / 2;

      const slabs = stackLayers.map((layer, idx) => {
        const y0 = startY + idx * gap;
        const y1 = y0 + slabH;
        const corners = [
          [-slabW, y0, -slabD], [slabW, y0, -slabD], [slabW, y0, slabD], [-slabW, y0, slabD],
          [-slabW, y1, -slabD], [slabW, y1, -slabD], [slabW, y1, slabD], [-slabW, y1, slabD]
        ].map(([x, y, z]) => scene.project(x, y, z, w, h));
        const center = scene.project(0, y0 + slabH / 2, 0, w, h);
        return { idx, layer, corners, center };
      });

      // Hit test from top-most rendered slab
      let hovered = null;
      const sortedForHit = [...slabs].sort((a, b) => a.center.z - b.center.z);
      for (const s of sortedForHit) {
        const xs = s.corners.map(c => c.x), ys = s.corners.map(c => c.y);
        if (scene.state.pointerX >= Math.min(...xs) && scene.state.pointerX <= Math.max(...xs) &&
            scene.state.pointerY >= Math.min(...ys) && scene.state.pointerY <= Math.max(...ys)) {
          hovered = s.idx;
          break;
        }
      }
      if (hovered !== scene.state.hovered) {
        scene.state.hovered = hovered;
        if (hovered !== null && scene.state.selected === null) {
          const L = stackLayers[hovered];
          inspector.innerHTML = `<strong>${L.title}</strong> (${L.sub}) — ${L.role}`;
        }
      }

      // Draw back-to-front
      slabs.sort((a, b) => b.center.z - a.center.z).forEach(({ idx, layer, corners, center }) => {
        const isActive = idx === scene.state.hovered || idx === scene.state.selected;
        const top = [corners[0], corners[1], corners[2], corners[3]];
        const faces = [
          [corners[0], corners[1], corners[5], corners[4]],
          [corners[1], corners[2], corners[6], corners[5]],
          [corners[2], corners[3], corners[7], corners[6]],
          [corners[3], corners[0], corners[4], corners[7]]
        ];
        faces.sort((a, b) => (b[0].z + b[2].z) - (a[0].z + a[2].z)).forEach(f => {
          drawPoly(f, hexToRgba(layer.color, isActive ? 0.45 : 0.24), hexToRgba(layer.color, 0.85), isActive ? 1.8 : 1);
        });
        drawPoly(top, hexToRgba(layer.color, isActive ? 0.62 : 0.38), isActive ? COLORS.gold : hexToRgba(layer.color, 0.95), isActive ? 2 : 1.1);

        ctx.fillStyle = getComputedStyle(root).color || '#1b1b1e';
        ctx.textAlign = 'center';
        ctx.font = `600 ${Math.max(10, Math.round(12 * center.scale))}px Georgia, serif`;
        ctx.fillText(layer.title, center.x, center.y - 2);
      });

      // Cross-cutting Security / Evaluation / Observability pillar
      const pTop = scene.project(slabW + 26, startY - 6, 0, w, h);
      const pBot = scene.project(slabW + 26, startY + (stackLayers.length - 1) * gap + slabH + 6, 0, w, h);
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = COLORS.red;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pTop.x, pTop.y);
      ctx.lineTo(pBot.x, pBot.y);
      ctx.stroke();
      ctx.restore();

      hitPolys = slabs;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });

  // 7. Chapter 02: 3D Six-Layer AI Engineering Stack (Printer Support Bot)
  document.querySelectorAll('[data-ai-widget="printer-stack3d"]').forEach(root => {
    const stackLayers = [
      { title: '6. Observability & evaluation', sub: 'Added 5th · Spans all layers', color: COLORS.gray, scope: 'Deep dive (Module 6)', role: 'Logs the customer message, retrieved P200 manual pages, tool calls, latency, and answer quality scores.' },
      { title: '5. Guardrails & validation', sub: 'Added 4th · Output check', color: COLORS.red, scope: 'Deep dive (Module 5)', role: 'Verifies manual citations exist, enforces JSON structure, and blocks unauthorized refund or shipping promises.' },
      { title: '4. Tools & permissions', sub: 'Added 3rd · Allowed actions', color: COLORS.purple, scope: 'Deep dive (Module 4)', role: 'Lets the bot call lookup_warranty() and create_roller_ticket() behind strict authorization rules.' },
      { title: '3. Context & retrieval (RAG)', sub: 'Added 2nd · What the model sees', color: COLORS.gold, scope: 'Deep dive (Module 3)', role: 'Searches printer product manuals and injects the P200 amber-blink troubleshooting page into the prompt.' },
      { title: '2. Prompt & instruction layer', sub: 'Added 1st · Behavior & format', color: COLORS.blue, scope: 'Deep dive (Module 2)', role: 'Sets the support-bot persona, tone, citation rules, and structured response format.' },
      { title: '1. Model & inference API', sub: 'Day 1 · Base capability', color: COLORS.green, scope: 'Named & used via API', role: 'Generates candidate responses and tool requests from a pre-trained model without modifying weights.' }
    ];

    const scene = createOrbitScene(root, { height: 370, initialYaw: -0.58, initialPitch: 0.38, initialZoom: 0.98 });
    let explode = 1.0;
    let growth = 6;

    const growthWrap = document.createElement('label');
    growthWrap.style.cssText = 'display:inline-flex;align-items:center;gap:6px;';
    growthWrap.textContent = 'Growth';
    const growthSlider = document.createElement('input');
    growthSlider.type = 'range';
    growthSlider.min = '1';
    growthSlider.max = '6';
    growthSlider.step = '1';
    growthSlider.value = '6';
    growthSlider.style.width = '68px';
    const growthOut = document.createElement('span');
    growthOut.textContent = '6/6';
    growthSlider.addEventListener('input', () => {
      growth = Number(growthSlider.value);
      growthOut.textContent = `${growth}/6`;
    });
    growthWrap.append(growthSlider, growthOut);

    const explodeWrap = document.createElement('label');
    explodeWrap.style.cssText = 'display:inline-flex;align-items:center;gap:6px;';
    explodeWrap.textContent = 'Explode';
    const explodeSlider = document.createElement('input');
    explodeSlider.type = 'range';
    explodeSlider.min = '0.5';
    explodeSlider.max = '1.45';
    explodeSlider.step = '0.05';
    explodeSlider.value = '1.0';
    explodeSlider.style.width = '68px';
    explodeSlider.addEventListener('input', () => { explode = Number(explodeSlider.value); });
    explodeWrap.appendChild(explodeSlider);

    scene.controls.prepend(growthWrap, explodeWrap);

    const inspector = document.createElement('div');
    inspector.style.cssText = 'padding:10px 12px;font-size:13px;border-top:1px solid #8883;line-height:1.45;';
    inspector.innerHTML = '<strong>Click or hover any 3D layer</strong> — Slide <em>Growth</em> (1→6) to see the order teams add layers to the printer bot.';
    scene.wrap.appendChild(inspector);

    const ctx = scene.canvas.getContext('2d');

    scene.canvas.addEventListener('click', () => {
      if (scene.state.hovered !== null) {
        scene.state.selected = scene.state.selected === scene.state.hovered ? null : scene.state.hovered;
        const idx = scene.state.selected;
        if (idx !== null) {
          const L = stackLayers[idx];
          inspector.innerHTML = `<strong>${L.title}</strong> · <em>${L.scope}</em><br>${L.role}`;
        }
      }
    });

    function hexToRgba(hex, a) {
      const n = parseInt(hex.slice(1), 16);
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
    }

    function drawPoly(pts, fill, stroke, lineWidth = 1.2) {
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
    }

    function frame() {
      scene.stepPhysics();
      const { w, h, dpr } = scene.resize();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const slabW = 124, slabD = 74, slabH = 14;
      const gap = 42 * explode;
      const startY = -((stackLayers.length - 1) * gap) / 2;

      const slabs = stackLayers.map((layer, idx) => {
        const layerNum = 6 - idx; // 1 at bottom, 6 at top
        const enabled = layerNum <= growth;
        const y0 = startY + idx * gap;
        const y1 = y0 + slabH;
        const corners = [
          [-slabW, y0, -slabD], [slabW, y0, -slabD], [slabW, y0, slabD], [-slabW, y0, slabD],
          [-slabW, y1, -slabD], [slabW, y1, -slabD], [slabW, y1, slabD], [-slabW, y1, slabD]
        ].map(([x, y, z]) => scene.project(x, y, z, w, h));
        const center = scene.project(0, y0 + slabH / 2, 0, w, h);
        return { idx, layer, enabled, corners, center };
      });

      let hovered = null;
      const sortedForHit = [...slabs].sort((a, b) => a.center.z - b.center.z);
      for (const s of sortedForHit) {
        const xs = s.corners.map(c => c.x), ys = s.corners.map(c => c.y);
        if (scene.state.pointerX >= Math.min(...xs) && scene.state.pointerX <= Math.max(...xs) &&
            scene.state.pointerY >= Math.min(...ys) && scene.state.pointerY <= Math.max(...ys)) {
          hovered = s.idx;
          break;
        }
      }
      if (hovered !== scene.state.hovered) {
        scene.state.hovered = hovered;
        if (hovered !== null && scene.state.selected === null) {
          const L = stackLayers[hovered];
          inspector.innerHTML = `<strong>${L.title}</strong> · <em>${L.scope}</em><br>${L.role}`;
        }
      }

      slabs.sort((a, b) => b.center.z - a.center.z).forEach(({ idx, layer, enabled, corners, center }) => {
        const isActive = idx === scene.state.hovered || idx === scene.state.selected;
        const alphaSide = enabled ? (isActive ? 0.48 : 0.25) : 0.06;
        const alphaTop = enabled ? (isActive ? 0.65 : 0.40) : 0.09;
        const top = [corners[0], corners[1], corners[2], corners[3]];
        const faces = [
          [corners[0], corners[1], corners[5], corners[4]],
          [corners[1], corners[2], corners[6], corners[5]],
          [corners[2], corners[3], corners[7], corners[6]],
          [corners[3], corners[0], corners[4], corners[7]]
        ];
        faces.sort((a, b) => (b[0].z + b[2].z) - (a[0].z + a[2].z)).forEach(f => {
          drawPoly(f, hexToRgba(layer.color, alphaSide), hexToRgba(layer.color, enabled ? 0.85 : 0.25), isActive ? 1.8 : 1);
        });
        drawPoly(top, hexToRgba(layer.color, alphaTop), isActive ? COLORS.gold : hexToRgba(layer.color, enabled ? 0.95 : 0.3), isActive ? 2 : 1.1);

        ctx.globalAlpha = enabled ? 1 : 0.35;
        ctx.fillStyle = getComputedStyle(root).color || '#1b1b1e';
        ctx.textAlign = 'center';
        ctx.font = `600 ${Math.max(10, Math.round(12 * center.scale))}px Georgia, serif`;
        ctx.fillText(layer.title, center.x, center.y - 2);
        ctx.globalAlpha = 1;
      });

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });

  // 8. Chapter 02: End-to-End Printer Support Question Tracer
  document.querySelectorAll('[data-ai-widget="printer-trace"]').forEach(root => {
    const stages = [
      {
        name: '1. Prompt & instructions',
        decides: 'Sets role, tone & citation rules',
        color: COLORS.blue,
        input: 'Customer: “My LaserJet P200 blinks an amber light twice — what does that mean, and can you send a replacement roller?”',
        output: 'System prompt + customer message packaged with rule: “Cite exact manual pages; verify warranty before creating a ticket.”'
      },
      {
        name: '2. Context & retrieval (RAG)',
        decides: 'Decides what the model sees',
        color: COLORS.gold,
        input: 'Query: “LaserJet P200 two amber blinks”',
        output: 'Retrieved: P200 Service Manual, p. 14 — “2 amber blinks = paper feed roller wear; replace roller part #RJ-200.”'
      },
      {
        name: '3. Model & inference API',
        decides: 'Generates answer & tool call',
        color: COLORS.green,
        input: 'System rules + P200 manual excerpt + customer question',
        output: 'Model proposes tool call: lookup_warranty(customer_id="C-4821", model="P200") and drafts explanation.'
      },
      {
        name: '4. Tools & permissions',
        decides: 'Decides what the model is allowed to do',
        color: COLORS.purple,
        input: 'Tool request: lookup_warranty("C-4821") → create_roller_ticket("C-4821", "RJ-200")',
        output: 'Permission check passed (active warranty). Order API confirms ticket #T-9042 created for part #RJ-200.'
      },
      {
        name: '5. Guardrails & validation',
        decides: 'Checks answer before user sees it',
        color: COLORS.red,
        input: 'Draft: “Two amber blinks mean roller wear (P200 Manual p. 14). Replacement #RJ-200 ordered under ticket #T-9042.”',
        output: 'Passed: citation p. 14 matches retrieved chunk, ticket #T-9042 matches tool output, no unauthorized refund promised.'
      },
      {
        name: '6. Observability & evaluation',
        decides: 'Logs trace & scores quality',
        color: COLORS.gray,
        input: 'Full trace: prompt, manual chunk, tool calls, latency (790 ms), final reply',
        output: 'Logged to trace store. Automated eval: Groundedness = 1.0, Policy compliance = Pass.'
      }
    ];

    let step = 0;
    const panel = document.createElement('div');
    panel.style.cssText = 'border:1px solid #8885;border-radius:10px;padding:1rem;margin:1.5rem 0;';

    const header = document.createElement('p');
    header.style.cssText = 'font-size:.85rem;opacity:.75;margin-top:0;';

    const pills = document.createElement('div');
    pills.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin:12px 0;';

    const card = document.createElement('div');
    card.style.cssText = 'background:#8881;border-radius:8px;padding:12px;margin:12px 0;font-size:.92rem;line-height:1.5;';

    const nav = document.createElement('div');
    nav.style.cssText = 'display:flex;gap:8px;';
    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.textContent = 'Previous';
    prevBtn.style.cssText = 'font:inherit;color:inherit;background:transparent;border:1px solid #8888;padding:.45rem .8rem;border-radius:5px;';
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.style.cssText = 'font:inherit;color:inherit;background:transparent;border:1px solid #8888;padding:.45rem .8rem;border-radius:5px;cursor:pointer;';
    nav.append(prevBtn, nextBtn);

    panel.append(header, pills, card, nav);
    root.replaceChildren(panel);

    const pillBtns = stages.map((st, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.style.cssText = 'text-align:left;font:inherit;font-size:.82rem;padding:8px 10px;border-radius:6px;cursor:pointer;background:transparent;color:inherit;';
      b.innerHTML = `<strong>${st.name}</strong><br><span style="opacity:.75">${st.decides}</span>`;
      b.addEventListener('click', () => { step = i; render(); });
      pills.appendChild(b);
      return b;
    });

    function render() {
      const st = stages[step];
      header.textContent = `Trace the customer question · Stage ${step + 1} of ${stages.length}`;
      pillBtns.forEach((b, i) => {
        const active = i === step;
        b.style.border = active ? `2px solid ${stages[i].color}` : '1px solid #8885';
        b.style.opacity = i <= step ? '1' : '0.5';
        b.style.background = active ? 'rgba(118,153,183,0.12)' : 'transparent';
      });
      card.innerHTML = `<div style="margin-bottom:8px;"><strong>Input:</strong> ${st.input}</div><div><strong>Result:</strong> ${st.output}</div>`;
      prevBtn.disabled = step === 0;
      prevBtn.style.opacity = step === 0 ? '0.4' : '1';
      prevBtn.style.cursor = step === 0 ? 'default' : 'pointer';
      nextBtn.textContent = step === stages.length - 1 ? 'Replay' : 'Next step →';
    }

    prevBtn.addEventListener('click', () => { step = Math.max(0, step - 1); render(); });
    nextBtn.addEventListener('click', () => { step = (step + 1) % stages.length; render(); });
    render();
  });

  // 9. Chapter 02 (new): 3D StackExplorer
  document.querySelectorAll('[data-ai-widget="ch2-stack3d"]').forEach(root => {
    const layers = [
      { title: 'Application', sub: 'UI · APIs · business logic', color: COLORS.blue, desc: 'Accepts the question, authenticates the user, and displays the answer.' },
      { title: 'Orchestration', sub: 'Workflows · tools · policy', color: COLORS.purple, desc: 'Coordinates retrieval, model calls, permitted actions and failure handling.' },
      { title: 'Context & data', sub: 'Search · documents · databases', color: COLORS.gold, desc: 'Finds evidence such as the current coffee menu and constructs model input.' },
      { title: 'Model interface', sub: 'Tokenizer · model weights', color: COLORS.green, desc: 'Defines how text becomes tokens and how a trained network maps token IDs to scores.' },
      { title: 'Inference engine', sub: 'Prefill · decode · KV cache', color: COLORS.blue, desc: 'Schedules requests, runs model computations and streams generated tokens.' },
      { title: 'Compiler & kernels', sub: 'Graphs · optimized operations', color: COLORS.purple, desc: 'Maps tensor operations to efficient hardware-specific execution. Not every system uses a separate graph compiler.' },
      { title: 'Infrastructure', sub: 'Drivers · OS · containers · network', color: COLORS.gray, desc: 'Provides devices, memory, processes, networking and resource management to the runtime.' },
      { title: 'Hardware', sub: 'CPU · GPU · accelerator · memory', color: COLORS.gold, desc: 'Executes arithmetic and moves data between memory and compute units.' }
    ];

    const scene = createOrbitScene(root, { height: 390, initialYaw: -0.60, initialPitch: 0.40, initialZoom: 0.96 });
    let explode = 1.0;
    let growth = 1;
    let tracing = false;
    let tracePos = 0; // 0 -> 7 down, 7 -> 14 back up
    scene.state.selected = 0;

    const traceBtn = scene.addButton('Trace request', () => {
      tracing = !tracing;
      if (tracing) tracePos = 0;
      traceBtn.textContent = tracing ? 'Stop trace' : 'Trace request';
    });

    const explodeWrap = document.createElement('label');
    explodeWrap.style.cssText = 'display:inline-flex;align-items:center;gap:6px;';
    explodeWrap.textContent = 'Explode';
    const explodeSlider = document.createElement('input');
    explodeSlider.type = 'range';
    explodeSlider.min = '0.5';
    explodeSlider.max = '1.45';
    explodeSlider.step = '0.05';
    explodeSlider.value = '1.0';
    explodeSlider.style.width = '72px';
    explodeSlider.addEventListener('input', () => { explode = Number(explodeSlider.value); });
    explodeWrap.appendChild(explodeSlider);
    scene.controls.prepend(explodeWrap);

    const btnBar = document.createElement('div');
    btnBar.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;padding:10px 12px;border-top:1px solid #8883;';
    const inspector = document.createElement('div');
    inspector.style.cssText = 'padding:0 12px 12px;font-size:13px;line-height:1.45;';
    scene.wrap.append(btnBar, inspector);

    const btns = layers.map((l, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = l.title;
      b.style.cssText = 'font:inherit;font-size:12px;color:inherit;background:transparent;border:1px solid #8886;padding:4px 8px;border-radius:5px;cursor:pointer;';
      b.addEventListener('click', () => { scene.state.selected = i; updateInspector(); });
      btnBar.appendChild(b);
      return b;
    });

    function updateInspector() {
      const idx = scene.state.selected ?? scene.state.hovered ?? 0;
      const L = layers[idx];
      inspector.innerHTML = `<strong>${L.title}</strong> (${L.sub}) — ${L.desc}<br><small style="opacity:.75">Security, evaluation, observability and lifecycle management span all layers.</small>`;
      btns.forEach((b, i) => {
        const sel = i === idx;
        b.style.background = sel ? 'rgba(118,153,183,0.22)' : 'transparent';
        b.style.borderColor = sel ? COLORS.blue : '#8886';
      });
    }
    updateInspector();

    scene.canvas.addEventListener('click', () => {
      if (scene.state.hovered !== null) {
        scene.state.selected = scene.state.hovered;
        updateInspector();
      }
    });

    const ctx = scene.canvas.getContext('2d');
    function hexToRgba(hex, a) {
      const n = parseInt(hex.slice(1), 16);
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
    }
    function drawPoly(pts, fill, stroke, lw = 1.2) {
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    }

    function frame() {
      scene.stepPhysics();
      const { w, h, dpr } = scene.resize();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const slabW = 118, slabD = 72, slabH = 12;
      const gap = 34 * explode;
      const startY = -((layers.length - 1) * gap) / 2;

      const slabs = layers.map((layer, idx) => {
        const y0 = startY + idx * gap;
        const y1 = y0 + slabH;
        const corners = [
          [-slabW, y0, -slabD], [slabW, y0, -slabD], [slabW, y0, slabD], [-slabW, y0, slabD],
          [-slabW, y1, -slabD], [slabW, y1, -slabD], [slabW, y1, slabD], [-slabW, y1, slabD]
        ].map(([x, y, z]) => scene.project(x, y, z, w, h));
        const center = scene.project(0, y0 + slabH / 2, 0, w, h);
        return { idx, layer, corners, center };
      });

      let hovered = null;
      for (const s of [...slabs].sort((a, b) => a.center.z - b.center.z)) {
        const xs = s.corners.map(c => c.x), ys = s.corners.map(c => c.y);
        if (scene.state.pointerX >= Math.min(...xs) && scene.state.pointerX <= Math.max(...xs) &&
            scene.state.pointerY >= Math.min(...ys) && scene.state.pointerY <= Math.max(...ys)) {
          hovered = s.idx;
          break;
        }
      }
      scene.state.hovered = hovered;

      let traceLayerIdx = -1;
      if (tracing) {
        tracePos = (tracePos + 0.055) % 14;
        traceLayerIdx = tracePos <= 7 ? Math.floor(tracePos) : Math.floor(14 - tracePos);
        traceLayerIdx = Math.max(0, Math.min(7, traceLayerIdx));
      }

      slabs.sort((a, b) => b.center.z - a.center.z).forEach(({ idx, layer, corners, center }) => {
        const isActive = idx === scene.state.selected || idx === scene.state.hovered || idx === traceLayerIdx;
        const top = [corners[0], corners[1], corners[2], corners[3]];
        const faces = [
          [corners[0], corners[1], corners[5], corners[4]],
          [corners[1], corners[2], corners[6], corners[5]],
          [corners[2], corners[3], corners[7], corners[6]],
          [corners[3], corners[0], corners[4], corners[7]]
        ];
        faces.sort((a, b) => (b[0].z + b[2].z) - (a[0].z + a[2].z)).forEach(f => {
          drawPoly(f, hexToRgba(layer.color, isActive ? 0.45 : 0.22), hexToRgba(layer.color, 0.85), isActive ? 1.8 : 1);
        });
        drawPoly(top, hexToRgba(layer.color, isActive ? 0.62 : 0.36), isActive ? COLORS.gold : hexToRgba(layer.color, 0.95), isActive ? 2 : 1.1);
        ctx.fillStyle = getComputedStyle(root).color || '#1b1b1e';
        ctx.textAlign = 'center';
        ctx.font = `600 ${Math.max(10, Math.round(12 * center.scale))}px Georgia, serif`;
        ctx.fillText(layer.title, center.x, center.y - 2);
      });

      if (tracing) {
        const depthIdx = tracePos <= 7 ? tracePos : 14 - tracePos;
        const py = startY + depthIdx * gap + slabH / 2;
        const goingDown = tracePos <= 7;
        const pt = scene.project(0, py, slabD + 16, w, h);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 6 * pt.scale, 0, Math.PI * 2);
        ctx.fillStyle = goingDown ? COLORS.gold : COLORS.green;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
      }

      const pTop = scene.project(slabW + 24, startY - 6, 0, w, h);
      const pBot = scene.project(slabW + 24, startY + (layers.length - 1) * gap + slabH + 6, 0, w, h);
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = COLORS.red;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pTop.x, pTop.y);
      ctx.lineTo(pBot.x, pBot.y);
      ctx.stroke();
      ctx.restore();

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });

  // 10. Chapter 02: RequestJourney
  document.querySelectorAll('[data-ai-widget="ch2-journey"]').forEach(root => {
    const steps = [
      { title: 'Application', example: 'Can I get a cappuccino under ₹200?', desc: 'The API checks identity, quotas and input size.' },
      { title: 'Orchestration & retrieval', example: 'Cappuccino: ₹180. Latte: ₹220.', desc: 'The application fetches the current menu using an authorised query.' },
      { title: 'Tokenizer', example: 'Illustrative IDs: [19, 82, 47, 10, …]', desc: 'Instructions, question and menu text are encoded using the model tokenizer.' },
      { title: 'Inference engine', example: 'Request state: input tokens, KV cache, output limit', desc: 'The runtime schedules model operations and maintains generation state.' },
      { title: 'Kernels & hardware', example: 'Attention, matrix multiplications, normalization', desc: 'Optimized kernels execute the model on the chosen CPU, GPU or accelerator.' },
      { title: 'Output decoding', example: 'Yes, a cappuccino costs ₹180.', desc: 'Selected tokens are decoded into text and may be streamed.' },
      { title: 'Validation & response', example: 'Price: ₹180 · Matches menu', desc: 'The application validates the response and displays it or falls back safely.' }
    ];
    let step = 0;
    const stages = Array.from(root.querySelectorAll('[data-stage]'));
    const counterEl = root.querySelector('[data-counter]');
    const titleEl = root.querySelector('[data-title]');
    const descEl = root.querySelector('[data-desc]');
    const exEl = root.querySelector('[data-example]');
    const btns = root.querySelectorAll('button');
    const prevBtn = btns[0], nextBtn = btns[1];

    function render() {
      const s = steps[step];
      if (counterEl) counterEl.textContent = `REQUEST TRACE · ${step + 1} / ${steps.length} (click any stage)`;
      if (titleEl) titleEl.textContent = s.title;
      if (descEl) descEl.textContent = s.desc;
      if (exEl) exEl.textContent = s.example;
      if (prevBtn) { prevBtn.disabled = step === 0; prevBtn.style.opacity = step === 0 ? '0.4' : '1'; prevBtn.style.cursor = step === 0 ? 'default' : 'pointer'; }
      if (nextBtn) nextBtn.textContent = step === steps.length - 1 ? 'Replay' : 'Next step';
      stages.forEach((g, i) => {
        g.style.cursor = 'pointer';
        const rect = g.querySelector('rect');
        if (rect) { rect.setAttribute('fill-opacity', i === step ? '0.3' : '0.12'); rect.setAttribute('stroke-width', i === step ? '2' : '1'); }
        const circle = g.querySelector('circle:last-of-type');
        const label = g.querySelector('text:last-of-type');
        if (circle && circle.getAttribute('r') === '9') circle.setAttribute('opacity', i <= step ? '1' : '0.35');
        if (label && label.getAttribute('fill') === 'white') label.textContent = i < step ? '✓' : String(i + 1);
      });
    }
    stages.forEach((g, i) => g.addEventListener('click', () => { step = i; render(); }));
    prevBtn?.addEventListener('click', () => { step = Math.max(0, step - 1); render(); });
    nextBtn?.addEventListener('click', () => { step = (step + 1) % steps.length; render(); });
    render();
  });

  // 11. Chapter 02: TokenDemo
  document.querySelectorAll('[data-ai-widget="ch2-tokens"]').forEach(root => {
    const examples = [
      { text: 'Coffee is hot.', pieces: ['Coffee', ' is', ' hot', '.'], ids: [104, 21, 72, 9] },
      { text: 'Unbelievable!', pieces: ['Un', 'believ', 'able', '!'], ids: [31, 85, 46, 11] },
      { text: '₹180', pieces: ['₹', '180'], ids: [94, 62] }
    ];
    let choice = 0;
    const btns = Array.from(root.querySelectorAll('button'));
    const phraseEl = root.querySelector('[data-phrase]');
    const boxesEl = root.querySelector('[data-token-boxes]');
    const noteEl = root.querySelector('[data-note]');
    const pal = [COLORS.blue, COLORS.gold, COLORS.purple, COLORS.green];

    function render() {
      const e = examples[choice];
      btns.forEach((b, i) => {
        const sel = i === choice;
        b.setAttribute('aria-pressed', String(sel));
        b.style.background = sel ? '#7699b72a' : 'transparent';
        b.style.borderColor = sel ? COLORS.blue : '#8888';
      });
      if (phraseEl) phraseEl.textContent = e.text;
      if (noteEl) noteEl.textContent = `${e.pieces.length} illustrative tokens. These splits and IDs are invented for teaching; actual tokenizers differ.`;
      if (boxesEl) {
        const w = 94;
        boxesEl.innerHTML = e.pieces.map((p, i) => {
          const x = (420 - e.pieces.length * w) / 2 + i * w;
          const col = pal[i % pal.length];
          const disp = p.replace(/^ /, '␣');
          return `<g><rect x="${x + 3}" y="53" width="${w - 6}" height="35" rx="5" fill="${col}" fill-opacity=".25" stroke="${col}"/><text x="${x + w / 2}" y="75" text-anchor="middle">${disp}</text><line x1="${x + w / 2}" y1="89" x2="${x + w / 2}" y2="109" stroke="currentColor" stroke-opacity=".55" stroke-width="1.5"/><rect x="${x + 8}" y="111" width="${w - 16}" height="30" rx="5" fill="${COLORS.gray}" fill-opacity=".12" stroke="${COLORS.gray}"/><text x="${x + w / 2}" y="130" text-anchor="middle" font-weight="600">${e.ids[i]}</text></g>`;
        }).join('');
      }
    }
    btns.forEach((b, i) => b.addEventListener('click', () => { choice = i; render(); }));
    render();
  });

  // 12. Chapter 02: MatrixDemo
  document.querySelectorAll('[data-ai-widget="ch2-matrix"]').forEach(root => {
    const rows = [[2, 1], [1, 3]];
    let a = 2, b = 3, j = 0;
    const btns = Array.from(root.querySelectorAll('button'));
    const sliders = [0, 1].map(i => root.querySelector(`[data-mat-slider="${i}"]`));
    const outs = [0, 1].map(i => root.querySelector(`[data-mat-out="${i}"]`));
    const inNodes = [0, 1].map(i => root.querySelector(`[data-in-node="${i}"] text`));
    const outNodes = [0, 1].map(i => root.querySelector(`[data-out-node="${i}"]`));
    const wRows = [0, 1].map(i => Array.from(root.querySelectorAll(`[data-w-row="${i}"] rect`)));
    const eqEl = root.querySelector('[data-eq]');

    function render() {
      const results = rows.map(r => a * r[0] + b * r[1]);
      if (outs[0]) outs[0].textContent = String(a);
      if (outs[1]) outs[1].textContent = String(b);
      if (inNodes[0]) inNodes[0].textContent = String(a);
      if (inNodes[1]) inNodes[1].textContent = String(b);
      outNodes.forEach((g, i) => {
        if (!g) return;
        const t = g.querySelector('text');
        const r = g.querySelector('rect');
        if (t) t.textContent = String(results[i]);
        if (r) { r.setAttribute('fill-opacity', i === j ? '.3' : '.12'); r.setAttribute('stroke-width', i === j ? '2' : '1'); }
      });
      wRows.forEach((rects, i) => rects.forEach(r => {
        r.setAttribute('fill-opacity', i === j ? '.3' : '.12');
        r.setAttribute('stroke-width', i === j ? '2' : '1');
      }));
      btns.forEach((btn, i) => {
        const sel = i === j;
        btn.style.background = sel ? '#7699b72a' : 'transparent';
        btn.style.borderColor = sel ? COLORS.blue : '#8888';
      });
      if (eqEl) eqEl.textContent = `${a} × ${rows[j][0]} + ${b} × ${rows[j][1]} = ${results[j]}`;
    }
    btns.forEach((btn, i) => btn.addEventListener('click', () => { j = i; render(); }));
    sliders[0]?.addEventListener('input', () => { a = Number(sliders[0].value); render(); });
    sliders[1]?.addEventListener('input', () => { b = Number(sliders[1].value); render(); });
    render();
  });

  // 13. Chapter 02: GenerationDemo
  document.querySelectorAll('[data-ai-widget="ch2-gen"]').forEach(root => {
    const output = [' hot', '.', ' [EOS]'];
    const notes = [
      'Prompt processed; first-token scores available',
      'Select hot; process it to obtain next-token scores',
      'Select period; process it to obtain next-token scores',
      'Select end-of-sequence; stop generation'
    ];
    let step = 0;
    const phaseEl = root.querySelector('[data-phase]');
    const toks = Array.from(root.querySelectorAll('[data-tok]'));
    const kvBar = root.querySelector('[data-kv-bar]');
    const kvText = root.querySelector('[data-kv-text]');
    const noteEl = root.querySelector('[data-gen-note]');
    const outEl = root.querySelector('[data-visible-out]');
    const btns = root.querySelectorAll('button');
    const prevBtn = btns[0], nextBtn = btns[1];

    function render() {
      if (phaseEl) phaseEl.textContent = step === 0 ? 'PREFILL' : `DECODE · STEP ${step}`;
      toks.forEach((g, i) => g.setAttribute('opacity', i < 2 + step ? '1' : '0.22'));
      const cached = Math.min(4, 2 + step);
      if (kvBar) kvBar.setAttribute('width', String((396 * cached) / 4));
      if (kvText) kvText.textContent = `${cached} illustrative cached positions`;
      if (noteEl) noteEl.textContent = notes[step];
      if (outEl) outEl.textContent = output.slice(0, Math.min(step, 2)).join('') || '—';
      if (prevBtn) { prevBtn.disabled = step === 0; prevBtn.style.opacity = step === 0 ? '0.4' : '1'; prevBtn.style.cursor = step === 0 ? 'default' : 'pointer'; }
      if (nextBtn) nextBtn.textContent = step === 3 ? 'Replay' : (step === 0 ? 'Generate first token' : 'Generate next token');
    }
    prevBtn?.addEventListener('click', () => { step = Math.max(0, step - 1); render(); });
    nextBtn?.addEventListener('click', () => { step = (step + 1) % 4; render(); });
    render();
  });

  // 14. Chapter 02: MemoryCalculator
  document.querySelectorAll('[data-ai-widget="ch2-memory"]').forEach(root => {
    let params = 7, bits = 16, tokens = 4096, batch = 1;
    const bitChoices = [16, 8, 4];
    const btns = Array.from(root.querySelectorAll('button'));
    const pSlider = root.querySelector('[data-params-slider]');
    const tSlider = root.querySelector('[data-tokens-slider]');
    const bSlider = root.querySelector('[data-batch-slider]');
    const pVal = root.querySelector('[data-params-val]');
    const tVal = root.querySelector('[data-tokens-val]');
    const bVal = root.querySelector('[data-batch-val]');
    const wBar = root.querySelector('[data-w-bar]');
    const kvBar = root.querySelector('[data-kv-bar]');
    const wGbEl = root.querySelector('[data-w-gb]');
    const kvGbEl = root.querySelector('[data-kv-gb]');
    const totEl = root.querySelector('[data-total-gb]');

    function render() {
      const weightGB = (params * bits) / 8;
      const kvGB = (2 * 32 * 8 * 128 * 2 * tokens * batch) / 1e9;
      const total = weightGB + kvGB;
      if (pVal) pVal.textContent = `${params}B`;
      if (tVal) tVal.textContent = tokens.toLocaleString();
      if (bVal) bVal.textContent = String(batch);
      if (wBar) wBar.style.width = `${(weightGB / total) * 100}%`;
      if (kvBar) kvBar.style.width = `${(kvGB / total) * 100}%`;
      if (wGbEl) wGbEl.textContent = weightGB.toFixed(2);
      if (kvGbEl) kvGbEl.textContent = kvGB.toFixed(2);
      if (totEl) totEl.textContent = `${total.toFixed(2)} GB`;
      btns.forEach((b, i) => {
        const sel = bitChoices[i] === bits;
        b.style.background = sel ? '#7699b72a' : 'transparent';
        b.style.borderColor = sel ? COLORS.blue : '#8888';
      });
    }
    btns.forEach((b, i) => b.addEventListener('click', () => { bits = bitChoices[i]; render(); }));
    pSlider?.addEventListener('input', () => { params = Number(pSlider.value); render(); });
    tSlider?.addEventListener('input', () => { tokens = Number(tSlider.value); render(); });
    bSlider?.addEventListener('input', () => { batch = Number(bSlider.value); render(); });
    render();
  });

  // 15. Chapter 02: ContextDiagram
  document.querySelectorAll('[data-ai-widget="ch2-context"]').forEach(root => {
    let grounded = true;
    const btns = Array.from(root.querySelectorAll('button'));
    const menuG = root.querySelector('[data-menu-g]');
    const outG = root.querySelector('[data-out-g]');
    const titleEl = root.querySelector('[data-ctx-title]');
    const ansEl = root.querySelector('[data-ctx-ans]');

    function render() {
      btns[0].style.background = !grounded ? '#7699b72a' : 'transparent';
      btns[0].style.borderColor = !grounded ? COLORS.blue : '#8888';
      btns[1].style.background = grounded ? '#7699b72a' : 'transparent';
      btns[1].style.borderColor = grounded ? COLORS.blue : '#8888';
      if (menuG) menuG.setAttribute('opacity', grounded ? '1' : '0.2');
      if (outG) {
        const r = outG.querySelector('rect');
        const ts = outG.querySelectorAll('text');
        const col = grounded ? COLORS.green : COLORS.red;
        if (r) { r.setAttribute('fill', col); r.setAttribute('stroke', col); }
        if (ts[0]) ts[0].textContent = grounded ? '₹180' : 'Unknown';
        if (ts[1]) ts[1].textContent = grounded ? 'Evidence supplied' : 'No shop data';
      }
      if (titleEl) titleEl.textContent = grounded ? 'Ground the answer in retrieved evidence' : 'A model cannot know the live price from this input';
      if (ansEl) ansEl.textContent = grounded ? 'Illustrative answer: Yes, a cappuccino costs ₹180.' : 'Illustrative safe answer: I do not have the current menu, so I cannot confirm the price.';
    }
    btns[0]?.addEventListener('click', () => { grounded = false; render(); });
    btns[1]?.addEventListener('click', () => { grounded = true; render(); });
    render();
  });

  // 16. Chapter 02: PolicyDemo
  document.querySelectorAll('[data-ai-widget="ch2-policy"]').forEach(root => {
    const scenarios = [
      { action: 'get_menu()', result: 'ALLOW', color: COLORS.green, desc: 'Read-only menu access is permitted.' },
      { action: 'place_order(item="cappuccino")', result: 'REQUIRE APPROVAL', color: COLORS.gold, desc: 'The user must confirm the purchase before the application executes the order.' },
      { action: 'get_customer(customer_id="other")', result: 'DENY', color: COLORS.red, desc: 'The caller does not have permission to access another customer’s account.' }
    ];
    let selected = 0;
    const btns = Array.from(root.querySelectorAll('button'));
    const outG = root.querySelector('[data-policy-out]');
    const actEl = root.querySelector('[data-policy-act]');
    const descEl = root.querySelector('[data-policy-desc]');

    function render() {
      const s = scenarios[selected];
      btns.forEach((b, i) => {
        const sel = i === selected;
        b.style.background = sel ? '#7699b72a' : 'transparent';
        b.style.borderColor = sel ? COLORS.blue : '#8888';
      });
      if (outG) {
        const r = outG.querySelector('rect');
        const t = outG.querySelector('text');
        if (r) { r.setAttribute('fill', s.color); r.setAttribute('stroke', s.color); }
        if (t) t.textContent = s.result;
      }
      if (actEl) actEl.textContent = s.action;
      if (descEl) descEl.textContent = s.desc;
    }
    btns.forEach((b, i) => b.addEventListener('click', () => { selected = i; render(); }));
    render();
  });

  // 17. Chapter 03: Tiktokenizer-style Live Subword Tokenizer Workbench
  document.querySelectorAll('[data-ai-widget="ch3-tokenizer"]').forEach(root => {
    const presets = [
      'Cappuccino costs ₹180.',
      'Unbelievable strawberry!',
      'def add(a, b):\n    return a + b',
      '2026 vs 1234567'
    ];
    const encodings = [
      { id: 'o200k_base', label: 'o200k_base (GPT-4o · 200k)', vocab: 200000 },
      { id: 'cl100k_base', label: 'cl100k_base (GPT-4 · 100k)', vocab: 100000 },
      { id: 'r50k_base', label: 'r50k_base (GPT-2 · 50k)', vocab: 50000 }
    ];
    const pal = [COLORS.blue, COLORS.gold, COLORS.purple, COLORS.green, COLORS.red];
    const SPECIAL_IDS = {
      '<|im_start|>': 200264,
      '<|im_sep|>': 200266,
      '<|im_end|>': 200265,
      '<|endoftext|>': 100257
    };

    let currentEnc = 'o200k_base';
    let showWhitespace = true;
    let showIds = true;
    let wrapChat = false;

    function tokenId(piece, enc) {
      if (SPECIAL_IDS[piece]) return SPECIAL_IDS[piece];
      let h = enc === 'o200k_base' ? 2166136261 : enc === 'cl100k_base' ? 16777619 : 811223344;
      for (let i = 0; i < piece.length; i++) {
        h ^= piece.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      const maxV = enc === 'o200k_base' ? 199000 : enc === 'cl100k_base' ? 99000 : 49000;
      return 256 + ((h >>> 0) % maxV);
    }

    function subwordSplit(text, enc) {
      if (!text) return [];
      const numRegex = enc === 'r50k_base' ? ' ?\\d{1,2}' : ' ?\\d{1,3}';
      const wsRegex = enc === 'r50k_base' ? ' |\\n|\\t' : ' +|\\n+|\\t+';
      const re = new RegExp(` ?[A-Za-z]+|${numRegex}|${wsRegex}|.`, 'gu');
      const rawChunks = text.match(re) || [];
      const tokens = [];
      const known = {
        o200k_base: {
          'strawberry': ['str', 'aw', 'berry'],
          'Unbelievable': ['Unbelievable'],
          'Cappuccino': ['Cappuccino']
        },
        cl100k_base: {
          'Unbelievable': ['Un', 'believ', 'able'],
          'unbelievable': ['un', 'believ', 'able'],
          'strawberry': ['str', 'aw', 'berry'],
          'Cappuccino': ['Cap', 'pucc', 'ino'],
          'cappuccino': ['cap', 'pucc', 'ino']
        },
        r50k_base: {
          'Unbelievable': ['Un', 'bel', 'iev', 'able'],
          'unbelievable': ['un', 'bel', 'iev', 'able'],
          'strawberry': ['str', 'aw', 'berry'],
          'Cappuccino': ['C', 'app', 'ucc', 'ino'],
          'cappuccino': ['c', 'app', 'ucc', 'ino']
        }
      }[enc];

      for (const ch of rawChunks) {
        const lead = ch.startsWith(' ') && !/^ +$/.test(ch) ? ' ' : '';
        const core = lead ? ch.slice(1) : ch;
        if (known[core]) {
          known[core].forEach((part, idx) => tokens.push((idx === 0 ? lead : '') + part));
        } else if (/^[A-Za-z]+$/.test(core) && ((enc === 'r50k_base' && core.length >= 6) || (enc === 'cl100k_base' && core.length >= 9) || (enc === 'o200k_base' && core.length >= 12))) {
          const mid = Math.ceil(core.length * 0.52);
          tokens.push(lead + core.slice(0, mid), core.slice(mid));
        } else if (core.charCodeAt(0) > 127) {
          if (enc === 'o200k_base' && core === '₹') {
            tokens.push(ch);
          } else {
            const bytes = new TextEncoder().encode(ch);
            bytes.forEach(b => tokens.push(`0x${b.toString(16).toUpperCase()}`));
          }
        } else {
          tokens.push(ch);
        }
      }
      return tokens;
    }

    const panel = document.createElement('div');
    panel.style.cssText = 'border:1px solid #8885;border-radius:10px;padding:1rem;margin:1.5rem 0;';

    const encRow = document.createElement('div');
    encRow.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;';
    const encBtnsWrap = document.createElement('div');
    encBtnsWrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;';
    const encBtns = encodings.map(e => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = e.label;
      b.style.cssText = 'font:inherit;font-size:12px;color:inherit;background:transparent;border:1px solid #8886;padding:4px 8px;border-radius:5px;cursor:pointer;';
      b.addEventListener('click', () => { currentEnc = e.id; render(); });
      encBtnsWrap.appendChild(b);
      return { id: e.id, btn: b };
    });
    const extLink = document.createElement('a');
    extLink.href = 'https://tiktokenizer.vercel.app';
    extLink.target = '_blank';
    extLink.rel = 'noopener noreferrer';
    extLink.textContent = 'Open Tiktokenizer ↗';
    extLink.style.cssText = 'font-family:var(--mono,monospace);font-size:12px;';
    encRow.append(encBtnsWrap, extLink);

    const presetRow = document.createElement('div');
    presetRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;';
    const input = document.createElement('textarea');
    input.rows = 2;
    input.value = presets[0];
    input.setAttribute('aria-label', 'Text to tokenize');
    input.style.cssText = 'width:100%;font-family:var(--mono,monospace);font-size:14px;padding:10px;border:1px solid #8886;border-radius:6px;background:transparent;color:inherit;resize:vertical;';

    const toggleRow = document.createElement('div');
    toggleRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:14px;margin:10px 0;font-size:12.5px;';
    function makeToggle(label, initial, onChange) {
      const lbl = document.createElement('label');
      lbl.style.cssText = 'display:inline-flex;align-items:center;gap:5px;cursor:pointer;';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = initial;
      cb.addEventListener('change', () => onChange(cb.checked));
      lbl.append(cb, label);
      return lbl;
    }
    toggleRow.append(
      makeToggle('Show whitespace (␣ ↵)', showWhitespace, v => { showWhitespace = v; render(); }),
      makeToggle('Show token IDs', showIds, v => { showIds = v; render(); }),
      makeToggle('Wrap in chat template', wrapChat, v => { wrapChat = v; render(); })
    );

    const stats = document.createElement('div');
    stats.style.cssText = 'display:flex;flex-wrap:wrap;gap:16px;margin:8px 0;font-family:var(--mono,monospace);font-size:12.5px;opacity:.88;';

    const chips = document.createElement('div');
    chips.style.cssText = 'display:flex;flex-wrap:wrap;gap:5px;padding:10px;background:#8881;border-radius:6px;min-height:48px;';

    const hoverInfo = document.createElement('div');
    hoverInfo.style.cssText = 'margin-top:8px;font-family:var(--mono,monospace);font-size:12px;opacity:.82;';
    hoverInfo.textContent = 'Hover any token above to inspect its ID and UTF-8 byte length.';

    const idsRow = document.createElement('div');
    idsRow.style.cssText = 'margin-top:8px;font-family:var(--mono,monospace);font-size:12px;opacity:.75;word-break:break-word;';

    const d3ChartWrap = document.createElement('div');
    d3ChartWrap.style.cssText = 'margin-top:12px;padding-top:10px;border-top:1px solid #8883;';

    presets.forEach(p => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = p.replace(/\n/g, ' ↵ ');
      b.style.cssText = 'font:inherit;font-size:12px;color:inherit;background:transparent;border:1px solid #8886;padding:3px 8px;border-radius:5px;cursor:pointer;';
      b.addEventListener('click', () => { input.value = p; render(); });
      presetRow.appendChild(b);
    });

    panel.append(encRow, presetRow, input, toggleRow, stats, chips, hoverInfo, idsRow, d3ChartWrap);
    root.replaceChildren(panel);

    function renderD3Comparison(text, bytes) {
      if (!window.d3) return;
      const d3 = window.d3;
      const data = encodings.map(e => {
        const count = subwordSplit(text, e.id).length;
        const bpt = count ? (bytes / count).toFixed(2) : '0.00';
        return { id: e.id, label: e.id, count, bpt, color: e.id === 'o200k_base' ? COLORS.green : e.id === 'cl100k_base' ? COLORS.blue : COLORS.gold };
      });
      const maxCount = Math.max(1, ...data.map(d => d.count));
      const width = 560, rowH = 26, height = data.length * rowH + 22;

      let svg = d3.select(d3ChartWrap).select('svg');
      if (svg.empty()) {
        d3.select(d3ChartWrap).append('div')
          .style('font-family', 'var(--mono, monospace)')
          .style('font-size', '11.5px')
          .style('opacity', '0.78')
          .style('margin-bottom', '4px')
          .text('D3.js encoding comparison (click a bar to switch):');
        svg = d3.select(d3ChartWrap).append('svg')
          .attr('viewBox', `0 0 ${width} ${height}`)
          .style('width', '100%')
          .style('display', 'block');
      }

      const x = d3.scaleLinear().domain([0, maxCount]).range([0, 290]);
      const rows = svg.selectAll('g.enc-row').data(data, d => d.id);
      const enter = rows.enter().append('g')
        .attr('class', 'enc-row')
        .attr('transform', (_, i) => `translate(0, ${i * rowH + 6})`)
        .style('cursor', 'pointer')
        .on('click', (_, d) => { currentEnc = d.id; render(); });

      enter.append('text').attr('x', 0).attr('y', 14).attr('font-size', '11').attr('font-family', 'var(--mono, monospace)').attr('fill', 'currentColor');
      enter.append('rect').attr('x', 110).attr('y', 3).attr('height', 16).attr('rx', 3);
      enter.append('text').attr('class', 'val-lbl').attr('y', 14).attr('font-size', '11').attr('font-family', 'var(--mono, monospace)').attr('fill', 'currentColor');

      const merged = enter.merge(rows);
      merged.select('text')
        .attr('font-weight', d => d.id === currentEnc ? '700' : '400')
        .text(d => d.label);
      merged.select('rect')
        .transition().duration(220)
        .attr('width', d => Math.max(4, x(d.count)))
        .attr('fill', d => d.color)
        .attr('fill-opacity', d => d.id === currentEnc ? 0.88 : 0.42);
      merged.select('.val-lbl')
        .transition().duration(220)
        .attr('x', d => 118 + Math.max(4, x(d.count)))
        .text(d => `${d.count} tok (${d.bpt} B/tok)`);
    }

    function render() {
      encBtns.forEach(({ id, btn }) => {
        const sel = id === currentEnc;
        btn.style.background = sel ? '#7699b72a' : 'transparent';
        btn.style.borderColor = sel ? COLORS.blue : '#8886';
        btn.style.fontWeight = sel ? '600' : '400';
      });

      const text = input.value;
      const bytes = new TextEncoder().encode(text).length;
      let toks = subwordSplit(text, currentEnc);
      if (wrapChat) {
        toks = ['<|im_start|>', 'user', '<|im_sep|>', ...toks, '<|im_end|>'];
      }
      const ids = toks.map(t => tokenId(t, currentEnc));
      const ratio = toks.length ? (bytes / toks.length).toFixed(2) : '0.00';
      const costPer1k = ((toks.length / 1e6) * 2.5 * 1000).toFixed(4);
      stats.innerHTML = `<span><strong>Tokens:</strong> ${toks.length}</span><span><strong>Chars:</strong> ${text.length}</span><span><strong>UTF-8 bytes:</strong> ${bytes}</span><span><strong>Bytes/token:</strong> ${ratio}</span><span><strong>1k calls ($2.50/1M):</strong> $${costPer1k}</span>`;

      chips.replaceChildren();
      toks.forEach((t, i) => {
        const span = document.createElement('span');
        const isSpecial = Boolean(SPECIAL_IDS[t]);
        const col = isSpecial ? COLORS.red : pal[i % pal.length];
        const disp = showWhitespace ? t.replace(/ /g, '␣').replace(/\n/g, '↵').replace(/\t/g, '⇥') : t;
        span.textContent = disp;
        span.style.cssText = `font-family:var(--mono,monospace);font-size:13px;padding:3px 7px;border-radius:4px;border:1px solid ${col};background:${col}${isSpecial ? '38' : '24'};cursor:default;`;
        span.addEventListener('mouseenter', () => {
          const bLen = isSpecial ? 0 : new TextEncoder().encode(t).length;
          hoverInfo.textContent = `Token #${i + 1}: ${JSON.stringify(t)} · ID: ${ids[i]} · ${isSpecial ? 'Special control token' : `${bLen} byte(s)`}`;
        });
        chips.appendChild(span);
      });
      idsRow.style.display = showIds ? 'block' : 'none';
      idsRow.textContent = ids.length ? `Token IDs: [${ids.join(', ')}]` : 'Token IDs: []';
      renderD3Comparison(text, bytes);
    }

    input.addEventListener('input', render);
    render();
  });

  // 18. Chapter 03: BPE Merge Stepper
  document.querySelectorAll('[data-ai-widget="ch3-bpe"]').forEach(root => {
    const steps = [
      { rule: 'Initial state: split corpus into individual characters / bytes', tokens: ['l','o','w','␣','l','o','w','e','r','␣','l','o','w','e','s','t'] },
      { rule: 'Merge #1: most frequent pair (l, o) → "lo" (count: 3) · assigned ID 256', tokens: ['lo','w','␣','lo','w','e','r','␣','lo','w','e','s','t'] },
      { rule: 'Merge #2: most frequent pair (lo, w) → "low" (count: 3) · assigned ID 257', tokens: ['low','␣','low','e','r','␣','low','e','s','t'] },
      { rule: 'Merge #3: frequent pair (e, s) → "es" (count: 1) · assigned ID 258', tokens: ['low','␣','low','e','r','␣','low','es','t'] },
      { rule: 'Merge #4: pair (es, t) → "est" (count: 1) · assigned ID 259', tokens: ['low','␣','low','e','r','␣','low','est'] }
    ];
    let step = 0;
    const panel = document.createElement('div');
    panel.style.cssText = 'border:1px solid #8885;border-radius:10px;padding:1rem;margin:1.5rem 0;';
    const header = document.createElement('p');
    header.style.cssText = 'font-size:.85rem;opacity:.75;margin-top:0;';
    const chips = document.createElement('div');
    chips.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;padding:12px;background:#8881;border-radius:6px;margin:10px 0;';
    const ruleEl = document.createElement('p');
    ruleEl.style.cssText = 'font-family:var(--mono,monospace);font-size:13px;';
    const nav = document.createElement('div');
    nav.style.cssText = 'display:flex;gap:8px;margin-bottom:10px;';
    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.textContent = 'Previous';
    prevBtn.style.cssText = 'font:inherit;color:inherit;background:transparent;border:1px solid #8888;padding:.45rem .8rem;border-radius:5px;';
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.style.cssText = 'font:inherit;color:inherit;background:transparent;border:1px solid #8888;padding:.45rem .8rem;border-radius:5px;cursor:pointer;';
    nav.append(prevBtn, nextBtn);

    const treeWrap = document.createElement('div');
    treeWrap.style.cssText = 'border-top:1px solid #8883;padding-top:10px;';
    const freqWrap = document.createElement('div');
    freqWrap.style.cssText = 'border-top:1px solid #8883;padding-top:10px;margin-top:10px;';
    panel.append(header, chips, ruleEl, nav, freqWrap, treeWrap);
    root.replaceChildren(panel);

    function renderD3Pairs(st) {
      if (!window.d3) return;
      const d3 = window.d3;
      const toks = steps[st].tokens;
      const counts = new Map();
      for (let i = 0; i < toks.length - 1; i++) {
        if (toks[i] === '␣' || toks[i + 1] === '␣') continue;
        const key = `${toks[i]} + ${toks[i + 1]}`;
        counts.set(key, (counts.get(key) || 0) + 1);
      }
      const data = Array.from(counts.entries())
        .map(([pair, count]) => ({ pair, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      d3.select(freqWrap).selectAll('*').remove();
      d3.select(freqWrap).append('div')
        .style('font-family', 'var(--mono, monospace)')
        .style('font-size', '11.5px')
        .style('opacity', '0.78')
        .style('margin-bottom', '4px')
        .text(data.length ? 'D3.js adjacent pair frequencies (top pair merges next):' : 'No unmerged adjacent pairs remaining.');

      if (!data.length) return;
      const width = 540, rowH = 22, height = data.length * rowH + 6;
      const svg = d3.select(freqWrap).append('svg')
        .attr('viewBox', `0 0 ${width} ${height}`)
        .style('width', '100%')
        .style('display', 'block');
      const x = d3.scaleLinear().domain([0, Math.max(1, data[0].count)]).range([0, 260]);
      const rows = svg.selectAll('g').data(data).join('g')
        .attr('transform', (_, i) => `translate(0, ${i * rowH + 2})`);

      rows.append('text')
        .attr('x', 0).attr('y', 13).attr('font-size', '11').attr('font-family', 'var(--mono, monospace)').attr('fill', 'currentColor')
        .text(d => d.pair);
      rows.append('rect')
        .attr('x', 110).attr('y', 2).attr('height', 14).attr('rx', 3)
        .attr('width', d => x(d.count))
        .attr('fill', (_, i) => i === 0 ? COLORS.gold : COLORS.blue)
        .attr('fill-opacity', (_, i) => i === 0 ? 0.88 : 0.45);
      rows.append('text')
        .attr('x', d => 118 + x(d.count)).attr('y', 13).attr('font-size', '11').attr('font-family', 'var(--mono, monospace)').attr('fill', 'currentColor')
        .text(d => `${d.count}×`);
    }

    function buildTreeData(st) {
      const loNode = st >= 1 ? { name: 'lo (256)', merged: true, children: [{ name: 'l' }, { name: 'o' }] } : null;
      const lowNode = st >= 2 ? { name: 'low (257)', merged: true, children: [loNode, { name: 'w' }] } : null;
      const esNode = st >= 3 ? { name: 'es (258)', merged: true, children: [{ name: 'e' }, { name: 's' }] } : null;
      const estNode = st >= 4 ? { name: 'est (259)', merged: true, children: [esNode, { name: 't' }] } : null;

      const children = [];
      if (lowNode) children.push(lowNode);
      else if (loNode) children.push(loNode, { name: 'w' });
      else children.push({ name: 'l' }, { name: 'o' }, { name: 'w' });

      if (estNode) children.push(estNode);
      else if (esNode) children.push(esNode, { name: 't' });
      else children.push({ name: 'e' }, { name: 's' }, { name: 't' });

      return { name: 'BPE Vocabulary', children };
    }

    function renderD3Tree(st) {
      if (!window.d3) return;
      const d3 = window.d3;
      const width = 540, height = 185;
      const hierarchy = d3.hierarchy(buildTreeData(st));
      const layout = d3.tree().size([width - 60, height - 55]);
      layout(hierarchy);

      d3.select(treeWrap).selectAll('*').remove();
      d3.select(treeWrap).append('div')
        .style('font-family', 'var(--mono, monospace)')
        .style('font-size', '11.5px')
        .style('opacity', '0.78')
        .style('margin-bottom', '4px')
        .text('D3.js BPE merge tree:');

      const svg = d3.select(treeWrap).append('svg')
        .attr('viewBox', `0 0 ${width} ${height}`)
        .style('width', '100%')
        .style('display', 'block');
      const g = svg.append('g').attr('transform', 'translate(30, 24)');

      g.selectAll('path.link')
        .data(hierarchy.links())
        .join('path')
        .attr('fill', 'none')
        .attr('stroke', d => d.target.data.merged ? COLORS.green : COLORS.gray)
        .attr('stroke-opacity', 0.55)
        .attr('stroke-width', 1.6)
        .attr('d', d3.linkVertical().x(d => d.x).y(d => d.y));

      const node = g.selectAll('g.node')
        .data(hierarchy.descendants())
        .join('g')
        .attr('transform', d => `translate(${d.x}, ${d.y})`);

      node.append('rect')
        .attr('x', d => -(d.data.name.length * 3.6 + 10))
        .attr('y', -11)
        .attr('width', d => d.data.name.length * 7.2 + 20)
        .attr('height', 22)
        .attr('rx', 5)
        .attr('fill', d => d.depth === 0 ? COLORS.purple : (d.data.merged ? COLORS.green : COLORS.blue))
        .attr('fill-opacity', d => d.data.merged ? 0.28 : 0.16)
        .attr('stroke', d => d.depth === 0 ? COLORS.purple : (d.data.merged ? COLORS.green : COLORS.blue));

      node.append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', '0.32em')
        .attr('font-size', '11')
        .attr('font-family', 'var(--mono, monospace)')
        .attr('font-weight', d => d.data.merged ? '600' : '400')
        .attr('fill', 'currentColor')
        .text(d => d.data.name);
    }

    function render() {
      const s = steps[step];
      header.textContent = `BPE Merge Step ${step} of ${steps.length - 1} · ${s.tokens.length} tokens remaining`;
      ruleEl.textContent = s.rule;
      chips.replaceChildren();
      s.tokens.forEach(t => {
        const sp = document.createElement('span');
        const isMerged = t.length > 1;
        const col = isMerged ? COLORS.green : COLORS.blue;
        sp.textContent = t;
        sp.style.cssText = `font-family:var(--mono,monospace);font-size:13px;padding:4px 8px;border-radius:4px;border:1px solid ${col};background:${col}${isMerged ? '33' : '1a'};font-weight:${isMerged ? '600' : '400'};`;
        chips.appendChild(sp);
      });
      prevBtn.disabled = step === 0;
      prevBtn.style.opacity = step === 0 ? '0.4' : '1';
      prevBtn.style.cursor = step === 0 ? 'default' : 'pointer';
      nextBtn.textContent = step === steps.length - 1 ? 'Replay' : 'Next merge →';
      renderD3Pairs(step);
      renderD3Tree(step);
    }
    prevBtn.addEventListener('click', () => { step = Math.max(0, step - 1); render(); });
    nextBtn.addEventListener('click', () => { step = (step + 1) % steps.length; render(); });
    render();
  });

  // 19. Chapter 03: Three.js-style 3D Embedding Space
  document.querySelectorAll('[data-ai-widget="ch3-embed3d"]').forEach(root => {
    const pts = [
      { word: 'coffee', x: -95, y: -45, z: 55, c: COLORS.gold, cluster: 'Beverages' },
      { word: 'espresso', x: -120, y: -20, z: 80, c: COLORS.gold, cluster: 'Beverages' },
      { word: 'latte', x: -75, y: -65, z: 30, c: COLORS.gold, cluster: 'Beverages' },
      { word: 'cappuccino', x: -105, y: -60, z: 70, c: COLORS.gold, cluster: 'Beverages' },
      { word: 'king', x: 85, y: -65, z: -45, c: COLORS.purple, cluster: 'Royalty / Gender' },
      { word: 'queen', x: 115, y: -30, z: -75, c: COLORS.purple, cluster: 'Royalty / Gender' },
      { word: 'man', x: 55, y: 15, z: -25, c: COLORS.purple, cluster: 'Royalty / Gender' },
      { word: 'woman', x: 85, y: 50, z: -55, c: COLORS.purple, cluster: 'Royalty / Gender' },
      { word: 'python', x: -20, y: 85, z: 65, c: COLORS.blue, cluster: 'Programming' },
      { word: 'rust', x: 10, y: 105, z: 45, c: COLORS.blue, cluster: 'Programming' },
      { word: 'token', x: -45, y: 70, z: 30, c: COLORS.blue, cluster: 'Programming' },
      { word: 'vector', x: -15, y: 55, z: 85, c: COLORS.blue, cluster: 'Programming' }
    ];

    const scene = createOrbitScene(root, { height: 360, initialYaw: -0.5, initialPitch: 0.28, initialZoom: 1.0 });
    let showAnalogy = false;
    const analogyBtn = scene.addButton('Show analogy', () => {
      showAnalogy = !showAnalogy;
      analogyBtn.textContent = showAnalogy ? 'Hide analogy' : 'Show analogy';
      if (showAnalogy) {
        info.innerHTML = '<strong>3D Vector Analogy:</strong> <code>king − man + woman ≈ queen</code> — parallel offset vectors in embedding space.';
      }
    });
    const info = document.createElement('div');
    info.style.cssText = 'padding:10px 12px;font-size:13px;border-top:1px solid #8883;';
    info.textContent = '3D embedding space: drag to orbit, hover or click any token to inspect its vector and nearest neighbors.';
    scene.wrap.appendChild(info);

    function cosine(a, b) {
      const dot = a.x * b.x + a.y * b.y + a.z * b.z;
      const ma = Math.hypot(a.x, a.y, a.z), mb = Math.hypot(b.x, b.y, b.z);
      return dot / (ma * mb);
    }

    const ctx = scene.canvas.getContext('2d');
    function frame() {
      scene.stepPhysics();
      const { w, h, dpr } = scene.resize();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Draw 3D axes
      const origin = scene.project(0, 0, 0, w, h);
      [[140, 0, 0, 'X'], [0, -140, 0, 'Y'], [0, 0, 140, 'Z']].forEach(([ax, ay, az, label]) => {
        const end = scene.project(ax, ay, az, w, h);
        ctx.beginPath();
        ctx.moveTo(origin.x, origin.y);
        ctx.lineTo(end.x, end.y);
        ctx.strokeStyle = 'rgba(139,146,156,0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = 'rgba(139,146,156,0.75)';
        ctx.font = '10px var(--mono, monospace)';
        ctx.fillText(label, end.x + 4, end.y);
      });

      const proj = pts.map((p, idx) => ({ ...p, idx, s: scene.project(p.x, p.y, p.z, w, h) }));

      // Analogy vectors (king->queen, man->woman)
      const pairs = [[4, 5], [6, 7]];
      ctx.save();
      ctx.setLineDash(showAnalogy ? [] : [4, 4]);
      ctx.strokeStyle = showAnalogy ? COLORS.gold : COLORS.purple;
      ctx.lineWidth = showAnalogy ? 2.4 : 1.2;
      ctx.globalAlpha = showAnalogy ? 0.95 : 0.55;
      pairs.forEach(([i, j]) => {
        ctx.beginPath();
        ctx.moveTo(proj[i].s.x, proj[i].s.y);
        ctx.lineTo(proj[j].s.x, proj[j].s.y);
        ctx.stroke();
      });
      if (showAnalogy) {
        // Also connect man -> king and woman -> queen to show parallelogram
        [[6, 4], [7, 5]].forEach(([i, j]) => {
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = COLORS.purple;
          ctx.beginPath();
          ctx.moveTo(proj[i].s.x, proj[i].s.y);
          ctx.lineTo(proj[j].s.x, proj[j].s.y);
          ctx.stroke();
        });
      }
      ctx.restore();

      let hovered = null, best = 20;
      proj.forEach(p => {
        const d = Math.hypot(p.s.x - scene.state.pointerX, p.s.y - scene.state.pointerY);
        if (d < best) { best = d; hovered = p; }
      });
      if (hovered) {
        const neighbors = pts
          .filter(o => o.word !== hovered.word)
          .map(o => ({ word: o.word, sim: cosine(hovered, o) }))
          .sort((a, b) => b.sim - a.sim)
          .slice(0, 2);
        info.innerHTML = `<strong>“${hovered.word}”</strong> (${hovered.cluster}) · 3D vector: <code>[${(hovered.x / 100).toFixed(2)}, ${(hovered.y / 100).toFixed(2)}, ${(hovered.z / 100).toFixed(2)}]</code> · Nearest: <em>${neighbors[0].word}</em> (${neighbors[0].sim.toFixed(2)}), <em>${neighbors[1].word}</em> (${neighbors[1].sim.toFixed(2)})`;
      }

      proj.sort((a, b) => b.s.z - a.s.z).forEach(p => {
        const r = 9 * p.s.scale;
        const isHov = hovered && hovered.word === p.word;
        const grad = ctx.createRadialGradient(p.s.x - r * 0.3, p.s.y - r * 0.3, r * 0.15, p.s.x, p.s.y, r);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.35, p.c);
        grad.addColorStop(1, '#232834');
        ctx.beginPath();
        ctx.arc(p.s.x, p.s.y, isHov ? r * 1.35 : r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = isHov ? 2 : 1;
        ctx.strokeStyle = isHov ? COLORS.gold : 'rgba(255,255,255,0.4)';
        ctx.stroke();

        ctx.fillStyle = getComputedStyle(root).color || '#1b1b1e';
        ctx.font = `${isHov ? '600' : '400'} ${Math.max(10, Math.round(12 * p.s.scale))}px var(--mono, monospace)`;
        ctx.textAlign = 'center';
        ctx.fillText(p.word, p.s.x, p.s.y - r - 5);
      });

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });

  // 20. Chapter 03: D3.js Sliding-Window DataLoader Visualizer
  document.querySelectorAll('[data-ai-widget="ch3-window-d3"]').forEach(root => {
    const tokens = ['I', 'HAD', 'always', 'thought', 'Jack', 'Gisburn', 'rather', 'a', 'cheap', 'genius'];
    let maxLen = 4;
    let stride = 2;

    const panel = document.createElement('div');
    panel.style.cssText = 'border:1px solid #8885;border-radius:10px;padding:1rem;margin:1.5rem 0;';

    const controls = document.createElement('div');
    controls.style.cssText = 'display:flex;flex-wrap:wrap;gap:18px;align-items:center;margin-bottom:10px;font-family:var(--mono,monospace);font-size:12.5px;';

    function makeSlider(label, min, max, val, onChange) {
      const lbl = document.createElement('label');
      lbl.style.cssText = 'display:inline-flex;align-items:center;gap:8px;';
      const sp = document.createElement('span');
      const strong = document.createElement('strong');
      strong.textContent = String(val);
      sp.textContent = label + ' ';
      sp.appendChild(strong);
      const inp = document.createElement('input');
      inp.type = 'range';
      inp.min = String(min);
      inp.max = String(max);
      inp.value = String(val);
      inp.style.width = '90px';
      inp.addEventListener('input', () => {
        const v = Number(inp.value);
        strong.textContent = String(v);
        onChange(v);
      });
      lbl.append(sp, inp);
      return lbl;
    }

    const stats = document.createElement('span');
    stats.style.opacity = '0.85';
    controls.append(
      makeSlider('max_length:', 2, 5, maxLen, v => { maxLen = v; render(); }),
      makeSlider('stride:', 1, 5, stride, v => { stride = v; render(); }),
      stats
    );

    const chart = document.createElement('div');
    panel.append(controls, chart);
    root.replaceChildren(panel);

    function render() {
      if (!window.d3) return;
      const d3 = window.d3;
      const windows = [];
      for (let i = 0; i < tokens.length - maxLen; i += stride) {
        windows.push({ start: i, input: tokens.slice(i, i + maxLen), target: tokens[i + maxLen] });
      }
      const overlap = stride < maxLen ? Math.round(((maxLen - stride) / maxLen) * 100) : 0;
      stats.textContent = `Windows: ${windows.length} · Overlap: ${overlap}%`;

      const cellW = 54, gap = 4, padL = 68;
      const width = padL + tokens.length * (cellW + gap) + 20;
      const height = 56 + windows.length * 34;

      d3.select(chart).selectAll('*').remove();
      const svg = d3.select(chart).append('svg')
        .attr('viewBox', `0 0 ${width} ${height}`)
        .style('width', '100%')
        .style('display', 'block');

      // Token tape row
      svg.append('text').attr('x', 0).attr('y', 22).attr('font-size', '11').attr('font-family', 'var(--mono, monospace)').attr('fill', 'currentColor').attr('opacity', 0.75).text('Tokens');
      const tape = svg.selectAll('g.tok').data(tokens).join('g')
        .attr('transform', (_, i) => `translate(${padL + i * (cellW + gap)}, 6)`);
      tape.append('rect').attr('width', cellW).attr('height', 24).attr('rx', 4)
        .attr('fill', COLORS.gray).attr('fill-opacity', 0.18).attr('stroke', COLORS.gray);
      tape.append('text').attr('x', cellW / 2).attr('y', 16).attr('text-anchor', 'middle')
        .attr('font-size', '11').attr('font-family', 'var(--mono, monospace)').attr('fill', 'currentColor')
        .text(d => d);

      // Sliding windows
      windows.forEach((w, rIdx) => {
        const y = 46 + rIdx * 34;
        const g = svg.append('g').attr('transform', `translate(0, ${y})`);
        g.append('text').attr('x', 0).attr('y', 16).attr('font-size', '11').attr('font-family', 'var(--mono, monospace)').attr('fill', 'currentColor').attr('opacity', 0.75)
          .text(`Win ${rIdx + 1}`);

        // Input span
        const inX = padL + w.start * (cellW + gap);
        const inW = maxLen * cellW + (maxLen - 1) * gap;
        g.append('rect').attr('x', inX).attr('y', 0).attr('width', inW).attr('height', 24).attr('rx', 4)
          .attr('fill', COLORS.blue).attr('fill-opacity', 0.25).attr('stroke', COLORS.blue);
        g.append('text').attr('x', inX + inW / 2).attr('y', 16).attr('text-anchor', 'middle')
          .attr('font-size', '10.5').attr('font-family', 'var(--mono, monospace)').attr('fill', 'currentColor')
          .text(`input[${w.start}:${w.start + maxLen}]`);

        // Target token
        const tgtX = padL + (w.start + maxLen) * (cellW + gap);
        g.append('rect').attr('x', tgtX).attr('y', 0).attr('width', cellW).attr('height', 24).attr('rx', 4)
          .attr('fill', COLORS.green).attr('fill-opacity', 0.3).attr('stroke', COLORS.green);
        g.append('text').attr('x', tgtX + cellW / 2).attr('y', 16).attr('text-anchor', 'middle')
          .attr('font-size', '10.5').attr('font-weight', '600').attr('font-family', 'var(--mono, monospace)').attr('fill', 'currentColor')
          .text(w.target);
      });
    }

    render();
  });

  // 21. Chapter 03: D3.js Multilingual Fertility & Cost Chart
  document.querySelectorAll('[data-ai-widget="ch3-fertility-d3"]').forEach(root => {
    const langs = [
      { lang: 'English', text: 'A cappuccino costs 180.', words: 4, tokens: 6, color: COLORS.green },
      { lang: 'Spanish', text: 'Un capuchino cuesta 180.', words: 4, tokens: 7, color: COLORS.blue },
      { lang: 'Hindi', text: 'एक कैपुचीनो की कीमत 180 है।', words: 6, tokens: 19, color: COLORS.gold },
      { lang: 'Japanese', text: 'カプチーノは180円です。', words: 4, tokens: 14, color: COLORS.purple }
    ];
    const data = langs.map(d => ({ ...d, fertility: d.tokens / d.words }));

    const panel = document.createElement('div');
    panel.style.cssText = 'border:1px solid #8885;border-radius:10px;padding:1rem;margin:1.5rem 0;';
    const title = document.createElement('div');
    title.style.cssText = 'font-family:var(--mono,monospace);font-size:12px;opacity:.8;margin-bottom:8px;';
    title.textContent = 'D3.js Multilingual Fertility (illustrative tokens / word on the same sentence):';
    const chart = document.createElement('div');
    panel.append(title, chart);
    root.replaceChildren(panel);

    if (!window.d3) return;
    const d3 = window.d3;
    const width = 560, rowH = 32, height = data.length * rowH + 10;
    const svg = d3.select(chart).append('svg')
      .attr('viewBox', `0 0 ${width} ${height}`)
      .style('width', '100%')
      .style('display', 'block');

    const x = d3.scaleLinear().domain([0, 4]).range([0, 260]);
    const rows = svg.selectAll('g').data(data).join('g')
      .attr('transform', (_, i) => `translate(0, ${i * rowH + 4})`);

    rows.append('text').attr('x', 0).attr('y', 16).attr('font-size', '11.5').attr('font-family', 'var(--mono, monospace)').attr('fill', 'currentColor')
      .text(d => d.lang);
    rows.append('rect').attr('x', 90).attr('y', 4).attr('height', 18).attr('rx', 4)
      .attr('width', d => x(d.fertility))
      .attr('fill', d => d.color)
      .attr('fill-opacity', 0.65);
    rows.append('text').attr('x', d => 98 + x(d.fertility)).attr('y', 16).attr('font-size', '11').attr('font-family', 'var(--mono, monospace)').attr('fill', 'currentColor')
      .text(d => `${d.fertility.toFixed(2)} tok/word (${d.tokens} tok)`);
  });

  // 22. Read-Only .ipynb Codeblock Viewer + Jupyter Notebook Link
  async function renderNotebook(root) {
    const src = root.getAttribute('data-notebook');
    if (!src) return;

    const embedded = root.querySelector('template[data-notebook-content]');
    const panel = document.createElement('div');
    panel.style.cssText = 'border:1px solid #8885;border-radius:10px;padding:1rem;margin:1.5rem 0;';

    const topBar = document.createElement('div');
    topBar.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding-bottom:10px;border-bottom:1px solid #8883;margin-bottom:12px;';

    const title = document.createElement('span');
    title.style.cssText = 'font-family:var(--mono,monospace);font-size:12px;opacity:.8;';
    title.textContent = 'Jupyter Notebook Preview (read-only)';

    const openLink = document.createElement('a');
    openLink.href = src;
    openLink.setAttribute('download', '');
    openLink.textContent = 'Open / Download .ipynb ↗';
    openLink.style.cssText = 'font-family:var(--mono,monospace);font-size:12px;text-decoration:none;border:1px solid #7699b7;background:#7699b71c;padding:4px 10px;border-radius:5px;';

    topBar.append(title);
    if (!embedded) topBar.append(openLink);
    const cellsWrap = document.createElement('div');
    cellsWrap.style.cssText = 'display:flex;flex-direction:column;gap:12px;';
    panel.append(topBar, cellsWrap);
    root.replaceChildren(panel);

    let nb;
    try {
      if (embedded) {
        nb = JSON.parse(embedded.content.textContent);
      } else {
        const res = await fetch(src);
        if (!res.ok) throw new Error('Notebook request failed');
        nb = await res.json();
      }
      if (!Array.isArray(nb?.cells)) throw new Error('Missing notebook cells');
    } catch {
      title.textContent = 'Preview unavailable. Download the notebook to view it.';
      return;
    }

    let codeIdx = 0;
    nb.cells.forEach(cell => {
      const text = Array.isArray(cell.source) ? cell.source.join('') : (cell.source || '');
      if (cell.cell_type === 'markdown') {
        const md = document.createElement('div');
        md.style.cssText = 'font-size:.93rem;line-height:1.45;padding:4px 2px;overflow-wrap:anywhere;';
        const [firstLine, ...rest] = text.trim().split('\n');
        const heading = document.createElement('strong');
        heading.textContent = firstLine.replace(/^#+\s*/, '');
        md.append(heading);
        if (rest.length) {
          const prose = document.createElement('div');
          prose.style.cssText = 'opacity:.78;font-size:.86rem;margin-top:2px;white-space:pre-line;';
          prose.textContent = rest.join('\n').trim();
          md.append(prose);
        }
        cellsWrap.appendChild(md);
        return;
      }
      if (cell.cell_type !== 'code') return;

      codeIdx += 1;
      const box = document.createElement('div');
      box.style.cssText = 'border:1px solid #8884;border-radius:8px;overflow:hidden;';

      const hdr = document.createElement('div');
      hdr.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:5px 10px;border-bottom:1px solid #8883;font-family:var(--mono,monospace);font-size:11.5px;background:#8881;';
      const lbl = document.createElement('span');
      lbl.style.opacity = '.75';
      lbl.textContent = `Cell [${codeIdx}] · Python`;

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.textContent = 'Copy';
      copyBtn.style.cssText = 'font:inherit;color:inherit;background:transparent;border:1px solid #8886;padding:2px 8px;border-radius:4px;cursor:pointer;';
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(text);
          copyBtn.textContent = 'Copied ✓';
          setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1200);
        } catch {
          copyBtn.textContent = 'Copy failed';
        }
      });
      hdr.append(lbl, copyBtn);

      const pre = document.createElement('pre');
      pre.style.cssText = 'margin:0;padding:10px 12px;border:0;border-radius:0;overflow-x:auto;font-family:var(--mono,monospace);font-size:12.5px;line-height:1.45;background:transparent;';
      const code = document.createElement('code');
      code.textContent = text;
      pre.appendChild(code);

      box.append(hdr, pre);
      cellsWrap.appendChild(box);
    });
  }

  document.querySelectorAll('[data-notebook]').forEach(root => {
    const disclosure = root.closest('details');
    if (!disclosure || disclosure.open) {
      renderNotebook(root);
      return;
    }

    function previewOnOpen() {
      if (!disclosure.open) return;
      disclosure.removeEventListener('toggle', previewOnOpen);
      renderNotebook(root);
    }
    disclosure.addEventListener('toggle', previewOnOpen);
  });

  // 23. Chapter 04: D3.js Three Rulers (Q=[1,0], A=[2,0], B=[1,1])
  document.querySelectorAll('[data-ai-widget="ch4-sim-d3"]').forEach(root => {
    const Q = [1, 0];
    let A = [2, 0];
    let B = [1, 1];
    let ruler = 'euclidean'; // 'euclidean' | 'dot' | 'cosine'

    const panel = document.createElement('div');
    panel.style.cssText = 'border:1px solid #8885;border-radius:10px;padding:1rem;margin:1.5rem 0;';

    const rulerRow = document.createElement('div');
    rulerRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;';
    const rulers = [
      { id: 'euclidean', label: 'Euclidean distance (smaller wins)' },
      { id: 'dot', label: 'Dot product (larger wins)' },
      { id: 'cosine', label: 'Cosine similarity (larger wins)' }
    ];
    const rBtns = rulers.map(r => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = r.label;
      b.style.cssText = 'font-family:var(--mono,monospace);font-size:12px;color:inherit;background:transparent;border:1px solid #8886;padding:4px 8px;border-radius:5px;cursor:pointer;';
      b.addEventListener('click', () => { ruler = r.id; render(); });
      rulerRow.appendChild(b);
      return { id: r.id, btn: b };
    });

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.textContent = 'Reset A=[2,0], B=[1,1]';
    resetBtn.style.cssText = 'font-family:var(--mono,monospace);font-size:12px;color:inherit;background:transparent;border:1px solid #8886;padding:4px 8px;border-radius:5px;cursor:pointer;margin-left:auto;';
    resetBtn.addEventListener('click', () => { A = [2, 0]; B = [1, 1]; render(); });
    rulerRow.appendChild(resetBtn);

    const summary = document.createElement('div');
    summary.style.cssText = 'font-family:var(--mono,monospace);font-size:12.5px;margin-bottom:8px;';
    const chart = document.createElement('div');
    panel.append(rulerRow, summary, chart);
    root.replaceChildren(panel);

    function score(v) {
      if (ruler === 'euclidean') return Math.hypot(Q[0] - v[0], Q[1] - v[1]);
      if (ruler === 'dot') return Q[0] * v[0] + Q[1] * v[1];
      return (Q[0] * v[0] + Q[1] * v[1]) / (Math.hypot(Q[0], Q[1]) * Math.hypot(v[0], v[1]));
    }

    function render() {
      rBtns.forEach(({ id, btn }) => {
        const sel = id === ruler;
        btn.style.background = sel ? '#7699b72a' : 'transparent';
        btn.style.borderColor = sel ? COLORS.blue : '#8886';
        btn.style.fontWeight = sel ? '600' : '400';
      });

      const sA = score(A), sB = score(B);
      let winner = 'Tie';
      if (Math.abs(sA - sB) > 1e-6) {
        winner = ruler === 'euclidean' ? (sA < sB ? 'A wins' : 'B wins') : (sA > sB ? 'A wins' : 'B wins');
      }
      summary.innerHTML = `<strong>Q = [1, 0]</strong> · A = [${A[0].toFixed(1)}, ${A[1].toFixed(1)}] → <code>${sA.toFixed(3)}</code> · B = [${B[0].toFixed(1)}, ${B[1].toFixed(1)}] → <code>${sB.toFixed(3)}</code> · <strong>Result: ${winner}</strong>`;

      if (!window.d3) return;
      const d3 = window.d3;
      const w = 520, h = 230, ox = 90, oy = 185, scale = 110;
      d3.select(chart).selectAll('*').remove();
      const svg = d3.select(chart).append('svg').attr('viewBox', `0 0 ${w} ${h}`).style('width', '100%').style('display', 'block');

      // Axes & unit circle
      svg.append('line').attr('x1', ox - 30).attr('y1', oy).attr('x2', ox + 270).attr('y2', oy).attr('stroke', COLORS.gray).attr('opacity', 0.35);
      svg.append('line').attr('x1', ox).attr('y1', oy + 25).attr('x2', ox).attr('y2', oy - 160).attr('stroke', COLORS.gray).attr('opacity', 0.35);
      svg.append('circle').attr('cx', ox).attr('cy', oy).attr('r', scale).attr('fill', 'none').attr('stroke', COLORS.gray).attr('stroke-dasharray', '3 3').attr('opacity', 0.35);

      const pt = v => [ox + v[0] * scale, oy - v[1] * scale];
      const [qx, qy] = pt(Q), [ax, ay] = pt(A), [bx, by] = pt(B);

      if (ruler === 'euclidean') {
        svg.append('line').attr('x1', qx).attr('y1', qy).attr('x2', ax).attr('y2', ay).attr('stroke', COLORS.gold).attr('stroke-dasharray', '4 3').attr('stroke-width', 2);
        svg.append('line').attr('x1', qx).attr('y1', qy).attr('x2', bx).attr('y2', by).attr('stroke', COLORS.gold).attr('stroke-dasharray', '4 3').attr('stroke-width', 2);
      }

      [
        { name: 'Q [1,0]', x: qx, y: qy, c: COLORS.blue },
        { name: 'A', x: ax, y: ay, c: COLORS.green },
        { name: 'B', x: bx, y: by, c: COLORS.purple }
      ].forEach(p => {
        svg.append('line').attr('x1', ox).attr('y1', oy).attr('x2', p.x).attr('y2', p.y).attr('stroke', p.c).attr('stroke-width', 2.6);
        svg.append('circle').attr('cx', p.x).attr('cy', p.y).attr('r', 5.5).attr('fill', p.c);
        svg.append('text').attr('x', p.x + 8).attr('y', p.y - 6).attr('font-size', '11.5').attr('font-family', 'var(--mono, monospace)').attr('fill', p.c).text(p.name);
      });
    }
    render();
  });

  // 24. Chapter 04: 3D Semantic Retrieval Space
  document.querySelectorAll('[data-ai-widget="ch4-embed3d"]').forEach(root => {
    const docs = [
      { id: 'D1', text: 'P200 Manual p.14: 2 amber blinks = roller wear', x: -95, y: -55, z: 65, c: COLORS.gold },
      { id: 'D2', text: 'P200 Parts: Replacement feed roller #RJ-200', x: -75, y: -35, z: 85, c: COLORS.gold },
      { id: 'D3', text: 'Warranty Policy: Free parts within 12 months', x: -45, y: -75, z: 35, c: COLORS.gold },
      { id: 'D4', text: 'Menu: Cappuccino ₹180 · Available today', x: 95, y: -30, z: -55, c: COLORS.green },
      { id: 'D5', text: 'Menu: Espresso ₹140 · Latte ₹220', x: 110, y: -10, z: -30, c: COLORS.green },
      { id: 'D6', text: 'Wi-Fi Setup: Hold WPS button 5 seconds', x: -15, y: 85, z: -65, c: COLORS.purple },
      { id: 'D7', text: 'Network Guide: Reconnect printer to 2.4GHz', x: 15, y: 95, z: -45, c: COLORS.purple }
    ];
    const queries = [
      { label: 'Query: "amber light blinks twice"', x: -85, y: -48, z: 72 },
      { label: 'Query: "coffee under ₹200?"', x: 100, y: -22, z: -45 },
      { label: 'Query: "reset printer Wi-Fi"', x: 0, y: 88, z: -55 }
    ];
    let qIdx = 0;

    const scene = createOrbitScene(root, { height: 350, initialYaw: -0.5, initialPitch: 0.25, initialZoom: 1.0 });
    const qBtn = scene.addButton('Next query', () => {
      qIdx = (qIdx + 1) % queries.length;
      updateInfo();
    });
    const info = document.createElement('div');
    info.style.cssText = 'padding:10px 12px;font-size:13px;border-top:1px solid #8883;line-height:1.45;';
    scene.wrap.appendChild(info);

    function cos(a, b) {
      return (a.x * b.x + a.y * b.y + a.z * b.z) / (Math.hypot(a.x, a.y, a.z) * Math.hypot(b.x, b.y, b.z));
    }
    function updateInfo() {
      const q = queries[qIdx];
      const top2 = docs.map(d => ({ ...d, sim: cos(q, d) })).sort((a, b) => b.sim - a.sim).slice(0, 2);
      info.innerHTML = `<strong>${q.label}</strong><br>Top-2 retrieved: <code>${top2[0].id}</code> (${top2[0].sim.toFixed(2)}: ${top2[0].text}) · <code>${top2[1].id}</code> (${top2[1].sim.toFixed(2)})`;
    }
    updateInfo();

    const ctx = scene.canvas.getContext('2d');
    function frame() {
      scene.stepPhysics();
      const { w, h, dpr } = scene.resize();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const q = queries[qIdx];
      const qProj = scene.project(q.x, q.y, q.z, w, h);
      const ranked = docs.map(d => ({ ...d, sim: cos(q, d), p: scene.project(d.x, d.y, d.z, w, h) }));
      const topIds = new Set([...ranked].sort((a, b) => b.sim - a.sim).slice(0, 2).map(d => d.id));

      ranked.forEach(d => {
        const isTop = topIds.has(d.id);
        ctx.beginPath();
        ctx.moveTo(qProj.x, qProj.y);
        ctx.lineTo(d.p.x, d.p.y);
        ctx.strokeStyle = isTop ? COLORS.green : COLORS.gray;
        ctx.lineWidth = isTop ? 2.2 : 0.7;
        ctx.globalAlpha = isTop ? 0.85 : 0.16;
        ctx.stroke();
      });
      ctx.globalAlpha = 1;

      const allPts = [
        ...ranked.map(d => ({ ...d, isQuery: false, isTop: topIds.has(d.id) })),
        { id: 'QUERY', x: q.x, y: q.y, z: q.z, c: COLORS.blue, p: qProj, isQuery: true, isTop: true }
      ].sort((a, b) => b.p.z - a.p.z);

      allPts.forEach(pt => {
        const r = (pt.isQuery ? 11 : 8.5) * pt.p.scale;
        ctx.beginPath();
        ctx.arc(pt.p.x, pt.p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = pt.isQuery ? COLORS.red : pt.c;
        ctx.globalAlpha = pt.isTop ? 1 : 0.45;
        ctx.fill();
        ctx.lineWidth = pt.isTop ? 2 : 1;
        ctx.strokeStyle = pt.isQuery ? '#ffffff' : (pt.isTop ? COLORS.gold : 'rgba(255,255,255,0.4)');
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = getComputedStyle(root).color || '#1b1b1e';
        ctx.font = `${pt.isTop ? '600' : '400'} 11px var(--mono, monospace)`;
        ctx.textAlign = 'center';
        ctx.fillText(pt.id, pt.p.x, pt.p.y - r - 4);
      });

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });

  // 25. Chapter 04: D3.js Hybrid Retrieval (BM25 + Dense RRF)
  document.querySelectorAll('[data-ai-widget="ch4-hybrid-d3"]').forEach(root => {
    const docs = [
      { id: 'P200 Manual p.14 · Part #RJ-200 roller replacement', bm25Rank: 1, denseRank: 3 },
      { id: 'Troubleshooting: Amber LED blink patterns', bm25Rank: 3, denseRank: 1 },
      { id: 'Paper jam & feed assembly overview', bm25Rank: 4, denseRank: 2 },
      { id: 'P200 Warranty & shipping FAQ (#RJ-200)', bm25Rank: 2, denseRank: 5 }
    ];
    let alpha = 0.5; // 0 = pure BM25, 1 = pure Dense

    const panel = document.createElement('div');
    panel.style.cssText = 'border:1px solid #8885;border-radius:10px;padding:1rem;margin:1.5rem 0;';
    const header = document.createElement('div');
    header.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;font-family:var(--mono,monospace);font-size:12px;';
    const qLbl = document.createElement('span');
    qLbl.innerHTML = 'Query: <strong>“P200 RJ-200 roller blinking”</strong>';
    const sliderLbl = document.createElement('label');
    sliderLbl.style.cssText = 'display:inline-flex;align-items:center;gap:8px;';
    const sliderVal = document.createElement('strong');
    sliderVal.textContent = '50% BM25 / 50% Dense';
    const slider = document.createElement('input');
    slider.type = 'range'; slider.min = '0'; slider.max = '1'; slider.step = '0.1'; slider.value = '0.5';
    slider.style.width = '110px';
    sliderLbl.append('Blend:', slider, sliderVal);
    header.append(qLbl, sliderLbl);

    const chart = document.createElement('div');
    panel.append(header, chart);
    root.replaceChildren(panel);

    function render() {
      const k = 2;
      const scored = docs.map(d => {
        const bm25Score = 1 / (k + d.bm25Rank);
        const denseScore = 1 / (k + d.denseRank);
        const total = (1 - alpha) * bm25Score + alpha * denseScore;
        return { ...d, total };
      }).sort((a, b) => b.total - a.total);

      sliderVal.textContent = `${Math.round((1 - alpha) * 100)}% BM25 / ${Math.round(alpha * 100)}% Dense`;
      if (!window.d3) return;
      const d3 = window.d3;
      const width = 580, rowH = 34, height = scored.length * rowH + 8;
      d3.select(chart).selectAll('*').remove();
      const svg = d3.select(chart).append('svg').attr('viewBox', `0 0 ${width} ${height}`).style('width', '100%').style('display', 'block');
      const x = d3.scaleLinear().domain([0, 0.35]).range([0, 180]);

      const rows = svg.selectAll('g').data(scored).join('g').attr('transform', (_, i) => `translate(0, ${i * rowH + 4})`);
      rows.append('text').attr('x', 0).attr('y', 16).attr('font-size', '11').attr('font-family', 'var(--mono, monospace)').attr('fill', 'currentColor')
        .text((d, i) => `#${i + 1} ${d.id.slice(0, 40)}`);
      rows.append('rect').attr('x', 310).attr('y', 4).attr('height', 18).attr('rx', 4)
        .attr('width', d => x(d.total))
        .attr('fill', (_, i) => i === 0 ? COLORS.green : COLORS.blue)
        .attr('fill-opacity', (_, i) => i === 0 ? 0.8 : 0.45);
      rows.append('text').attr('x', d => 318 + x(d.total)).attr('y', 16).attr('font-size', '11').attr('font-family', 'var(--mono, monospace)').attr('fill', 'currentColor')
        .text(d => d.total.toFixed(3));
    }

    slider.addEventListener('input', () => { alpha = Number(slider.value); render(); });
    render();
  });

  // 26. Chapter 05: D3.js Causal Self-Attention Matrix
  document.querySelectorAll('[data-ai-widget="ch5-attn-d3"]').forEach(root => {
    const tokens = ['The', 'river', 'bank', 'flooded', 'today'];
    const weights = [
      [1.00, 0, 0, 0, 0],
      [0.25, 0.75, 0, 0, 0],
      [0.08, 0.68, 0.24, 0, 0],
      [0.05, 0.32, 0.48, 0.15, 0],
      [0.04, 0.14, 0.22, 0.45, 0.15]
    ];
    let selected = 2; // "bank"

    const panel = document.createElement('div');
    panel.style.cssText = 'border:1px solid #8885;border-radius:10px;padding:1rem;margin:1.5rem 0;';
    const btnRow = document.createElement('div');
    btnRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;';
    const info = document.createElement('div');
    info.style.cssText = 'font-family:var(--mono,monospace);font-size:12px;margin-bottom:8px;opacity:.85;';
    const chart = document.createElement('div');
    panel.append(btnRow, info, chart);
    root.replaceChildren(panel);

    const btns = tokens.map((t, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = `${i + 1}. "${t}"`;
      b.style.cssText = 'font-family:var(--mono,monospace);font-size:12px;color:inherit;background:transparent;border:1px solid #8886;padding:4px 8px;border-radius:5px;cursor:pointer;';
      b.addEventListener('click', () => { selected = i; render(); });
      btnRow.appendChild(b);
      return b;
    });

    function render() {
      btns.forEach((b, i) => {
        const sel = i === selected;
        b.style.background = sel ? '#7699b72a' : 'transparent';
        b.style.borderColor = sel ? COLORS.blue : '#8886';
        b.style.fontWeight = sel ? '600' : '400';
      });
      const row = weights[selected];
      info.innerHTML = `Query token: <strong>"${tokens[selected]}"</strong> — future positions (&gt; ${selected + 1}) are masked to 0.`;

      if (!window.d3) return;
      const d3 = window.d3;
      const w = 520, rowH = 26, h = tokens.length * rowH + 8;
      d3.select(chart).selectAll('*').remove();
      const svg = d3.select(chart).append('svg').attr('viewBox', `0 0 ${w} ${h}`).style('width', '100%').style('display', 'block');
      const x = d3.scaleLinear().domain([0, 1]).range([0, 260]);

      const g = svg.selectAll('g').data(tokens.map((t, j) => ({ t, w: row[j], masked: j > selected })))
        .join('g').attr('transform', (_, j) => `translate(0, ${j * rowH + 4})`);

      g.append('text').attr('x', 0).attr('y', 15).attr('font-size', '11.5').attr('font-family', 'var(--mono, monospace)').attr('fill', 'currentColor')
        .attr('opacity', d => d.masked ? 0.35 : 1)
        .text(d => d.t);
      g.append('rect').attr('x', 95).attr('y', 3).attr('height', 16).attr('rx', 3)
        .attr('width', d => d.masked ? 2 : Math.max(4, x(d.w)))
        .attr('fill', d => d.masked ? COLORS.gray : COLORS.purple)
        .attr('fill-opacity', d => d.masked ? 0.2 : 0.72);
      g.append('text').attr('x', d => 103 + (d.masked ? 2 : Math.max(4, x(d.w)))).attr('y', 15).attr('font-size', '11').attr('font-family', 'var(--mono, monospace)').attr('fill', 'currentColor')
        .attr('opacity', d => d.masked ? 0.45 : 1)
        .text(d => d.masked ? 'masked (-∞)' : `${(d.w * 100).toFixed(0)}%`);
    }
    render();
  });

  // 27. Chapter 05: 3D Transformer Architecture
  document.querySelectorAll('[data-ai-widget="ch5-transformer3d"]').forEach(root => {
    const blocks = [
      { title: 'LM Head & Softmax', sub: 'Hidden → Vocabulary logits', color: COLORS.green },
      { title: 'Final RMSNorm', sub: 'Stabilize activations', color: COLORS.gray },
      { title: 'Feed-Forward MLP', sub: 'Per-token non-linear transform', color: COLORS.gold },
      { title: 'Causal Self-Attention', sub: 'Q · Kᵀ / √d → mix Values', color: COLORS.purple },
      { title: 'Token + Pos Embeddings', sub: 'ID → dense vector', color: COLORS.blue }
    ];
    const scene = createOrbitScene(root, { height: 350, initialYaw: -0.58, initialPitch: 0.36, initialZoom: 0.96 });
    let pulse = 0;
    let pulsing = true;
    const pulseBtn = scene.addButton('Pause pulse', () => {
      pulsing = !pulsing;
      pulseBtn.textContent = pulsing ? 'Pause pulse' : 'Pulse forward pass';
    });
    const info = document.createElement('div');
    info.style.cssText = 'padding:10px 12px;font-size:13px;border-top:1px solid #8883;';
    info.textContent = '3D Transformer block: drag to orbit. Signal flows bottom-up from embeddings to next-token probabilities.';
    scene.wrap.appendChild(info);

    const ctx = scene.canvas.getContext('2d');
    function hexToRgba(hex, a) {
      const n = parseInt(hex.slice(1), 16);
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
    }
    function drawPoly(pts, fill, stroke, lw = 1.2) {
      ctx.beginPath();
      pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    }

    function frame() {
      scene.stepPhysics();
      const { w, h, dpr } = scene.resize();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (pulsing) pulse = (pulse + 0.025) % blocks.length;
      const activeIdx = blocks.length - 1 - Math.floor(pulse);

      const slabW = 115, slabD = 70, slabH = 14, gap = 52;
      const startY = -((blocks.length - 1) * gap) / 2;

      const slabs = blocks.map((b, idx) => {
        const y0 = startY + idx * gap, y1 = y0 + slabH;
        const corners = [
          [-slabW, y0, -slabD], [slabW, y0, -slabD], [slabW, y0, slabD], [-slabW, y0, slabD],
          [-slabW, y1, -slabD], [slabW, y1, -slabD], [slabW, y1, slabD], [-slabW, y1, slabD]
        ].map(([x, y, z]) => scene.project(x, y, z, w, h));
        const center = scene.project(0, y0 + slabH / 2, 0, w, h);
        return { idx, b, corners, center };
      });

      slabs.sort((a, b) => b.center.z - a.center.z).forEach(({ idx, b, corners, center }) => {
        const active = pulsing && idx === activeIdx;
        const top = [corners[0], corners[1], corners[2], corners[3]];
        const faces = [
          [corners[0], corners[1], corners[5], corners[4]],
          [corners[1], corners[2], corners[6], corners[5]],
          [corners[2], corners[3], corners[7], corners[6]],
          [corners[3], corners[0], corners[4], corners[7]]
        ];
        faces.sort((a, b) => (b[0].z + b[2].z) - (a[0].z + a[2].z)).forEach(f => {
          drawPoly(f, hexToRgba(b.color, active ? 0.5 : 0.24), hexToRgba(b.color, 0.85), active ? 1.8 : 1);
        });
        drawPoly(top, hexToRgba(b.color, active ? 0.68 : 0.38), active ? COLORS.gold : hexToRgba(b.color, 0.95), active ? 2 : 1.1);
        ctx.fillStyle = getComputedStyle(root).color || '#1b1b1e';
        ctx.textAlign = 'center';
        ctx.font = `600 ${Math.max(10, Math.round(12 * center.scale))}px Georgia, serif`;
        ctx.fillText(b.title, center.x, center.y - 2);
      });

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });

  // 28. Chapter 05: D3.js Temperature & Top-K Sampling Playground
  document.querySelectorAll('[data-ai-widget="ch5-sampling-d3"]').forEach(root => {
    const vocab = [
      { tok: 'blue', logit: 3.1 },
      { tok: 'clear', logit: 2.2 },
      { tok: 'bright', logit: 1.5 },
      { tok: 'grey', logit: 0.9 },
      { tok: 'purple', logit: 0.1 }
    ];
    let temp = 0.7;
    let topK = 5;

    const panel = document.createElement('div');
    panel.style.cssText = 'border:1px solid #8885;border-radius:10px;padding:1rem;margin:1.5rem 0;';
    const controls = document.createElement('div');
    controls.style.cssText = 'display:flex;flex-wrap:wrap;gap:18px;align-items:center;margin-bottom:10px;font-family:var(--mono,monospace);font-size:12.5px;';

    function makeSlider(label, min, max, step, val, fmt, onChange) {
      const lbl = document.createElement('label');
      lbl.style.cssText = 'display:inline-flex;align-items:center;gap:8px;';
      const strong = document.createElement('strong');
      strong.textContent = fmt(val);
      const inp = document.createElement('input');
      inp.type = 'range'; inp.min = String(min); inp.max = String(max); inp.step = String(step); inp.value = String(val);
      inp.style.width = '95px';
      inp.addEventListener('input', () => {
        const v = Number(inp.value);
        strong.textContent = fmt(v);
        onChange(v);
      });
      lbl.append(label, inp, strong);
      return lbl;
    }

    controls.append(
      makeSlider('Temp:', 0.1, 2.0, 0.1, temp, v => v.toFixed(1), v => { temp = v; render(); }),
      makeSlider('Top-K:', 1, 5, 1, topK, v => String(v), v => { topK = v; render(); })
    );
    const chart = document.createElement('div');
    panel.append(controls, chart);
    root.replaceChildren(panel);

    function render() {
      const kept = vocab.slice(0, topK);
      const maxL = Math.max(...kept.map(d => d.logit));
      const exps = kept.map(d => Math.exp((d.logit - maxL) / temp));
      const sum = exps.reduce((a, b) => a + b, 0);
      const probs = vocab.map((d, i) => ({
        tok: d.tok,
        prob: i < topK ? exps[i] / sum : 0,
        dropped: i >= topK
      }));

      if (!window.d3) return;
      const d3 = window.d3;
      const w = 520, rowH = 26, h = probs.length * rowH + 8;
      d3.select(chart).selectAll('*').remove();
      const svg = d3.select(chart).append('svg').attr('viewBox', `0 0 ${w} ${h}`).style('width', '100%').style('display', 'block');
      const x = d3.scaleLinear().domain([0, 1]).range([0, 270]);

      const rows = svg.selectAll('g').data(probs).join('g').attr('transform', (_, i) => `translate(0, ${i * rowH + 4})`);
      rows.append('text').attr('x', 0).attr('y', 15).attr('font-size', '11.5').attr('font-family', 'var(--mono, monospace)').attr('fill', 'currentColor')
        .attr('opacity', d => d.dropped ? 0.35 : 1)
        .text(d => d.tok);
      rows.append('rect').attr('x', 80).attr('y', 3).attr('height', 16).attr('rx', 3)
        .attr('width', d => d.dropped ? 2 : Math.max(4, x(d.prob)))
        .attr('fill', (d, i) => d.dropped ? COLORS.gray : (i === 0 ? COLORS.green : COLORS.blue))
        .attr('fill-opacity', d => d.dropped ? 0.2 : 0.78);
      rows.append('text').attr('x', d => 88 + (d.dropped ? 2 : Math.max(4, x(d.prob)))).attr('y', 15).attr('font-size', '11').attr('font-family', 'var(--mono, monospace)').attr('fill', 'currentColor')
        .attr('opacity', d => d.dropped ? 0.45 : 1)
        .text(d => d.dropped ? 'filtered out' : `${(d.prob * 100).toFixed(1)}%`);
    }
    render();
  });
})();
