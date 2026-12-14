// Draws the mission banner, initiative, roster, controls, and combat preview.
import {CELL, ORIGIN, TERRAIN} from './grid-and-terrain.js';
import {CLASSES} from './unit-classes.js';

// Draws a filled rounded rectangle.
function box(c, x, y, w, h, r = 14) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}

// Draws left-aligned interface text with shared font styling.
function text(c, value, x, y, size = 16, color = '#294738', weight = 600) {
  c.font = `${weight} ${size}px system-ui`; c.fillStyle = color; c.textAlign = 'left'; c.fillText(value, x, y);
}

// Draws the complete HUD in dedicated bands around the board.
export function drawHud(c, s) {
  c.fillStyle = '#fff9e9'; box(c, 36, 16, 1208, 72, 18);
  text(c, 'PETALGUARD', 55, 47, 20, '#1b6970', 900);
  text(c, `MAP ${s.map.index + 1} / 3   ·   ${s.map.name}`, 220, 43, 16);
  text(c, s.map.subtitle, 220, 67, 13, '#66836a');
  text(c, s.phase === 'player' ? 'YOUR TURN — move + act in any order' : 'INVADERS ACT', 900, 47, 16, '#258c8d', 800);

  text(c, 'INITIATIVE', 54, 119, 11, '#66836a', 800);
  const order = [...s.units, ...s.enemies].filter(unit => unit.alive).sort((a, b) => a.y - b.y || a.x - b.x);
  order.forEach((unit, index) => {
    const x = 54 + index * 52;
    c.fillStyle = unit.acted ? '#d0d9c5' : unit.role ? '#27889a' : '#cf5271'; box(c, x, 128, 43, 35, 10);
    text(c, unit.name[0], x + 15, 151, 15, '#fff', 900);
    if (unit.id === s.active || unit.id === s.selected) {
      c.strokeStyle = unit.id === s.active ? '#ecaa3c' : '#fff'; c.lineWidth = unit.id === s.active ? 3 : 1.5;
      c.strokeRect(x - 2, 126, 47, 39);
    }
  });

  const panelX = ORIGIN.x + 9 * CELL + 86;
  c.fillStyle = '#fffaf0'; box(c, panelX, 184, 276, 419, 18);
  text(c, 'KNIGHT ROSTER', panelX + 18, 211, 12, '#70876c', 800);
  s.units.forEach((unit, index) => {
    const y = 237 + index * 64, data = CLASSES[unit.id];
    c.fillStyle = !unit.alive ? '#eee5df' : unit.acted ? '#e3e4dc' : '#e8f4df'; box(c, panelX + 12, y - 19, 250, 54, 12);
    text(c, `${unit.name}  ·  ${unit.role}${unit.alive ? '' : ' · DOWN'}`, panelX + 24, y, 14, unit.alive && !unit.acted ? '#28544f' : '#a09b8a', 800);
    text(c, `${unit.hp}/${unit.maxHp} HP   ·   ${unit.move} move   ·   range ${unit.range.join('–')}`, panelX + 24, y + 19, 11, '#536d60');
    text(c, `${data.ability}   ${unit.cool ? '●○○' : '●●●'}`, panelX + 24, y + 34, 10, '#26889a');
  });

  text(c, 'BANNER MORALE', panelX + 17, 516, 12, '#657d69', 800);
  c.fillStyle = '#d9e4cf'; box(c, panelX + 17, 527, 238, 13, 7);
  c.fillStyle = s.morale >= 100 ? '#f0aa35' : '#65b88c'; box(c, panelX + 17, 527, 238 * s.morale / 100, 13, 7);
  text(c, `${s.morale}%`, panelX + 210, 554, 11);
  c.fillStyle = s.morale >= 100 ? '#dc9d37' : '#ccd8c5'; box(c, panelX + 17, 565, 112, 38, 11);
  text(c, 'BANNER SURGE', panelX + 27, 589, 12, s.morale >= 100 ? '#fff' : '#7f8e7c', 900);
  c.fillStyle = '#388b80'; box(c, panelX + 140, 565, 115, 38, 11);
  text(c, 'END TURN [SPACE]', panelX + 147, 589, 10, '#fff', 900);

  if (s.preview) {
    const p = s.preview, mods = [p.cover && 'COVER −25% HIT', p.flank && 'FLANK +20% / +2', p.highGround && 'HIGH GROUND +10%', p.aura && 'BRAM AURA −2'].filter(Boolean).join(' · ') || 'CLEAR SHOT';
    c.fillStyle = '#fff'; box(c, ORIGIN.x, 622, 9 * CELL, 34, 10);
    text(c, `HIT ${p.chance}% · DMG ${p.low}–${p.high} · COUNTER ${p.counter} · ${mods}`, ORIGIN.x + 12, 644, 12, '#ad4960', 800);
  }

  text(c, 'WASD / ARROWS move cursor · CLICK select / act · TAB cycle · 1–3 ability · ENTER confirm · ESC cancel · M mute · R restart', 53, 672, 11, '#52715c', 700);
  Object.entries(TERRAIN).forEach(([key, value], index) => {
    const x = 53 + index * 170; c.fillStyle = value.color; box(c, x, 686, 18, 18, 4);
    text(c, value.label, x + 24, 700, 9, '#536c59');
  });
  text(c, 'MISSION BRIEF', 53, 179, 11, '#54715d', 800);

  if (s.banner) {
    const surgeWave = s.banner.includes('BANNER SURGE'), pulse = (Math.sin(performance.now() * .012) + 1) / 2;
    c.fillStyle = surgeWave ? '#fff0bd' : '#fff5d2'; box(c, 460, 91, 390, 31, 12);
    if (surgeWave) { c.strokeStyle = `rgba(222,157,49,${.45 + .5 * pulse})`; c.lineWidth = 2 + pulse * 2; c.strokeRect(460, 91, 390, 31); }
    text(c, s.banner, 476, 112, 13, '#8d5b27', 800);
  }
}
