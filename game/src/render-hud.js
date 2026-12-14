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
  text(c, s.map.subtitle, 220, 67, 13, '#405a45');
  text(c, s.phase === 'player' ? 'YOUR TURN — move + act in any order' : 'INVADERS ACT', 900, 47, 16, '#17666b', 800);

  text(c, 'INITIATIVE', 54, 119, 12, '#405a45', 800);
  const order = [...s.units, ...s.enemies].filter(unit => unit.alive).sort((a, b) => a.y - b.y || a.x - b.x);
  order.forEach((unit, index) => {
    const x = 54 + index * 52;
    c.fillStyle = unit.acted ? '#d0d9c5' : unit.role ? '#27889a' : '#cf5271'; box(c, x, 128, 43, 35, 10);
    text(c, unit.name[0], x + 15, 151, 15, '#fff', 900);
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
    c.fillStyle = !unit.alive ? '#eee5df' : unit.acted ? '#e3e4dc' : '#e8f4df'; box(c, panelX + 12, y - 19, 512, 54, 12);
    text(c, `${unit.name}  ·  ${unit.role}${unit.alive ? '' : ' · DOWN'}`, panelX + 24, y, 16, unit.alive && !unit.acted ? '#28544f' : '#655f55', 800);
    text(c, `${unit.hp}/${unit.maxHp} HP   ·   ${unit.move} move   ·   range ${unit.range.join('–')}`, panelX + 24, y + 20, 13, '#40594d');
    text(c, `${data.ability}   ${unit.cool ? '●○○' : '●●●'}`, panelX + 315, y + 20, 12, '#17666b', 700);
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
  text(c, 'MISSION BRIEF', 53, 179, 11, '#54715d', 800);

  if (s.banner) {
    const surgeWave = s.banner.includes('BANNER SURGE'), pulse = (Math.sin(performance.now() * .012) + 1) / 2;
    c.fillStyle = surgeWave ? '#fff0bd' : '#fff5d2'; box(c, 460, 91, 390, 31, 12);
    if (surgeWave) { c.strokeStyle = `rgba(222,157,49,${.45 + .5 * pulse})`; c.lineWidth = 2 + pulse * 2; c.strokeRect(460, 91, 390, 31); }
    text(c, s.banner, 476, 112, 13, '#8d5b27', 800);
  }
}
