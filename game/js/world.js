// Lapangan Senja — match state, physics and AI. Home (Senja FC, red) attacks
// to the right; away (Pantai FC, blue) attacks to the left. One human controls
// the Senja outfield player nearest the ball; everyone else is simple AI.
import {
  BALL_FRICTION, BALL_R, FORMATION, GOAL_DEPTH, GOAL_HALF, MATCH_SECONDS,
  PITCH, PLAYER_R, PASS_SPEED, SHOOT_SPEED, SPRINT_SPEED, TEAMS,
  WALK_SPEED, cx, cy, midY,
} from './config.js';

export function makeState() {
  const s = {
    phase: 'title', // title | play | goal | fulltime
    scoreH: 0,
    scoreA: 0,
    clock: MATCH_SECONDS,
    banner: '',
    bannerT: 0,
    players: [],
    ball: { x: cx(0.5), y: midY(), vx: 0, vy: 0 },
    controlled: null,
    lastTouch: 'home',
    events: [], // drained by main.js for sound: kick | goal | whistle | bounce
    goalFlash: 0,
  };
  resetPositions(s, 'home');
  s.controlled = nearestOutfield(s, 'home');
  return s;
}

function basePos(team, f) {
  // Formation fractions are measured from the side's own goal line.
  const x = team === 'home' ? cx(f.fx) : cx(1 - f.fx);
  return { x, y: cy(f.fy) };
}

export function resetPositions(s, kickoffTeam) {
  s.players = [];
  for (const team of ['home', 'away']) {
    for (const f of FORMATION) {
      const p = basePos(team, f);
      s.players.push({
        team, role: f.role, num: f.num,
        x: p.x, y: p.y, vx: 0, vy: 0, hx: p.x, hy: p.y,
        speed: f.role === 'gk' ? 235 : 250,
      });
    }
  }
  s.ball = { x: cx(0.5), y: midY(), vx: 0, vy: 0 };
  s.lastTouch = kickoffTeam;
  // The kickoff side's forward starts on the ball; the other side waits.
  const taker = s.players.find((p) => p.team === kickoffTeam && p.role === 'fw');
  taker.x = cx(0.5) + (kickoffTeam === 'home' ? -26 : 26);
  taker.y = midY();
  s.controlled = nearestOutfield(s, 'home');
}

export function attackGoalX(team) {
  return team === 'home' ? PITCH.x + PITCH.w : PITCH.x;
}
export function ownGoalX(team) {
  return team === 'home' ? PITCH.x : PITCH.x + PITCH.w;
}

export function nearestOutfield(s, team) {
  let best = null;
  let bd = Infinity;
  for (const p of s.players) {
    if (p.team !== team || p.role === 'gk') continue;
    const d = Math.hypot(p.x - s.ball.x, p.y - s.ball.y);
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}

function clampToPitch(p, margin = 0) {
  p.x = Math.min(PITCH.x + PITCH.w - margin, Math.max(PITCH.x + margin, p.x));
  p.y = Math.min(PITCH.y + PITCH.h - margin, Math.max(PITCH.y + margin, p.y));
}

function moveToward(p, tx, ty, speed, dt) {
  const dx = tx - p.x;
  const dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 2) { p.vx = 0; p.vy = 0; return; }
  const v = Math.min(speed, (d / Math.max(dt, 1e-4)) * 0.9);
  p.vx = (dx / d) * v;
  p.vy = (dy / d) * v;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
}

function ballCarrier(s, team) {
  let best = null;
  let bd = Infinity;
  for (const p of s.players) {
    if (p.team !== team) continue;
    const d = Math.hypot(p.x - s.ball.x, p.y - s.ball.y);
    if (d < bd) { bd = d; best = p; }
  }
  return bd < 30 ? best : null;
}

export function shoot(p, s) {
  const gx = attackGoalX(p.team);
  const gy = midY() + (p.y > midY() ? -34 : 34) * (Math.abs(p.y - midY()) > 60 ? 1 : 0.4);
  const dx = gx - s.ball.x;
  const dy = gy - s.ball.y;
  const d = Math.hypot(dx, dy) || 1;
  s.ball.vx = (dx / d) * SHOOT_SPEED;
  s.ball.vy = (dy / d) * SHOOT_SPEED;
  s.lastTouch = p.team;
  s.events.push('kick');
}

export function pass(p, s, tx, ty) {
  // Pass to the teammate best placed toward the clicked point (or the
  // nearest teammate ahead when no target is given).
  let best = null;
  let bs = -Infinity;
  for (const q of s.players) {
    if (q.team !== p.team || q === p) continue;
    const dx = q.x - p.x;
    const dy = q.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    const txd = (tx ?? p.x + dx) - p.x;
    const tyd = (ty ?? p.y + dy) - p.y;
    const td = Math.hypot(txd, tyd) || 1;
    const align = (dx * txd + dy * tyd) / (d * td);
    const score = align * 2 - d / 900 + (q.role === 'fw' ? 0.25 : 0);
    if (score > bs) { bs = score; best = q; }
  }
  if (!best) return;
  const lead = 0.25;
  const dx = best.x + best.vx * lead - s.ball.x;
  const dy = best.y + best.vy * lead - s.ball.y;
  const d = Math.hypot(dx, dy) || 1;
  s.ball.vx = (dx / d) * PASS_SPEED;
  s.ball.vy = (dy / d) * PASS_SPEED;
  s.lastTouch = p.team;
  s.events.push('kick');
}

function aiMove(p, s, dt) {
  const ball = s.ball;
  const hasBall = s.lastTouch === p.team;
  const gx = attackGoalX(p.team);
  const ox = ownGoalX(p.team);
  const my = midY();
  const distBall = Math.hypot(p.x - ball.x, p.y - ball.y);

  if (p.role === 'gk') {
    // Guard the line, track the ball's height, rush a slow ball nearby.
    let tx = ox + (p.team === 'home' ? 26 : -26);
    let ty = Math.min(my + GOAL_HALF * 0.8, Math.max(my - GOAL_HALF * 0.8, ball.y));
    let sp = p.speed;
    if (distBall < 110 && Math.hypot(ball.vx, ball.vy) < 260) {
      tx = ball.x; ty = ball.y; sp = 300;
    }
    moveToward(p, tx, ty, sp, dt);
    const carrier = ballCarrier(s, p.team);
    if (carrier === p && distBall < 30) {
      // Clear upfield, away from our own goal.
      s.ball.vx = (p.team === 'home' ? 1 : -1) * 430;
      s.ball.vy = (ball.y < my ? -120 : 120);
      s.events.push('kick');
    }
    return;
  }

  const carrier = ballCarrier(s, p.team);
  if (hasBall && carrier === p) {
    // Dribble at the goal; shoot once in range.
    const dGoal = Math.hypot(gx - p.x, my - p.y);
    if (dGoal < 300) { shoot(p, s); return; }
    const def = nearestOpponent(s, p);
    let tx = gx;
    let ty = my + (p.y < my ? -70 : 70);
    if (def && Math.hypot(def.x - p.x, def.y - p.y) < 90) {
      // Sidestep the nearest defender.
      ty = p.y + (def.y > p.y ? -120 : 120);
    }
    moveToward(p, tx, ty, p.speed, dt);
    return;
  }

  if (!hasBall) {
    // Two nearest outfielders press the ball; the rest hold shape, shifted
    // toward the ball so the team stays compact.
    const pressers = s.players
      .filter((q) => q.team === p.team && q.role !== 'gk')
      .sort((a, b) => Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y))
      .slice(0, 2);
    if (pressers.includes(p)) {
      moveToward(p, ball.x, ball.y, p.speed + 12, dt);
    } else {
      const shift = (ball.x - cx(0.5)) * 0.16;
      moveToward(p, p.hx + shift, p.hy + (ball.y - my) * 0.12, p.speed * 0.8, dt);
    }
    return;
  }

  // Teammate of the carrier: offer a lane, drift toward the attack.
  const shift = (ball.x - cx(0.5)) * 0.22;
  moveToward(p, p.hx + shift, p.hy + (ball.y - my) * 0.18, p.speed * 0.85, dt);
}

function nearestOpponent(s, p) {
  let best = null;
  let bd = Infinity;
  for (const q of s.players) {
    if (q.team === p.team) continue;
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    if (d < bd) { bd = d; best = q; }
  }
  return best;
}

function stepBall(s, dt) {
  const b = s.ball;
  const f = Math.pow(BALL_FRICTION, dt);
  b.vx *= f;
  b.vy *= f;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  const my = midY();

  // Top and bottom boards.
  if (b.y < PITCH.y + BALL_R) { b.y = PITCH.y + BALL_R; b.vy = Math.abs(b.vy) * 0.55; s.events.push('bounce'); }
  if (b.y > PITCH.y + PITCH.h - BALL_R) { b.y = PITCH.y + PITCH.h - BALL_R; b.vy = -Math.abs(b.vy) * 0.55; s.events.push('bounce'); }

  // Goal lines: through the mouth is a goal, the posts bounce it back.
  const inMouth = Math.abs(b.y - my) < GOAL_HALF - 2;
  if (b.x < PITCH.x - GOAL_DEPTH) {
    if (inMouth) return 'away';
    b.x = PITCH.x + BALL_R; b.vx = Math.abs(b.vx) * 0.5; s.events.push('bounce');
  } else if (b.x < PITCH.x + BALL_R && !inMouth) {
    b.x = PITCH.x + BALL_R; b.vx = Math.abs(b.vx) * 0.5;
  }
  if (b.x > PITCH.x + PITCH.w + GOAL_DEPTH) {
    if (inMouth) return 'home';
    b.x = PITCH.x + PITCH.w - BALL_R; b.vx = -Math.abs(b.vx) * 0.5; s.events.push('bounce');
  } else if (b.x > PITCH.x + PITCH.w - BALL_R && !inMouth) {
    b.x = PITCH.x + PITCH.w - BALL_R; b.vx = -Math.abs(b.vx) * 0.5;
  }
  return null;
}

function collidePlayers(s) {
  const ps = s.players;
  for (let i = 0; i < ps.length; i++) {
    for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i];
      const b = ps[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      const min = PLAYER_R * 2 - 2;
      if (d > 0 && d < min) {
        const push = (min - d) / 2;
        const nx = dx / d;
        const ny = dy / d;
        a.x -= nx * push; a.y -= ny * push;
        b.x += nx * push; b.y += ny * push;
      }
    }
  }
  // Ball vs players: dribble nudge, and a hard kick when a player runs in.
  for (const p of ps) {
    const dx = s.ball.x - p.x;
    const dy = s.ball.y - p.y;
    const d = Math.hypot(dx, dy);
    const min = PLAYER_R + BALL_R - 1;
    if (d > 0 && d < min) {
      const nx = dx / d;
      const ny = dy / d;
      s.ball.x = p.x + nx * min;
      s.ball.y = p.y + ny * min;
      const pv = Math.hypot(p.vx, p.vy);
      const bv = Math.hypot(s.ball.vx, s.ball.vy);
      if (pv > 60) {
        s.ball.vx = p.vx * 1.25 + nx * 60;
        s.ball.vy = p.vy * 1.25 + ny * 60;
      } else if (bv < 40) {
        s.ball.vx = p.vx * 0.9;
        s.ball.vy = p.vy * 0.9;
      }
      s.lastTouch = p.team;
    }
  }
  for (const p of ps) clampToPitch(p, PLAYER_R);
}

export function update(s, dt, input, click) {
  if (s.phase === 'goal') {
    s.bannerT -= dt;
    s.goalFlash = Math.max(0, s.goalFlash - dt * 2);
    if (s.bannerT <= 0) {
      const conceded = s.banner.includes(TEAMS.home.name) ? 'away' : 'home';
      resetPositions(s, conceded);
      s.phase = 'play';
    }
    return;
  }
  if (s.phase !== 'play') return;

  s.clock -= dt;
  if (s.clock <= 0) {
    s.clock = 0;
    s.phase = 'fulltime';
    s.events.push('whistle');
    return;
  }

  // Human control: the Senja outfielder nearest the ball.
  s.controlled = nearestOutfield(s, 'home');
  const me = s.controlled;
  if (me) {
    const mv = input.moveVector();
    const sp = input.pressed('shift') ? SPRINT_SPEED : WALK_SPEED;
    me.vx = mv.x * sp;
    me.vy = mv.y * sp;
    me.x += me.vx * dt;
    me.y += me.vy * dt;
    if (input.consume(' ') && Math.hypot(me.x - s.ball.x, me.y - s.ball.y) < 46) shoot(me, s);
    if (input.consume('x') || click) {
      const near = Math.hypot(me.x - s.ball.x, me.y - s.ball.y) < 60;
      if (near) pass(me, s, click?.x, click?.y);
    }
  }

  for (const p of s.players) {
    if (p !== me) aiMove(p, s, dt);
  }

  collidePlayers(s);
  const goal = stepBall(s, dt);
  if (goal) {
    if (goal === 'home') { s.scoreH += 1; s.banner = `GOL! ${TEAMS.home.full} ${s.scoreH} – ${s.scoreA}`; }
    else { s.scoreA += 1; s.banner = `GOL! ${TEAMS.away.full} ${s.scoreH} – ${s.scoreA}`; }
    s.phase = 'goal';
    s.bannerT = 2.6;
    s.goalFlash = 1;
    s.ball.vx = 0; s.ball.vy = 0;
    s.events.push('goal');
    s.events.push('whistle');
  }
}

export function resultText(s) {
  if (s.scoreH > s.scoreA) return `${TEAMS.home.full} MENANG ${s.scoreH}–${s.scoreA}`;
  if (s.scoreA > s.scoreH) return `${TEAMS.away.full} MENANG ${s.scoreA}–${s.scoreH}`;
  return `IMBANG ${s.scoreH}–${s.scoreA}`;
}
