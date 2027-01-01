const COMMITTEE_NODES = [
  { x: 0.14, y: 0.22, r: 9 },
  { x: 0.11, y: 0.42, r: 12 },
  { x: 0.16, y: 0.62, r: 8 },
  { x: 0.13, y: 0.8, r: 10 },
];

const CANDIDATE_NODES = [
  { x: 0.86, y: 0.2, r: 8 },
  { x: 0.89, y: 0.38, r: 11 },
  { x: 0.84, y: 0.58, r: 9 },
  { x: 0.88, y: 0.78, r: 10 },
];

const LINKS = [
  { from: 0, to: 1, bend: -0.18 },
  { from: 0, to: 2, bend: 0.08 },
  { from: 1, to: 0, bend: -0.12 },
  { from: 1, to: 2, bend: 0.04 },
  { from: 1, to: 3, bend: 0.16 },
  { from: 2, to: 1, bend: -0.1 },
  { from: 2, to: 3, bend: 0.12 },
  { from: 3, to: 2, bend: -0.06 },
  { from: 3, to: 3, bend: 0.14 },
];

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function pointOnCurve(p0, p1, p2, t) {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
    y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
  };
}

function layout(width, height) {
  const committees = COMMITTEE_NODES.map((node) => ({
    x: node.x * width,
    y: node.y * height,
    r: node.r,
  }));
  const candidates = CANDIDATE_NODES.map((node) => ({
    x: node.x * width,
    y: node.y * height,
    r: node.r,
  }));

  const links = LINKS.map((link, index) => {
    const start = committees[link.from];
    const end = candidates[link.to];
    const midX = (start.x + end.x) / 2;
    const midY = (start.y + end.y) / 2 + link.bend * height;
    return {
      start,
      end,
      control: { x: midX, y: midY },
      speed: 0.12 + (index % 4) * 0.035,
      offset: (index * 0.17) % 1,
    };
  });

  return { committees, candidates, links };
}

function drawGrid(ctx, width, height, time, animate) {
  const drift = animate ? (time * 12) % 32 : 0;
  ctx.save();
  ctx.strokeStyle = 'rgba(62, 224, 208, 0.08)';
  ctx.lineWidth = 1;

  for (let x = -32 + drift; x < width + 32; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = 0; y < height; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  ctx.restore();
}

function drawTicker(ctx, width, height, time, animate) {
  const y = height - 22;
  const offset = animate ? (time * 36) % 48 : 0;

  ctx.save();
  ctx.fillStyle = 'rgba(5, 7, 10, 0.78)';
  ctx.fillRect(0, height - 36, width, 36);
  ctx.strokeStyle = 'rgba(62, 224, 208, 0.22)';
  ctx.beginPath();
  ctx.moveTo(0, height - 36);
  ctx.lineTo(width, height - 36);
  ctx.stroke();

  for (let x = -48 + offset; x < width + 48; x += 48) {
    const barHeight = 6 + ((Math.floor(x / 48) % 5) + 5) % 5 * 2;
    ctx.fillStyle = 'rgba(62, 224, 208, 0.55)';
    ctx.fillRect(x, y - barHeight / 2, 18, 3);
    ctx.fillStyle = 'rgba(226, 236, 240, 0.28)';
    ctx.fillRect(x + 24, y - 2, 10, 3);
  }

  ctx.restore();
}

function drawNode(ctx, node, fill, glow) {
  ctx.save();
  ctx.shadowColor = glow;
  ctx.shadowBlur = 16;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(231, 238, 242, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

function drawScene(ctx, width, height, time, animate) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#070b10';
  ctx.fillRect(0, 0, width, height);

  drawGrid(ctx, width, height, time, animate);

  const { committees, candidates, links } = layout(width, height);

  links.forEach((link) => {
    ctx.save();
    ctx.strokeStyle = 'rgba(62, 224, 208, 0.28)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(link.start.x, link.start.y);
    ctx.quadraticCurveTo(link.control.x, link.control.y, link.end.x, link.end.y);
    ctx.stroke();
    ctx.restore();

    const travel = animate ? (time * link.speed + link.offset) % 1 : 0.55;
    const pulse = pointOnCurve(link.start, link.control, link.end, travel);
    const glow = ctx.createRadialGradient(pulse.x, pulse.y, 0, pulse.x, pulse.y, 12);
    glow.addColorStop(0, 'rgba(232, 251, 248, 0.95)');
    glow.addColorStop(0.45, 'rgba(62, 224, 208, 0.55)');
    glow.addColorStop(1, 'rgba(62, 224, 208, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pulse.x, pulse.y, 12, 0, Math.PI * 2);
    ctx.fill();
  });

  committees.forEach((node) => drawNode(ctx, node, '#1aa89c', 'rgba(62, 224, 208, 0.85)'));
  candidates.forEach((node) => drawNode(ctx, node, '#d7e2e8', 'rgba(215, 226, 232, 0.55)'));

  if (width >= 420) {
    ctx.fillStyle = 'rgba(176, 190, 198, 0.92)';
    ctx.font = '11px Inter, sans-serif';
    ctx.fillText('COMMITTEES', 18, 22);
    ctx.textAlign = 'right';
    ctx.fillText('CANDIDATES', width - 18, 22);
    ctx.textAlign = 'left';
  }

  drawTicker(ctx, width, height, time, animate);
}

export function startHero(canvas) {
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let frame = 0;
  let running = false;
  let start = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawScene(ctx, rect.width, rect.height, running ? (performance.now() - start) / 1000 : 0, running);
  }

  function tick(now) {
    if (!running) return;
    const rect = canvas.getBoundingClientRect();
    drawScene(ctx, rect.width, rect.height, (now - start) / 1000, true);
    frame = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (running || prefersReducedMotion()) {
      running = false;
      resize();
      return;
    }
    running = true;
    start = performance.now();
    frame = window.requestAnimationFrame(tick);
  }

  function stopLoop() {
    running = false;
    window.cancelAnimationFrame(frame);
  }

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onMotionChange = () => {
    stopLoop();
    startLoop();
  };

  resize();
  startLoop();

  window.addEventListener('resize', resize);
  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', onMotionChange);
  } else if (typeof motionQuery.addListener === 'function') {
    motionQuery.addListener(onMotionChange);
  }
}
