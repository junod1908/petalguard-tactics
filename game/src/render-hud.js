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

// Draws a compact class or enemy silhouette inside an initiative chip.
function drawInitiativeIcon(c, unit, x, y) {
  c.save(); c.translate(x, y); c.strokeStyle = '#fff8e8'; c.fillStyle = '#fff8e8'; c.lineWidth = 1.8; c.lineCap = 'round'; c.lineJoin = 'round';
  if (unit.id === 'bram') { c.beginPath(); c.moveTo(-7, -7); c.lineTo(7, -7); c.lineTo(6, 5); c.lineTo(0, 9); c.lineTo(-6, 5); c.closePath(); c.fill(); }
  else if (unit.id === 'wren') { c.beginPath(); c.arc(0, 0, 8, -1.2, 1.2); c.stroke(); c.beginPath(); c.moveTo(0, -8); c.lineTo(0, 8); c.moveTo(-7, 0); c.lineTo(8, 0); c.lineTo(4, -3); c.moveTo(8, 0); c.lineTo(4, 3); c.stroke(); }
  else if (unit.id === 'poppy') { c.beginPath(); c.ellipse(-1, 1, 9, 5, -.4, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-6, 4); c.lineTo(5, -3); c.stroke(); }
  else if (unit.id === 'dew') { c.beginPath(); c.moveTo(0, -9); c.bezierCurveTo(10, 0, 7, 8, 0, 9); c.bezierCurveTo(-8, 7, -9, 0, 0, -9); c.fill(); }
  else if (unit.type === 'queen' || unit.type === 'beetle') {
    c.strokeStyle = '#563343'; c.lineWidth = 1.5;
    for (const side of [-1, 1]) for (const legY of [-3, 2, 6]) {
      c.beginPath(); c.moveTo(side * 5, legY); c.lineTo(side * 9, legY + (legY < 0 ? -2 : 2)); c.stroke();
    }
    c.fillStyle = unit.color; c.beginPath(); c.ellipse(0, 1, 8, 6, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.strokeStyle = '#74364a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 6); c.stroke();
    if (unit.type === 'queen') {
      c.fillStyle = '#ffd85e'; c.strokeStyle = '#6b3d39'; c.lineWidth = 1.3;
      c.beginPath(); c.moveTo(-7, -6); c.lineTo(-7, -11); c.lineTo(-3, -8); c.lineTo(0, -13); c.lineTo(3, -8); c.lineTo(7, -11); c.lineTo(7, -6); c.closePath(); c.fill(); c.stroke();
    }
  }
  else if (unit.type === 'wasp') {
    c.fillStyle = '#e7f4df'; c.strokeStyle = '#a8d5cf'; c.lineWidth = 1;
    c.beginPath(); c.ellipse(-5, -5, 5, 3, -.45, 0, Math.PI * 2); c.ellipse(5, -5, 5, 3, .45, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#f1bf42'; c.strokeStyle = '#563343'; c.lineWidth = 1.5;
    c.beginPath(); c.ellipse(0, 2, 8, 5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.ellipse(0, 2, 8, 5, 0, 0, Math.PI * 2); c.clip();
    c.strokeStyle = '#694331'; c.lineWidth = 2.3;
    for (const stripeX of [-4, 2, 7]) { c.beginPath(); c.moveTo(stripeX, -4); c.lineTo(stripeX, 8); c.stroke(); }
    c.restore();
  }
  else {
    c.strokeStyle = '#563343'; c.lineWidth = 1.6;
    c.beginPath(); c.ellipse(0, 5, 10, 5, 0, 0, Math.PI * 2); c.fillStyle = unit.color; c.fill(); c.stroke();
    for (const stalkX of [-4, 4]) {
      c.beginPath(); c.moveTo(stalkX, 2); c.lineTo(stalkX * 1.35, -5); c.stroke();
      c.fillStyle = '#fff8e8'; c.beginPath(); c.arc(stalkX * 1.35, -6, 2.5, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#342b3a'; c.beginPath(); c.arc(stalkX * 1.35 + .5, -6, .9, 0, Math.PI * 2); c.fill();
    }
  }
  c.restore();
}

// Draws the complete HUD in dedicated bands around the board.
export function drawHud(c, s) {
  c.fillStyle = '#fff9e9'; box(c, 36, 16, 1208, 72, 18);
  text(c, 'PETALGUARD', 55, 47, 20, '#1b6970', 900);
  text(c, `MAP ${s.map.index + 1} / 3   ·   ${s.map.name}`, 220, 43, 16);
  text(c, s.map.subtitle, 220, 67, 13, '#405a45');
  text(c, s.phase === 'player' ? 'YOUR TURN — move + act in any order' : 'INVADERS ACT', 900, 47, 16, '#17666b', 800);

  text(c, 'INITIATIVE', 54, 119, 12, '#405a45', 800);
  const order = [...s.units, ...s.enemies].filter(unit => unit.alive).sort((a, b) => a.y - b.y || a.x - b.x);
  order.forEach((unit, index) => {
    const x = 54 + index * 52;
    c.fillStyle = unit.acted ? '#d0d9c5' : unit.role ? '#27889a' : '#cf5271'; box(c, x, 128, 43, 35, 10);
    drawInitiativeIcon(c, unit, x + 21, 144);
    c.fillStyle = '#294738'; c.fillRect(x + 4, 161, 35, 4);
    c.fillStyle = unit.role ? '#63d3bb' : '#ffb174'; c.fillRect(x + 4, 161, 35 * Math.max(0, unit.hp / unit.maxHp), 4);
    if (unit.id === s.active || unit.id === s.selected) {
      c.strokeStyle = unit.id === s.active ? '#ecaa3c' : '#fff'; c.lineWidth = unit.id === s.active ? 3 : 1.5;
      c.strokeRect(x - 2, 126, 47, 39);
    }
  });

  const panelX = ORIGIN.x + 9 * CELL + 86;
  c.fillStyle = '#fffaf0'; box(c, panelX, 184, 548, 419, 18);
  text(c, 'KNIGHT ROSTER', panelX + 18, 211, 15, '#405a45', 800);
  s.units.forEach((unit, index) => {
    const y = 237 + index * 64, data = CLASSES[unit.id];
    c.fillStyle = !unit.alive ? '#eee5df' : unit.acted ? '#e3e4dc' : '#e8f4df'; box(c, panelX + 12, y - 21, 512, 61, 12);
    text(c, `${unit.name}  ·  ${unit.role}${unit.alive ? '' : ' · DOWN'}`, panelX + 24, y, 16, unit.alive && !unit.acted ? '#28544f' : '#655f55', 800);
    text(c, `${unit.hp}/${unit.maxHp} HP   ·   ${unit.move} move   ·   range ${unit.range.join('–')}`, panelX + 24, y + 20, 13, '#40594d');
    const descriptions = {bram: 'Push a foe 1 tile; adjacent allies take 2 less damage', wren: 'Deal 5 damage to every foe in a row within 4 tiles', poppy: 'Grow a hedge within 2 tiles; it blocks sight', dew: '3×3 splash deals 5 damage and pushes foes outward'};
    text(c, descriptions[unit.id], panelX + 24, y + 37, 11, '#40594d', 600);
    text(c, `${data.ability} · ${unit.cool ? `CD ${unit.cool}` : 'READY'}`, panelX + 315, y + 20, 12, '#17666b', 700);
  });

  text(c, 'BANNER MORALE', panelX + 17, 516, 13, '#405a45', 800);
  c.fillStyle = '#d9e4cf'; box(c, panelX + 17, 527, 490, 13, 7);
  c.fillStyle = s.morale >= 100 ? '#f0aa35' : '#65b88c'; box(c, panelX + 17, 527, 490 * s.morale / 100, 13, 7);
  text(c, `${s.morale}%`, panelX + 17, 554, 12);
  c.fillStyle = s.morale >= 100 ? '#a86a12' : '#ccd8c5'; box(c, panelX + 17, 561, 220, 42, 11);
  text(c, 'BANNER SURGE', panelX + 34, 588, 14, s.morale >= 100 ? '#fff' : '#435846', 900);
  c.fillStyle = '#286e66'; box(c, panelX + 251, 561, 256, 42, 11);
  text(c, 'END TURN [SPACE]', panelX + 272, 588, 14, '#fff', 900);

  if (s.preview) {
    const p = s.preview, mods = [p.cover && 'COVER −25% HIT', p.flank && 'FLANK +20% / +2', p.highGround && 'HIGH GROUND +10%', p.aura && 'BRAM AURA −2'].filter(Boolean).join(' · ') || (p.chance >= 100 ? 'GUARANTEED HIT' : `NO MODIFIERS · BASE ${p.chance}%`);
    c.fillStyle = '#fff'; box(c, ORIGIN.x, 622, 1174, 34, 10);
    text(c, `HIT ${p.chance}% · DMG ${p.low}–${p.high} · COUNTER ${p.counter} · ${mods}`, ORIGIN.x + 12, 644, 14, '#87394c', 800);
  }

  text(c, 'WASD / ARROWS move cursor · CLICK select / act · TAB cycle · 1–3 ability · ENTER confirm · ESC cancel · M mute · R restart', 53, 672, 12, '#405a45', 700);
  Object.entries(TERRAIN).forEach(([key, value], index) => {
    const x = 53 + index * 170; c.fillStyle = value.color; box(c, x, 686, 18, 18, 4);
    const labels = {plain: 'Path', hedge: 'Hedge / cover', flower: 'Flower / high ground', pond: 'Pond / blocked', thorn: 'Thorns / 3 dmg', sun: 'Sun / heal + charge', slime: 'Slime / slow'};
    text(c, labels[key], x + 24, 700, 11, '#405546');
  });
  if (s.banner) {
    const surgeWave = s.banner.includes('BANNER SURGE'), pulse = (Math.sin(performance.now() * .012) + 1) / 2;
    c.fillStyle = surgeWave ? '#fff0bd' : '#fff5d2'; box(c, 460, 91, 390, 31, 12);
    if (surgeWave) { c.strokeStyle = `rgba(222,157,49,${.45 + .5 * pulse})`; c.lineWidth = 2 + pulse * 2; c.strokeRect(460, 91, 390, 31); }
    text(c, s.banner, 476, 112, 13, '#8d5b27', 800);
  }
}
