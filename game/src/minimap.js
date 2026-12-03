// Minimap for Neon Apex Circuit.
//
// A live overview of the circuit, drawn in the bottom-left corner of the
// screen: the track outline, a start/finish tick, and a dot that follows
// the player's car around the loop. The outline is a simplified loop the
// minimap draws from its own waypoints, so it stays readable when the
// full track would be only a few pixels wide.
//
// The game calls drawMinimap once a frame, after the track and the car,
// passing the canvas context and the car's current world position.

const BOX = { x: 28, y: 592, w: 164, h: 104 };
const WORLD = { w: 1280, h: 720 };

// Waypoints of the simplified circuit loop, in world coordinates.
// They trace the same sweeping oval the full track follows, reduced to
// the corners a minimap needs: a long top straight, a tight right
// hander, a long bottom straight and a tight left hander.
const OUTLINE = [
  [330, 150],
  [640, 95],
  [950, 150],
  [1100, 300],
  [1010, 560],
  [700, 640],
  [400, 640],
  [220, 540],
  [150, 330],
];

// The start/finish line sits on the lower straight, near the middle of
// the loop's bottom edge. Its minimap tick marks the same spot.
const FINISH = { x: 640, y: 490 };

function worldToMap(x, y) {
  const s = Math.min(BOX.w / WORLD.w, BOX.h / WORLD.h);
  const ox = BOX.x + (BOX.w - WORLD.w * s) / 2;
  const oy = BOX.y + (BOX.h - WORLD.h * s) / 2;
  return [ox + x * s, oy + y * s];
}

function drawPanel(ctx) {
  ctx.fillStyle = 'rgba(7, 11, 24, 0.82)';
  ctx.fillRect(BOX.x, BOX.y, BOX.w, BOX.h);
  ctx.strokeStyle = '#24405f';
  ctx.lineWidth = 1;
  ctx.strokeRect(BOX.x, BOX.y, BOX.w, BOX.h);
  ctx.fillStyle = '#8fa8c5';
  ctx.font = 'bold 11px system-ui';
  ctx.fillText('TRACK MAP', BOX.x + 8, BOX.y + 15);
}

function drawOutline(ctx) {
  ctx.beginPath();
  OUTLINE.forEach(([x, y], i) => {
    const [mx, my] = worldToMap(x, y);
    if (i === 0) ctx.moveTo(mx, my);
    else ctx.lineTo(mx, my);
  });
  ctx.closePath();
  ctx.strokeStyle = '#4de1ff';
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.55;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawFinishTick(ctx) {
  const [fx, fy] = worldToMap(FINISH.x, FINISH.y);
  ctx.strokeStyle = '#f5f7ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(fx - 5, fy);
  ctx.lineTo(fx + 5, fy);
  ctx.stroke();
}

function drawCarDot(ctx, car) {
  const [cx, cy] = worldToMap(car.x, car.y);
  ctx.fillStyle = '#ff4f88';
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f5f7ff';
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function drawMinimap(ctx, car) {
  drawPanel(ctx);
  drawOutline(ctx);
  drawFinishTick(ctx);
  drawCarDot(ctx, car);
}
