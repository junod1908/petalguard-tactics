// Draws player characters, enemies, health bars, and intent badges.
import {CELL, ORIGIN} from './grid-and-terrain.js';
import {round} from './render-board.js';

// Draws Bram with his shield, helmet, plume, and sword.
function drawBram(c, color) {
  c.fillStyle = color; c.strokeStyle = '#fff'; c.lineWidth = 3.5;
  c.beginPath(); c.ellipse(0, 2, 13, 17, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#d9e6db'; c.beginPath(); c.arc(0, -9, 10, Math.PI, 0); c.fill(); c.stroke();
  c.strokeStyle = '#f1bb62'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -17); c.quadraticCurveTo(-9, -28, 1, -29); c.stroke();
  c.fillStyle = '#dcecf0'; c.strokeStyle = '#fff'; c.beginPath();
  c.moveTo(-19, -7); c.lineTo(-8, -13); c.lineTo(-7, 9); c.lineTo(-16, 15); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = '#a7d5db'; c.lineWidth = 2; c.beginPath(); c.moveTo(-13, -8); c.lineTo(-13, 9); c.stroke();
  c.strokeStyle = '#f5f3d6'; c.lineWidth = 3; c.beginPath(); c.moveTo(14, -7); c.lineTo(22, 9); c.stroke();
  c.fillStyle = '#c59a50'; c.fillRect(11, -8, 6, 4);
}

// Draws Wren with a hood, bow, and nocked arrow.
function drawWren(c, color) {
  c.fillStyle = color; c.strokeStyle = '#fff'; c.lineWidth = 3.5;
  c.beginPath(); c.ellipse(0, 3, 12, 17, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#23577d'; c.beginPath(); c.arc(0, -9, 12, Math.PI, Math.PI * 2); c.lineTo(10, -1); c.lineTo(-10, -1); c.closePath(); c.fill(); c.stroke();
  round(c, 2, -8, 2, '#fff4d4');
  c.strokeStyle = '#fff4d4'; c.lineWidth = 2.5; c.beginPath(); c.arc(14, 1, 17, -1.18, 1.18); c.stroke();
  c.beginPath(); c.moveTo(14, -16); c.lineTo(14, 18); c.stroke();
  c.strokeStyle = '#f7e5b0'; c.lineWidth = 2; c.beginPath(); c.moveTo(1, -1); c.lineTo(25, -1); c.stroke();
  c.beginPath(); c.moveTo(25, -1); c.lineTo(19, -5); c.moveTo(25, -1); c.lineTo(19, 3); c.stroke();
}

// Draws Poppy with leaf hat, flower, and watering can.
function drawPoppy(c, color) {
  c.fillStyle = color; c.strokeStyle = '#fff'; c.lineWidth = 3.5;
  c.beginPath(); c.ellipse(0, 3, 12, 17, -.2, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#7dbb68'; c.beginPath(); c.ellipse(-1, -13, 14, 7, -.4, 0, 7); c.fill(); c.stroke();
  c.strokeStyle = '#e7f4d9'; c.lineWidth = 2; c.beginPath(); c.moveTo(-12, -13); c.lineTo(11, -17); c.stroke();
  c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(2, 16); c.lineTo(2, 23); c.stroke();
  c.fillStyle = '#d7f0df'; c.strokeStyle = '#fff'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(7, 4); c.lineTo(20, 7); c.lineTo(17, 17); c.lineTo(6, 15); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(8, 4); c.quadraticCurveTo(12, -1, 17, 5); c.stroke();
  c.strokeStyle = '#d3e9e1'; c.beginPath(); c.moveTo(19, 8); c.lineTo(24, 4); c.stroke();
  round(c, 2, -21, 4, '#e97089'); round(c, 2, -21, 1.5, '#ffd46a');
}

// Draws Dew as a droplet carrying a sprinkler nozzle with visible spray.
function drawDew(c, color) {
  c.fillStyle = color; c.strokeStyle = '#fff'; c.lineWidth = 3.5;
  c.beginPath(); c.moveTo(0, -22); c.bezierCurveTo(23, -3, 15, 17, 0, 19);
  c.bezierCurveTo(-17, 14, -20, -5, 0, -22); c.fill(); c.stroke();
  c.fillStyle = '#b9e7f0'; c.beginPath(); c.ellipse(-5, -1, 5, 9, -.4, 0, 7); c.fill();
  c.strokeStyle = '#dceef0'; c.lineWidth = 3; c.beginPath(); c.moveTo(9, 8); c.lineTo(20, 4); c.lineTo(23, -1); c.stroke();
  c.fillStyle = '#f5d277'; c.fillRect(17, -4, 9, 5);
  for (const [x, y] of [[23, -10], [28, -6], [24, 2], [30, 1]]) round(c, x, y, 2, '#dffaff');
}

// Dispatches to the character illustration for the selected knight.
export function drawKnight(c, unit) {
  if (unit.id === 'bram') drawBram(c, unit.color);
  else if (unit.id === 'wren') drawWren(c, unit.color);
  else if (unit.id === 'poppy') drawPoppy(c, unit.color);
  else drawDew(c, unit.color);
}

// Draws an insect enemy with its recognizable silhouette.
function drawEnemy(c, unit) {
  c.strokeStyle = '#563343'; c.lineWidth = 2.5; c.fillStyle = unit.color;
  if (unit.type === 'queen' || unit.type === 'beetle') {
    const scale = unit.type === 'queen' ? 1.48 : 1;
    c.save(); c.scale(scale, scale);
    for (const side of [-1, 1]) for (const y of [-7, 1, 9]) {
      c.beginPath(); c.moveTo(side * 10, y); c.lineTo(side * 19, y + (y < 0 ? -5 : 5)); c.lineTo(side * 21, y + (y < 0 ? -9 : 9)); c.stroke();
    }
    c.beginPath(); c.ellipse(0, 1, 17, 14, 0, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = '#742f4a'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -12); c.lineTo(0, 14); c.stroke();
    c.fillStyle = '#e78698'; c.beginPath(); c.moveTo(-7, -11); c.lineTo(0, -20); c.lineTo(7, -11); c.closePath(); c.fill(); c.stroke();
    c.restore();
    if (unit.type === 'queen') {
      c.fillStyle = '#ffd85e'; c.strokeStyle = '#6b3d39'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-17, -18); c.lineTo(-16, -34); c.lineTo(-6, -25); c.lineTo(0, -39); c.lineTo(7, -25); c.lineTo(17, -34); c.lineTo(17, -18); c.closePath(); c.fill(); c.stroke();
      for (const x of [-11, 0, 11]) round(c, x, -29 + (x === 0 ? -4 : 0), 2, '#fff4ba');
    }
    round(c, -7, -2, 2.5, '#fff'); round(c, 7, -2, 2.5, '#fff');
  } else if (unit.type === 'wasp') {
    c.fillStyle = '#f4e8cb'; c.strokeStyle = '#563343';
    c.beginPath(); c.ellipse(-7, -11, 10, 6, -.5, 0, 7); c.ellipse(8, -11, 10, 6, .5, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#d8a637'; c.beginPath(); c.ellipse(0, 2, 17, 12, 0, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = '#593440'; c.lineWidth = 4; c.beginPath(); c.moveTo(-5, -8); c.lineTo(-5, 11); c.moveTo(6, -9); c.lineTo(6, 12); c.stroke();
    c.beginPath(); c.moveTo(15, 3); c.lineTo(22, 8); c.stroke();
    round(c, -11, -2, 2, '#fff'); round(c, 0, -3, 2, '#fff');
  } else {
    c.fillStyle = 'rgba(103, 72, 137, .38)'; c.strokeStyle = '#563343'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(-19, 11); c.quadraticCurveTo(-27, 15, -23, 19); c.quadraticCurveTo(-14, 22, -7, 18); c.fill(); c.stroke();
    c.fillStyle = unit.color; c.beginPath(); c.ellipse(0, 7, 20, 11, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.strokeStyle = '#8b4057'; c.lineWidth = 2;
    for (const x of [-9, 0, 9]) { c.beginPath(); c.arc(x, 7, 8, .2, 2.9); c.stroke(); }
    for (const side of [-1, 1]) {
      c.beginPath(); c.moveTo(side * 9, 0); c.quadraticCurveTo(side * 13, -9, side * 17, -17); c.stroke();
      c.fillStyle = '#fff8e8'; c.beginPath(); c.arc(side * 17, -18, 4, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#342b3a'; c.beginPath(); c.arc(side * 18, -18, 1.7, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = '#d48391'; c.beginPath(); c.ellipse(0, 11, 9, 3, 0, 0, Math.PI * 2); c.fill();
  }
}

// Draws active units, health, player names, and clear enemy intent badges.
export function drawUnits(c, s, now = 0) {
  const units = [...s.enemies, ...s.units].filter(item => item.alive).map(unit => {
    const visual = unit.visual, progress = visual ? Math.min(1, visual.t / visual.d) : 1;
    const eased = 1 - Math.pow(1 - progress, 3);
    const ux = visual ? visual.from.x + (visual.to.x - visual.from.x) * eased : unit.x;
    const uy = visual ? visual.from.y + (visual.to.y - visual.from.y) * eased : unit.y;
    const x = ORIGIN.x + ux * CELL + CELL / 2;
    let y = ORIGIN.y + uy * CELL + CELL / 2;
    const player = !!unit.role;
    const hit = s.juice.items.findLast?.(item => Math.abs(item.x - unit.x) < .1 && Math.abs(item.y - unit.y) < .1 && item.kind === 'hit');
    const squash = hit ? 1 + Math.sin(hit.t / hit.d * Math.PI) * .13 : 1;
    if (visual) y -= Math.sin(progress * Math.PI) * 10;
    else if (player) y -= Math.sin(now * .003 + unit.x * 1.7 + unit.y) * 1.5;
    if (player) y -= 5;
    return {unit, x, y, squash, player};
  });

  // Draw every body first so foreground badges stay visible over neighboring sprites.
  for (const {unit, x, y, squash, player} of units) {
    c.save(); c.translate(x, y); c.scale(squash, 2 - squash);
    if (s.selected === unit.id) {
      const pulse = (Math.sin(now * .006) + 1) / 2;
      c.strokeStyle = `rgba(255,255,255,${.72 + pulse * .28})`; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 27 + pulse * 2, 0, 7); c.stroke();
      c.shadowColor = player ? '#49cee1' : '#f24b78'; c.shadowBlur = 18;
    }
    if (player) { c.scale(1.3, 1.3); drawKnight(c, unit); } else drawEnemy(c, unit);
    c.restore();
  }

  // Keep bars, name/HP plates, intents, and ability previews in front of all bodies.
  for (const {unit, x, y, player} of units) {
    c.fillStyle = '#315546'; c.fillRect(x - 20, y + 21, 40, 5);
    c.fillStyle = player ? '#27a7a3' : '#dc4e70'; c.fillRect(x - 20, y + 21, 40 * Math.max(0, unit.hp / unit.maxHp), 5);
    if (player) {
      c.font = '800 11px system-ui'; c.textAlign = 'center';
      const label = `${unit.name} ${unit.hp}`;
      c.fillStyle = '#13565a'; c.beginPath(); c.roundRect(x - 27, y + 28, 54, 17, 8); c.fill();
      c.fillStyle = '#fff'; c.fillText(label, x, y + 40);
    } else {
      c.font = '900 12px system-ui'; c.textAlign = 'center';
      c.fillStyle = '#fff8e8'; c.beginPath(); c.roundRect(x - 18, y + 27, 36, 17, 8); c.fill();
      c.fillStyle = '#7a3349'; c.fillText(`${unit.hp}`, x, y + 40);
    }
    if (!player && unit.intent) {
      const icon = unit.intent === 'CHARGE' ? 'CHG' : unit.intent === 'SUMMON' ? 'CALL' : unit.intent === 'STING' ? 'STG' : '!';
      const label = `${icon} ${unit.target ? unit.damage : ''}`;
      const badgeY = unit.type === 'queen' ? y - 68 : y - 38;
      c.font = '900 13px system-ui'; c.textAlign = 'center';
      const width = Math.max(36, c.measureText(label).width + 14);
      c.fillStyle = '#fff9ee'; c.beginPath(); c.roundRect(x - width / 2, badgeY, width, 22, 9); c.fill();
      c.strokeStyle = '#b94b5b'; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = '#a33142'; c.fillText(label, x, badgeY + 16);
    }
    if (!player && s.abilityMode === 'dew' && Math.max(Math.abs(unit.x - s.cursor.x), Math.abs(unit.y - s.cursor.y)) <= 1) {
      c.fillStyle = '#fff8e8'; c.beginPath(); c.roundRect(x + 13, y + 2, 35, 22, 8); c.fill();
      c.strokeStyle = '#b94b5b'; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = '#bd4767'; c.font = '900 14px system-ui'; c.textAlign = 'center'; c.fillText('−5', x + 30, y + 18);
    }
  }
}
