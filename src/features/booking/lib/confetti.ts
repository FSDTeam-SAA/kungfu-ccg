// Casino-style celebration on a full-screen canvas (no dependency). Loaded with
// a dynamic import only when fired. Transparent, pointer-events: none, and the
// particle count is capped on low-end devices. Callers skip it under reduced
// motion.
//
// Layers: a burst from the origin (the Claim button), cannons from both bottom
// corners, and a coin shower across the full width, all in gold tones.

const PALETTE = [
  "#d4af37",
  "#f2d57e",
  "#ffe9a8",
  "#b8860b",
  "#fff4cf",
  "#1d2b4f",
  "#ffffff",
];
const SHAPES = ["rect", "ribbon", "star", "coin", "coin", "coin"] as const;
type Shape = (typeof SHAPES)[number];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vr: number;
  flip: number;
  vflip: number;
  color: string;
  shape: Shape;
  life: number;
  fade: number;
  phase: number;
}

export interface ConfettiOptions {
  /** Origin in viewport pixels (e.g. the centre of the Claim button). */
  origin: { x: number; y: number };
  /** 1 = full celebration, <1 = smaller one (e.g. success page). */
  scale?: number;
}

function budget(scale: number) {
  const cores = navigator.hardwareConcurrency ?? 4;
  const base = cores <= 4 ? 150 : 320;
  return Math.max(30, Math.round(base * scale));
}

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
}

/** A gold coin that flips as it falls (squashed ellipse + rim + shine). */
function drawCoin(ctx: CanvasRenderingContext2D, p: Particle) {
  const r = p.size * 0.6;
  const squash = Math.max(0.12, Math.abs(Math.cos(p.flip)));
  ctx.scale(1, squash);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = "#b8860b";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
  ctx.fillStyle = p.color;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-r * 0.25, -r * 0.25, r * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.fill();
}

export function fireConfetti({ origin, scale = 1 }: ConfettiOptions): void {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "9999",
  });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = window.innerWidth;
  const H = window.innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr, dpr);
  document.body.appendChild(canvas);

  const total = budget(scale);
  const particles: Particle[] = [];

  const make = (
    x: number,
    y: number,
    angle: number,
    speed: number,
    fade = 0.004,
  ): Particle => ({
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    size: 7 + Math.random() * 9,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.3,
    flip: Math.random() * Math.PI * 2,
    vflip: 0.15 + Math.random() * 0.25,
    color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
    shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
    life: 1,
    fade,
    phase: Math.random() * Math.PI * 2,
  });

  // 1. Pop from the Claim button.
  for (let i = 0; i < total * 0.2; i++) {
    particles.push(
      make(
        origin.x,
        origin.y,
        -Math.PI / 2 + (Math.random() - 0.5) * 2.4,
        8 + Math.random() * 12,
      ),
    );
  }
  // 2. Cannons from both bottom corners, sweeping across the screen.
  const cannon = Math.round(total * 0.2);
  for (let i = 0; i < cannon; i++) {
    const speed = 16 + Math.random() * 14;
    particles.push(
      make(0, H, -Math.PI / 3 + (Math.random() - 0.5) * 0.7, speed, 0.0035),
    );
    particles.push(
      make(
        W,
        H,
        (-2 * Math.PI) / 3 + (Math.random() - 0.5) * 0.7,
        speed,
        0.0035,
      ),
    );
  }

  // 3. Coin shower across the full width for ~2.5s.
  const rainMs = 2500 * Math.min(1, 0.5 + scale / 2);
  const rainTotal = Math.round(total * 0.6);
  let rained = 0;

  let raf = 0;
  const start = performance.now();
  const cleanup = () => {
    cancelAnimationFrame(raf);
    canvas.remove();
  };

  const tick = (now: number) => {
    const elapsed = now - start;
    const due = Math.min(rainTotal, Math.round((elapsed / rainMs) * rainTotal));
    while (rained < due) {
      rained++;
      particles.push(
        make(
          Math.random() * W,
          -20,
          Math.PI / 2 + (Math.random() - 0.5) * 0.5,
          2 + Math.random() * 4,
          0.002,
        ),
      );
    }

    ctx.clearRect(0, 0, W, H);
    let alive = 0;
    for (const p of particles) {
      p.vy += 0.28; // gravity
      p.vx *= 0.99;
      p.vy = Math.min(p.vy * 0.99, 11); // terminal velocity: floaty fall
      p.x += p.vx + Math.sin(now / 280 + p.phase) * 0.7;
      p.y += p.vy;
      p.rot += p.vr;
      p.flip += p.vflip;
      p.life -= p.fade;
      if (p.life <= 0 || p.y > H + 30) continue;
      alive++;
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life * 2.5);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === "rect")
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      else if (p.shape === "ribbon") ctx.fillRect(-p.size, -1.5, p.size * 2, 3);
      else if (p.shape === "coin") drawCoin(ctx, p);
      else drawStar(ctx, p.size / 2);
      ctx.restore();
    }
    const done = rained >= rainTotal && alive === 0;
    if (done || elapsed > 9000) cleanup();
    else raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}
