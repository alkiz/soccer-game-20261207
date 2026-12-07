// Lapangan Senja — bootstrap and game loop. Owns the phase transitions
// (title -> play -> goal -> play -> fulltime -> play) and drains the sound
// events the world produces. `?shot=` poses the game for screenshots.
import { W } from './config.js';
import { attachInput, consume, flushPresses, moveVector, pressed, takeClick } from './input.js';
import { makeState, resetPositions, update } from './world.js';
import { render } from './render.js';
import { applyShot } from './shots.js';
import { ensureAudio, playEvent } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = makeState();
const shot = new URLSearchParams(location.search).get('shot');

attachInput(canvas);
if (shot) applyShot(state, shot);

// Small probe for the automated play-test: phase, score and clock.
window.__lapanganSenja = {
  state,
  start: () => startMatch(),
  shoot: () => {
    const me = state.controlled;
    if (me && state.phase === 'play') {
      const dx = state.ball.x - me.x;
      const dy = state.ball.y - me.y;
      if (Math.hypot(dx, dy) < 60) {
        me.x = state.ball.x - 20;
        me.y = state.ball.y;
      }
    }
  },
};

function startMatch() {
  ensureAudio();
  resetPositions(state, 'home');
  state.scoreH = 0;
  state.scoreA = 0;
  state.clock = 120;
  state.phase = 'play';
  state.events.push('whistle');
}

function clickIn(x, y, w, h) {
  return (c) => c && c.x >= x && c.x <= x + w && c.y >= y && c.y <= y + h;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  const click = takeClick();

  if (state.phase === 'title') {
    if (consume('enter') || consume(' ') || clickIn(W / 2 - 190, 428, 380, 68)(click)) {
      startMatch();
    }
  } else if (state.phase === 'fulltime') {
    if (consume('r') || consume('enter') || clickIn(W / 2 - 170, 448, 340, 62)(click)) {
      startMatch();
    }
  }

  const inGameClick = state.phase === 'play' ? click : null;
  update(state, dt, { moveVector, pressed, consume }, inGameClick);

  for (const e of state.events.splice(0)) playEvent(e);
  render(ctx, state);
  flushPresses();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
