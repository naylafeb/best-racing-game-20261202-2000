// Lap times for Neon Apex Circuit.
//
// Records how long each lap takes, remembers the best one, and draws a
// small BEST / LAST readout in the top-right corner, under the HUD. The
// game calls recordLap once per completed lap, passing the race clock;
// the module works out the lap time from the previous mark, so the game
// never has to track lap starts itself.

let lastMark = 0;
let best = null;
let last = null;
let laps = 0;

export function recordLap(now) {
  const lapTime = now - lastMark;
  lastMark = now;
  last = lapTime;
  laps += 1;
  if (best === null || lapTime < best) best = lapTime;
}

export function bestLap() {
  return best;
}

export function lastLap() {
  return last;
}

export function lapCount() {
  return laps;
}

function format(t) {
  if (t === null || t === undefined) return '--.--';
  return t.toFixed(2);
}

export function drawLapTimes(ctx) {
  const x = 1090;
  const y = 105;
  const w = 162;
  const h = 52;
  ctx.fillStyle = 'rgba(7, 11, 24, 0.82)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#24405f';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  ctx.font = 'bold 15px system-ui';
  ctx.fillStyle = '#4de1ff';
  ctx.fillText(`BEST  ${format(best)}`, x + 10, y + 21);
  ctx.fillStyle = '#ff6b9a';
  ctx.fillText(`LAST  ${format(last)}`, x + 10, y + 43);
}
