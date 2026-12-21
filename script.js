
const canvas = document.getElementById("christmasTree");
const ctx = canvas.getContext("2d");

let W, H, dpr;
let startTime = null;

let treePoints = [];
let tinselPoints = [];
let ornaments = [];
let bulbs = [];
let snow = [];
let stars = [];

const TAU = Math.PI * 2;

// =====================================
// FULL-PAGE CONTINUOUS SNOW
// =====================================

const snowCanvas = document.getElementById("snowCanvas");
const snowCtx = snowCanvas.getContext("2d");

let snowWidth;
let snowHeight;
let snowDpr;

let pageSnow = [];

function resizeSnowCanvas() {
  snowDpr = Math.min(window.devicePixelRatio || 1, 2);

  snowWidth = window.innerWidth;
  snowHeight = window.innerHeight;

  snowCanvas.width = Math.round(snowWidth * snowDpr);
  snowCanvas.height = Math.round(snowHeight * snowDpr);

  snowCtx.setTransform(
    snowDpr,
    0,
    0,
    snowDpr,
    0,
    0
  );

  createPageSnow();
}

function createPageSnow() {
  pageSnow = Array.from({ length: 95 }, () => ({
    x: Math.random() * snowWidth,
    y: Math.random() * snowHeight,
    speed: 0.35 + Math.random() * 0.8,
    drift: -0.25 + Math.random() * 0.5,
    size: 1 + Math.random() * 2,
    alpha: 0.2 + Math.random() * 0.4,
    phase: Math.random() * Math.PI * 2
  }));
}

function drawPageSnow() {
  snowCtx.clearRect(0, 0, snowWidth, snowHeight);

  pageSnow.forEach(p => {
    p.y += p.speed;
    p.x += p.drift + Math.sin(p.phase + p.y * 0.008) * 0.15;

    if (p.y > snowHeight + 5) {
      p.y = -5;
      p.x = Math.random() * snowWidth;
    }

    if (p.x > snowWidth + 5) p.x = -5;
    if (p.x < -5) p.x = snowWidth + 5;

    snowCtx.globalAlpha = p.alpha;
    snowCtx.fillStyle = "#dce6df";
    snowCtx.shadowColor = "#dce6df";
    snowCtx.shadowBlur = 3;

    snowCtx.beginPath();
    snowCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    snowCtx.fill();
  });

  snowCtx.globalAlpha = 1;
  snowCtx.shadowBlur = 0;

  requestAnimationFrame(drawPageSnow);
}

resizeSnowCanvas();
window.addEventListener("resize", resizeSnowCanvas);
requestAnimationFrame(drawPageSnow);

const COLORS = {
  green: [
    "#244e32",
    "#315f3c",
    "#42764a",
    "#58885b",
    "#789b70"
  ],

  gold: "#c8b77c",
  brightGold: "#f1dda0",

  red: "#bd5960",
  blue: "#91a9b9",
  cream: "#e9e2d1",
  brown: "#99734e",
  snow: "#dce6df"
};

const TIMING = {
  tree: 0.2,
  tinsel: 1.5,
  lights: 2.1,
  ornaments: 2.8,
  ground: 3.8,
  star: 3.0
};

// ---------------------------------------
// SEEDED RANDOMNESS
// ---------------------------------------

function seededRandom(seed) {
  let value = seed >>> 0;

  return function () {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

const random = seededRandom(20261225);

function rand(min, max) {
  return min + random() * (max - min);
}

// ---------------------------------------
// TREE SHAPE
// ---------------------------------------

function treeRadius(y) {
  const p = Math.max(0, Math.min(1, y / 1.4));

  const base = 0.68 * Math.pow(1 - p, 0.82);

  const tier =
    0.94 +
    0.06 * Math.cos(p * Math.PI * 9);

  return base * tier;
}

// ---------------------------------------
// CANVAS SETUP
// ---------------------------------------

function resize() {
  const rect = canvas.getBoundingClientRect();

  dpr = Math.min(window.devicePixelRatio || 1, 2);

  W = rect.width;
  H = rect.height;

  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  createScene();
}

function createScene() {
  treePoints = [];
  tinselPoints = [];
  ornaments = [];
  bulbs = [];
  snow = [];
  stars = [];

  createTree();
  createTinsel();
  createBulbs();
  createOrnaments();
  createSnow();
  createStars();
}

// ---------------------------------------
// 3D TREE POINT CLOUD
// ---------------------------------------

function createTree() {
  const tiers = 9;

  for (let tier = 0; tier < tiers; tier++) {
    const lower = 0.05 + tier * 0.145;
    const upper = Math.min(1.4, lower + 0.34);

    for (let i = 0; i < 1450; i++) {
      const y = rand(lower, upper);
      const angle = rand(0, TAU);

      const envelope = treeRadius(y);

      const branchShape =
        1 +
        0.10 * Math.sin(angle * 8 + tier * 1.7) +
        0.035 * Math.sin(angle * 15 + tier);

      const depth = Math.sqrt(random());
      const radius = envelope * branchShape * depth;

      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      const shade = Math.floor(rand(0, COLORS.green.length));

      treePoints.push({
        x,
        y,
        z,
        shade,

        glyph: random() > 0.78
          ? "+"
          : random() > 0.45
            ? "*"
            : "x",

        // Faster top-to-bottom tree building.
        appearAt:
          TIMING.tree +
          (0.8 * (1 - y / 1.4)) +
          rand(0, 0.12)
      });
    }
  }

  // Tree trunk
  for (let i = 0; i < 100; i++) {
    const angle = rand(0, TAU);
    const radius = rand(0.012, 0.035);

    treePoints.push({
      x: Math.cos(angle) * radius,
      y: rand(-0.055, 0.015),
      z: Math.sin(angle) * radius,
      shade: -1,
      glyph: "|",
      appearAt: 4.0
    });
  }
}

// ---------------------------------------
// GOLD TINSEL SPIRAL
// ---------------------------------------

function createTinsel() {
  const count = 680;

  for (let i = 0; i < count; i++) {
    const p = i / count;

    const y = 0.10 + p * 1.23;
    const angle = p * TAU * 5.1;

    const radius = treeRadius(y) * 1.025;

    tinselPoints.push({
      x: Math.cos(angle) * radius,
      y,
      z: Math.sin(angle) * radius,

      phase: p * TAU,

      appearAt: TIMING.tinsel + p * 0.7,
      glyph: i % 5 === 0 ? "*" : "~"
    });
  }
}

// ---------------------------------------
// LIGHTS
// ---------------------------------------

function createBulbs() {
  const count = 54;

  for (let i = 0; i < count; i++) {
    const p = i / count;

    const y = 0.12 + p * 1.2;
    const angle = p * TAU * 4.1;

    const radius = treeRadius(y) * 1.035;

    bulbs.push({
      x: Math.cos(angle) * radius,
      y,
      z: Math.sin(angle) * radius,

      phase: p * TAU,
      appearAt: TIMING.lights + p * 0.6,

      color: [
        "#e7bd69",
        "#c85d65",
        "#9bbbd0",
        "#eee7d4"
      ][i % 4]
    });
  }
}

// ---------------------------------------
// FIXED ORNAMENT POSITIONS
// ---------------------------------------

function createOrnaments() {
  const positions = [
    [0.22, 0.3],
    [0.32, 2.4],
    [0.42, 4.5],
    [0.53, 1.2],
    [0.62, 3.4],
    [0.73, 5.5],
    [0.82, 2.1],
    [0.91, 4.3],
    [1.00, 0.5],
    [1.09, 2.8],
    [1.18, 5.0],
    [1.27, 1.5],
    [0.67, 0.1],
    [0.88, 1.6],
    [1.04, 4.7],
    [0.49, 5.8],
    [1.22, 2.2],
    [0.36, 3.5]
  ];

  positions.forEach(([y, angle], i) => {
    const radius = treeRadius(y) * 1.035;

    ornaments.push({
      x: Math.cos(angle) * radius,
      y,
      z: Math.sin(angle) * radius,

      color: [
        COLORS.red,
        COLORS.gold,
        COLORS.blue,
        COLORS.cream
      ][i % 4],

      appearAt: TIMING.ornaments + i * 0.07,
      phase: rand(0, TAU)
    });
  });
}

// ---------------------------------------
// SNOW AND BACKGROUND STARS
// ---------------------------------------

function createSnow() {
  snow = Array.from({ length: 95 }, () => ({
    x: rand(-0.1, 1.1),
    y: rand(-0.1, 1.1),
    speed: rand(0.035, 0.11),
    drift: rand(-0.025, 0.025),
    size: rand(7, 11),
    phase: rand(0, TAU),
    alpha: rand(0.2, 0.65)
  }));
}

function createStars() {
  stars = Array.from({ length: 48 }, () => ({
    x: rand(0.02, 0.98),
    y: rand(0.02, 0.94),
    phase: rand(0, TAU),
    size: rand(8, 12)
  }));
}

// ---------------------------------------
// RESPONSIVE LAYOUT
// ---------------------------------------

function getLayout() {
  const compact = W < 500;

  const fontSize = Math.max(
    7,
    Math.min(compact ? 10 : 13, W / 54, H / 40)
  );

  const cellW = fontSize * 0.64;
  const cellH = fontSize * 1.2;

  const groundY = H * 0.79;

  const scale = Math.min(
    W * 0.94 / 1.65,
    H * 0.72 / 1.65
  );

  return {
    cx: W / 2,
    groundY,
    scale,
    fontSize,
    cellW,
    cellH,
    camera: 3.2
  };
}

// ---------------------------------------
// 3D PROJECTION
// ---------------------------------------

function project(point, rotation, camera) {
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);

  const x = point.x * cos - point.z * sin;
  const z = point.x * sin + point.z * cos;

  const tilt = 0.10;

  const y =
    point.y * Math.cos(tilt) -
    z * Math.sin(tilt);

  const depth =
    point.y * Math.sin(tilt) +
    z * Math.cos(tilt);

  const perspective = camera / (camera - depth);

  return {
    x: x * perspective,
    y: y * perspective,
    z: depth
  };
}

// ---------------------------------------
// TEXT RENDERING
// ---------------------------------------

function drawGlyph(
  char,
  x,
  y,
  size,
  color,
  glow = 0,
  alpha = 1
) {
  ctx.save();

  ctx.globalAlpha = alpha;
  ctx.font = `${size}px "DM Mono", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = glow;

  ctx.fillText(char, x, y);

  ctx.restore();
}

// ---------------------------------------
// BACKGROUND
// ---------------------------------------

function drawBackground(t) {
  stars.forEach(star => {
    const blink =
      0.2 +
      Math.abs(Math.sin(t * 0.001 + star.phase)) * 0.55;

    drawGlyph(
      "+",
      star.x * W,
      star.y * H,
      star.size,
      COLORS.gold,
      2,
      blink
    );
  });
}

// ---------------------------------------
// CHRISTMAS FIREWORKS
// ---------------------------------------


function drawFireworks(t, elapsed) {
  const smallFireworks = [
    { time: 1.2, x: 0.15, y: 0.24 },
    { time: 2.5, x: 0.85, y: 0.27 },
    { time: 3.8, x: 0.18, y: 0.39 },
    { time: 5.1, x: 0.82, y: 0.40 }
  ];

  // ---------------------------------------
  // FIREWORK DRAWING HELPERS
  // ---------------------------------------

  function easeOutCubic(value) {
    return 1 - Math.pow(1 - value, 3);
  }

  function drawLaunch(x, startY, targetY, progress, color) {
    const eased = easeOutCubic(progress);
    const currentY = startY + (targetY - startY) * eased;

    ctx.save();

    ctx.globalAlpha = 1 - progress * 0.35;
    ctx.strokeStyle = color;
    ctx.fillStyle = "#fff8e8";
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(x, currentY + 20);
    ctx.lineTo(x, currentY);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, currentY, 2.8, 0, TAU);
    ctx.fill();

    // Small trailing sparks
    for (let i = 1; i <= 4; i++) {
      ctx.globalAlpha = (1 - progress) * (0.6 - i * 0.1);

      ctx.beginPath();
      ctx.arc(
        x + Math.sin(elapsed * 18 + i) * 3,
        currentY + i * 7,
        1.4,
        0,
        TAU
      );
      ctx.fill();
    }

    ctx.restore();
  }

  function drawBurst(x, y, progress, color, count, radius, seed) {
    const expansion = easeOutCubic(Math.min(1, progress / 0.65));

    const fadeIn = Math.min(1, progress / 0.08);
    const fadeOut = Math.pow(
      Math.max(0, 1 - Math.max(0, progress - 0.35) / 1.35),
      1.4
    );

    ctx.save();

    ctx.globalAlpha = fadeIn * fadeOut;
    ctx.strokeStyle = color;
    ctx.fillStyle = "#fff4d6";
    ctx.lineWidth = 1.5;
    ctx.shadowColor = color;
    ctx.shadowBlur = 13;

    // Bright center flash
    if (progress < 0.18) {
      ctx.globalAlpha = (1 - progress / 0.18) * 0.9;
      ctx.beginPath();
      ctx.arc(x, y, 5 + progress * 45, 0, TAU);
      ctx.fill();
    }

    // Particles explode outward
    for (let i = 0; i < count; i++) {
      const angle =
        (i / count) * TAU +
        Math.sin(i * 9.2 + seed) * 0.045;

      const variation =
        0.72 +
        Math.abs(Math.sin(i * 12.7 + seed)) * 0.42;

      const distance = radius * variation * expansion;

      const gravity = progress * progress * 25;

      const px = x + Math.cos(angle) * distance;
      const py = y + Math.sin(angle) * distance + gravity;

      const tailLength = 9 * (1 - expansion * 0.45);

      const tailX = px - Math.cos(angle) * tailLength;
      const tailY = py - Math.sin(angle) * tailLength;

      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(px, py, i % 4 === 0 ? 2.2 : 1.4, 0, TAU);
      ctx.fill();
    }

    ctx.restore();
  }

  // ---------------------------------------
  // FOUR SMALL GOLDEN FIREWORKS
  // ---------------------------------------

  smallFireworks.forEach((firework, index) => {
    const launchDuration = 0.45;
    const burstStart = firework.time + launchDuration;
    const burstProgress = elapsed - burstStart;

    const cx = W * firework.x;
    const cy = H * firework.y;
    const launchStartY = H * 0.82;

    // Rocket launch
    if (elapsed >= firework.time && elapsed < burstStart) {
      const launchProgress =
        (elapsed - firework.time) / launchDuration;

      drawLaunch(
        cx,
        launchStartY,
        cy,
        launchProgress,
        "#e8d9a6"
      );
    }

    // Explosion
    if (burstProgress >= 0 && burstProgress <= 1.7) {
      drawBurst(
        cx,
        cy,
        burstProgress,
        "#e8d9a6",
        38,
        W < 500 ? 48 : 76,
        index * 17
      );
    }
  });

  // ---------------------------------------
  // BIG HEART-SHAPED GRAND FINALE
  // ---------------------------------------

  const heartTime = 6.4;
  const heartLaunchDuration = 0.65;
  const heartBurstStart = heartTime + heartLaunchDuration;
  const heartProgress = elapsed - heartBurstStart;

  const heartX = W * 0.5;
  const heartY = H * 0.25;

  // Launch the final rocket
  if (elapsed >= heartTime && elapsed < heartBurstStart) {
    const launchProgress =
      (elapsed - heartTime) / heartLaunchDuration;

    drawLaunch(
      heartX,
      H * 0.85,
      heartY,
      launchProgress,
      "#ff6b8a"
    );
  }

  if (heartProgress >= 0 && heartProgress <= 2.6) {
    const expansion = easeOutCubic(
      Math.min(1, heartProgress / 0.95)
    );

    const fadeIn = Math.min(1, heartProgress / 0.1);
    const fadeOut = Math.pow(
      Math.max(0, 1 - Math.max(0, heartProgress - 0.9) / 1.7),
      1.2
    );

    // Larger heart dimensions
    const heartWidth = Math.min(W * 0.96, 440);
    const heartHeight = Math.min(H * 0.58, 330);

    const count = 180;

    ctx.save();

    ctx.globalAlpha = fadeIn * fadeOut;
    ctx.strokeStyle = "#ff557f";
    ctx.fillStyle = "#ffd6e0";
    ctx.lineWidth = W < 500 ? 1.7 : 2.2;
    ctx.shadowColor = "#ff3f70";
    ctx.shadowBlur = 24;

    // Bright explosion flash
    if (heartProgress < 0.2) {
      ctx.globalAlpha =
        (1 - heartProgress / 0.2) * 0.85;

      ctx.fillStyle = "#ffb3c6";
      ctx.beginPath();
      ctx.arc(
        heartX,
        heartY,
        8 + heartProgress * 95,
        0,
        TAU
      );
      ctx.fill();
    }

    // Particles explode outward into a heart outline
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * TAU;

      const hx = 16 * Math.pow(Math.sin(angle), 3);

      const hy =
        13 * Math.cos(angle) -
        5 * Math.cos(2 * angle) -
        2 * Math.cos(3 * angle) -
        Math.cos(4 * angle);

      const targetX = heartX + (hx / 18) * heartWidth * 0.5;
      const targetY = heartY - (hy / 18) * heartHeight * 0.5;

      // Slightly irregular particles for a natural firework look
      const variation =
        1 + Math.sin(i * 8.7) * 0.018;

      const finalX =
        heartX + (targetX - heartX) * variation;

      const finalY =
        heartY + (targetY - heartY) * variation;

      const px = heartX + (finalX - heartX) * expansion;
      const py = heartY + (finalY - heartY) * expansion;

      const tailScale = Math.max(0, expansion - 0.09);

      const tailX =
        heartX + (finalX - heartX) * tailScale;

      const tailY =
        heartY + (finalY - heartY) * tailScale;

      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(
        px,
        py,
        i % 4 === 0 ? 3 : 1.9,
        0,
        TAU
      );
      ctx.fill();
    }

    // Additional scattered sparks around the heart
    ctx.globalAlpha = fadeIn * fadeOut * 0.85;
    ctx.strokeStyle = "#ff9bb4";
    ctx.fillStyle = "#ffe5ec";
    ctx.shadowBlur = 18;

    for (let i = 0; i < 32; i++) {
      const angle = (i / 32) * TAU + 0.15;
      const distance = 0.55 + (i % 5) * 0.12;

      const startRadius = 12;
      const endRadius = heartWidth * 0.56;

      const radius =
        startRadius + (endRadius - startRadius) * expansion * distance;

      const sx = heartX + Math.cos(angle) * radius;
      const sy = heartY + Math.sin(angle) * radius * 0.65;

      ctx.beginPath();
      ctx.arc(sx, sy, i % 3 === 0 ? 2 : 1.3, 0, TAU);
      ctx.fill();
    }

    ctx.restore();
  }
}


// ---------------------------------------
// FALLING SNOW
// ---------------------------------------

function drawSnow() {
  snow.forEach(p => {
    p.y += p.speed * 0.016;
    p.x += p.drift * 0.016;

    if (p.y > 1.08) {
      p.y = -0.06;
      p.x = rand(-0.1, 1.1);
    }

    if (p.x > 1.08) p.x = -0.08;
    if (p.x < -0.08) p.x = 1.08;

    const x = p.x * W + Math.sin(p.phase + p.y * 3) * 4;
    const y = p.y * H;

    drawGlyph(
      p.size > 9 ? "+" : ".",
      x,
      y,
      p.size,
      COLORS.snow,
      0,
      p.alpha
    );
  });
}

// ---------------------------------------
// TREE POINT RENDERING
// ---------------------------------------

function renderTree(t, layout, elapsed, rotation) {
  const cells = new Map();

  function addPoint(point, color, glyph, glow = 0) {
    const projected = project(
      point,
      rotation,
      layout.camera
    );

    const x = layout.cx + projected.x * layout.scale;
    const y = layout.groundY - projected.y * layout.scale;

    // Anchor the character grid to the tree's center.
    const col = Math.round(
      (x - layout.cx) / layout.cellW
    );

    const row = Math.round(y / layout.cellH);

    if (
      col * layout.cellW + layout.cx < 0 ||
      col * layout.cellW + layout.cx > W ||
      row < 0 ||
      row > Math.ceil(H / layout.cellH)
    ) return;

    const key = `${col},${row}`;
    const existing = cells.get(key);

    if (!existing || projected.z > existing.depth) {
      cells.set(key, {
        x: layout.cx + col * layout.cellW,
        y: row * layout.cellH + layout.cellH / 2,
        depth: projected.z,
        color,
        glyph,
        glow
      });
    }
  }

  // Tree foliage
  treePoints.forEach(point => {
    if (elapsed < point.appearAt) return;

    const color = point.shade === -1
      ? COLORS.brown
      : COLORS.green[point.shade];

    const reveal = Math.min(
      1,
      (elapsed - point.appearAt) / 0.3
    );

    addPoint(
      point,
      reveal < 1 ? "#b5d39d" : color,
      point.glyph
    );
  });

  // Tinsel
  tinselPoints.forEach(point => {
    if (elapsed < point.appearAt) return;

    const shimmer =
      0.65 +
      Math.sin(t * 0.004 + point.phase) * 0.3;

    addPoint(
      point,
      COLORS.gold,
      point.glyph,
      3 * shimmer
    );
  });

  // Chasing lights
  bulbs.forEach(bulb => {
    if (elapsed < bulb.appearAt) return;

    const chase =
      0.3 +
      Math.pow(
        0.5 + 0.5 * Math.sin(t * 0.004 - bulb.phase * 4),
        2
      ) * 0.7;

    addPoint(
      bulb,
      bulb.color,
      "o",
      5 + chase * 10
    );
  });

  // Individual ornaments
  ornaments.forEach(ornament => {
    if (elapsed < ornament.appearAt) return;

    const pulse =
      0.65 +
      Math.sin(t * 0.003 + ornament.phase) * 0.25;

    addPoint(
      ornament,
      ornament.color,
      "O",
      6 * pulse
    );
  });

  // Draw visible characters
  cells.forEach(cell => {
    drawGlyph(
      cell.glyph,
      cell.x,
      cell.y,
      layout.fontSize,
      cell.color,
      cell.glow
    );
  });
}

// ---------------------------------------
// OVERSIZED STAR ABOVE THE TREE
// ---------------------------------------

function drawTopStar(t, layout, elapsed, rotation) {
  if (elapsed < TIMING.star) return;

  const reveal = Math.min(
    1,
    (elapsed - TIMING.star) / 0.3
  );

  const pulse =
    0.88 + Math.sin(t * 0.0025) * 0.12;

  const point = project(
    { x: 0, y: 1.47, z: 0 },
    rotation,
    layout.camera
  );

  const x = layout.cx;
  const y = layout.groundY - point.y * layout.scale;

  ctx.save();

  ctx.globalAlpha = reveal * pulse;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Outer golden glow
  ctx.shadowColor = COLORS.brightGold;
  ctx.shadowBlur = 30;

  ctx.fillStyle = COLORS.brightGold;
  ctx.font = `bold ${layout.fontSize * 4.2}px Georgia`;
  ctx.fillText("✦", x, y);

  // Bright center
  ctx.shadowBlur = 12;
  ctx.fillStyle = "#fff4cc";
  ctx.font = `${layout.fontSize * 2.8}px Georgia`;
  ctx.fillText("✦", x, y);

  ctx.restore();

  // Small surrounding rays
  const rays = [
    [0, -1],
    [1, 0],
    [-1, 0],
    [0, 1]
  ];

  rays.forEach(([dx, dy], i) => {
    const rayPulse =
      0.4 +
      Math.abs(Math.sin(t * 0.003 + i)) * 0.5;

    drawGlyph(
      "+",
      x + dx * layout.fontSize * 1.8,
      y + dy * layout.fontSize * 1.8,
      layout.fontSize * 0.9,
      COLORS.gold,
      5,
      reveal * rayPulse
    );
  });
}

// ---------------------------------------
// SUBTLE SNOWY GROUND, NO RUG
// ---------------------------------------

function drawGround(layout, elapsed) {
  if (elapsed < TIMING.ground) return;

  const reveal = Math.min(
    1,
    (elapsed - TIMING.ground) / 1
  );

  const y = layout.groundY + layout.scale * 0.045;

  const patches = [
    [-0.48, 0.04, "·  .  ·"],
    [-0.29, 0.075, ".  ·"],
    [0.30, 0.065, "·  ."],
    [0.46, 0.035, ".  ·  ."]
  ];

  patches.forEach(([offset, vertical, pattern], i) => {
    drawGlyph(
      pattern,
      layout.cx + layout.scale * offset,
      y + layout.scale * vertical,
      layout.fontSize * 0.85,
      COLORS.cream,
      0,
      reveal * (0.45 + (i % 2) * 0.15)
    );
  });

  drawGlyph(
    ".  .  .  .  .  .  .  .  .",
    layout.cx,
    y + layout.scale * 0.09,
    layout.fontSize * 0.75,
    COLORS.snow,
    0,
    reveal * 0.6
  );
}

// ---------------------------------------
// COMPLETE SCENE
// ---------------------------------------

function drawScene(t) {
  const elapsed = (t - startTime) / 1000;

  // Gentle, continuous rotation.
  const rotation = elapsed * 0.075;

  const layout = getLayout();

  drawBackground(t);

  // Fireworks appear while the tree is being built.
  drawFireworks(t, elapsed);

  drawSnow();

  renderTree(
    t,
    layout,
    elapsed,
    rotation
  );

  drawGround(layout, elapsed);
  drawTopStar(t, layout, elapsed, rotation);
}

// ---------------------------------------
// ANIMATION LOOP
// ---------------------------------------

function animate(t) {
  if (startTime === null) {
    startTime = t;
  }

  ctx.clearRect(0, 0, W, H);

  drawScene(t);

  requestAnimationFrame(animate);
}

// ---------------------------------------
// INITIALIZE
// ---------------------------------------

resize();

window.addEventListener("resize", resize);

requestAnimationFrame(animate);



// =====================================
// GIFT REVEAL + TYPEWRITER LETTER
// =====================================

const giftButton = document.getElementById("giftButton");
const letter = document.getElementById("letter");
const giftSection = document.getElementById("giftSection");
const typedLetter = document.getElementById("typedLetter");
const letterSignature = document.getElementById("letterSignature");

let typingStarted = false;
let followFrame = null;

// Save the original message, then immediately clear it.
const letterParagraphs = Array.from(
  typedLetter.querySelectorAll("p")
).map(paragraph => {
  const text = paragraph.textContent.replace(/\s+/g, " ").trim();

  paragraph.textContent = "";

  return {
    element: paragraph,
    text: text
  };
});

// Utility delay
function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Smooth initial scroll using controlled easing.
function smoothScrollTo(targetY, duration = 1000) {
  return new Promise(resolve => {
    const startY = window.scrollY;
    const distance = targetY - startY;
    const startTime = performance.now();

    const root = document.documentElement;
    const previousBehavior = root.style.scrollBehavior;

    // Prevent CSS smooth scrolling from interfering.
    root.style.scrollBehavior = "auto";

    function animateScroll(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Smooth ease-in-out movement.
      const eased = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      window.scrollTo(
        0,
        startY + distance * eased
      );

      if (progress < 1) {
        requestAnimationFrame(animateScroll);
      } else {
        root.style.scrollBehavior = previousBehavior;
        resolve();
      }
    }

    requestAnimationFrame(animateScroll);
  });
}

// Continuously follow the growing paragraph.
function startFollowing(element) {
  stopFollowing();

  const root = document.documentElement;
  root.style.scrollBehavior = "auto";

  function follow() {
    const rect = element.getBoundingClientRect();

    const currentY = window.scrollY;
    const visibleBottom = window.innerHeight - 110;

    const targetY =
      currentY + rect.bottom - visibleBottom;

    if (targetY > currentY + 1) {
      const nextY = currentY + (targetY - currentY) * 0.075;

      window.scrollTo(0, nextY);
    }

    followFrame = requestAnimationFrame(follow);
  }

  followFrame = requestAnimationFrame(follow);
}

// Stop following the paragraph.
function stopFollowing() {
  if (followFrame !== null) {
    cancelAnimationFrame(followFrame);
    followFrame = null;
  }
}

// Type one paragraph character by character.
function typeParagraph(paragraph, text, speed = 22) {
  return new Promise(resolve => {
    paragraph.textContent = "";
    paragraph.classList.add("typing-cursor");

    const characters = Array.from(text);
    let index = 0;

    startFollowing(paragraph);

    function typeNextCharacter() {
      if (index < characters.length) {
        paragraph.textContent += characters[index];
        index++;

        setTimeout(typeNextCharacter, speed);

      } else {
        paragraph.classList.remove("typing-cursor");
        stopFollowing();
        resolve();
      }
    }

    typeNextCharacter();
  });
}

// Type the complete letter.
async function typeLetter() {
  if (typingStarted) return;

  typingStarted = true;

  for (const paragraph of letterParagraphs) {
    await wait(350);

    await typeParagraph(
      paragraph.element,
      paragraph.text,
      22
    );

    await wait(450);
  }

  // Reveal signature after the entire message.
  letterSignature.classList.add("show");

  await wait(700);

  // Gently show the signature if it is below the screen.
  const signatureBottom =
    letterSignature.getBoundingClientRect().bottom;

  if (signatureBottom > window.innerHeight - 40) {
    await smoothScrollTo(
      window.scrollY +
      signatureBottom -
      (window.innerHeight - 80),
      700
    );
  }
}

// Open gift and reveal letter.
giftButton.addEventListener("click", async () => {
  if (typingStarted) return;

  giftButton.disabled = true;

  letter.classList.remove("hidden");
  giftSection.classList.add("hidden");

  // Allow the paper reveal animation to begin.
  await wait(150);

  const letterTop =
    letter.getBoundingClientRect().top + window.scrollY - 25;

  // Smoothly move to the paper.
  await smoothScrollTo(letterTop, 1100);

  // Start typing after the scroll finishes.
  await wait(300);

  typeLetter();
});
