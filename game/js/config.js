// Lapangan Senja — shared constants for a 4v4 street-soccer match at dusk.
// Canvas 1280x800; the pitch sits under a scoreboard strip at the top.
export const W = 1280;
export const H = 800;

export const PITCH = { x: 70, y: 116, w: 1140, h: 604 };
export const GOAL_HALF = 96; // half the height of a goal mouth
export const GOAL_DEPTH = 30;
export const MATCH_SECONDS = 120;

export const TEAMS = {
  home: { key: 'home', name: 'SENJA', full: 'Senja FC', color: '#ef4b2e', dark: '#8f2412', trim: '#ffd166' },
  away: { key: 'away', name: 'PANTAI', full: 'Pantai FC', color: '#2f7fe8', dark: '#144a94', trim: '#bfe3ff' },
};

// 4v4: one keeper and three outfield players per side. `home` is the fraction
// of the pitch width from the side's own goal line to its base position.
export const FORMATION = [
  { role: 'gk', fx: 0.045, fy: 0.5, num: 1 },
  { role: 'df', fx: 0.26, fy: 0.26, num: 4 },
  { role: 'mf', fx: 0.38, fy: 0.5, num: 8 },
  { role: 'fw', fx: 0.46, fy: 0.74, num: 9 },
];

export const PLAYER_R = 17;
export const BALL_R = 9;
export const WALK_SPEED = 250;
export const SPRINT_SPEED = 330;
export const BALL_FRICTION = 0.35; // ball speed kept after one second (exponential)
export const SHOOT_SPEED = 640;
export const PASS_SPEED = 430;

export const cx = (fx) => PITCH.x + fx * PITCH.w;
export const cy = (fy) => PITCH.y + fy * PITCH.h;
export const midY = () => PITCH.y + PITCH.h / 2;

export function fmtClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
