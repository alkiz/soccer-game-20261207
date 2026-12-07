// Keyboard + mouse input. The game reads a snapshot each frame; the canvas
// reports clicks in game coordinates so a click can aim a pass.
const KEYS = new Set();
// Presses since the last frame, in order. A quick tap (down+up between two
// frames) still registers: consume() reads this queue, not just the live set.
const QUEUE = [];
let click = null; // {x, y, at} in canvas pixels, consumed by the game loop

const MOVE_KEYS = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'];

export function attachInput(canvas) {
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (MOVE_KEYS.includes(k) || k === ' ') e.preventDefault();
    if (!KEYS.has(k)) QUEUE.push(k);
    KEYS.add(k);
  });
  window.addEventListener('keyup', (e) => KEYS.delete(e.key.toLowerCase()));
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    click = {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
      at: performance.now(),
    };
  });
  window.addEventListener('blur', () => KEYS.clear());
}

export function takeClick() {
  const c = click;
  click = null;
  return c;
}

export function moveVector() {
  let x = 0;
  let y = 0;
  if (KEYS.has('arrowleft') || KEYS.has('a')) x -= 1;
  if (KEYS.has('arrowright') || KEYS.has('d')) x += 1;
  if (KEYS.has('arrowup') || KEYS.has('w')) y -= 1;
  if (KEYS.has('arrowdown') || KEYS.has('s')) y += 1;
  if (x !== 0 && y !== 0) {
    const inv = 1 / Math.hypot(x, y);
    x *= inv;
    y *= inv;
  }
  return { x, y };
}

export const pressed = (key) => KEYS.has(key);
export function consume(key) {
  const qi = QUEUE.indexOf(key);
  if (qi >= 0) { QUEUE.splice(qi, 1); return true; }
  const hit = KEYS.has(key);
  if (hit) KEYS.delete(key);
  return hit;
}
// Drop presses nobody consumed this frame, so a tap during play cannot
// fire a title/full-time action a minute later.
export function flushPresses() { QUEUE.length = 0; }
