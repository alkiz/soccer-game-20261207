// Lapangan Senja — staged states for the screenshots. `?shot=intro|play|
// goal|end` poses the game's own code at a fixed moment, so each screenshot
// is a real render of the game: title, mid-match, goal celebration, full time.
import { cx, cy, midY, PITCH, MATCH_SECONDS } from './config.js';
import { resetPositions } from './world.js';

function put(s, team, role, x, y) {
  const p = s.players.find((q) => q.team === team && q.role === role);
  if (p) { p.x = x; p.y = y; p.vx = 0; p.vy = 0; }
}

export function applyShot(s, name) {
  if (name === 'play') {
    resetPositions(s, 'home');
    s.phase = 'play';
    s.clock = 72;
    s.ball.x = cx(0.58); s.ball.y = midY() - 40;
    s.ball.vx = 180; s.ball.vy = 60;
    put(s, 'home', 'fw', cx(0.55), midY() - 18);
    put(s, 'home', 'mf', cx(0.46), midY() + 90);
    put(s, 'away', 'df', cx(0.68), midY() - 70);
    put(s, 'away', 'fw', cx(0.62), midY() + 120);
  } else if (name === 'goal') {
    resetPositions(s, 'home');
    s.phase = 'goal';
    s.scoreH = 1; s.scoreA = 0;
    s.banner = 'GOL! Senja FC 1 – 0';
    s.bannerT = 2.6;
    s.goalFlash = 1;
    s.clock = 54;
    s.ball.x = PITCH.x + PITCH.w + 18; s.ball.y = midY() - 10;
    s.ball.vx = 0; s.ball.vy = 0;
    put(s, 'home', 'fw', cx(0.82), midY() - 40);
    put(s, 'home', 'mf', cx(0.78), midY() + 60);
    put(s, 'away', 'gk', PITCH.x + PITCH.w - 60, midY() + 30);
  } else if (name === 'end') {
    resetPositions(s, 'home');
    s.phase = 'fulltime';
    s.scoreH = 2; s.scoreA = 1;
    s.clock = 0;
    s.ball.x = cx(0.5); s.ball.y = midY();
    put(s, 'home', 'fw', cx(0.52), midY() - 60);
    put(s, 'away', 'fw', cx(0.6), midY() + 80);
  } else {
    // 'intro' and anything else: the title screen.
    s.phase = 'title';
    s.clock = MATCH_SECONDS;
  }
  s.events.length = 0;
}
