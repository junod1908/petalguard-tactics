// Draws terrain, intent markers, and tactical tile overlays.
import {COLS, ROWS, CELL, ORIGIN, terrainAt, TERRAIN} from './grid-and-terrain.js';

// Draws a filled circle used by terrain details and unit art.
const round = (c, x, y, r, color) => {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
};

// Draws one of the game's terrain illustrations.
function drawTerrain(c, terrain, px, py) {
  const centerX = px + CELL / 2;
  const centerY = py + CELL / 2;
  c.save();
  if (terrain === 'hedge') {
    for (const [dx, dy, radius] of [[-15, 4, 12], [0, -7, 15], [15, 4, 12], [0, 12, 13]]) {
      round(c, centerX + dx, centerY + dy, radius, '#287347');
    }
    c.strokeStyle = '#174f36'; c.lineWidth = 2; c.beginPath();
    c.moveTo(centerX - 18, centerY + 8); c.lineTo(centerX + 18, centerY + 8); c.stroke();
  } else if (terrain === 'flower') {
    for (const [dx, dy, color] of [[-12, -5, '#e76b82'], [10, -10, '#f6a2b1'], [2, 12, '#e97591']]) {
      round(c, centerX + dx, centerY + dy, 5, color);
      round(c, centerX + dx, centerY + dy, 2, '#ffd76e');
    }
    c.strokeStyle = '#54854b'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(centerX - 12, centerY + 15); c.lineTo(centerX + 12, centerY + 15); c.stroke();
  } else if (terrain === 'pond') {
    c.strokeStyle = '#fff'; c.lineWidth = 2.5;
    for (const dy of [-10, 0, 10]) {
      c.beginPath(); c.moveTo(centerX - 18, centerY + dy);
      c.quadraticCurveTo(centerX - 8, centerY + dy - 5, centerX, centerY + dy);
      c.quadraticCurveTo(centerX + 9, centerY + dy + 5, centerX + 18, centerY + dy); c.stroke();
    }
  } else if (terrain === 'thorn') {
    c.fillStyle = '#9e493d'; c.strokeStyle = '#71362f'; c.lineWidth = 1.5;
    for (const dx of [-14, 0, 14]) {
      c.beginPath(); c.moveTo(centerX + dx - 7, centerY + 14);
      c.lineTo(centerX + dx, centerY - 14); c.lineTo(centerX + dx + 7, centerY + 14); c.closePath(); c.fill(); c.stroke();
    }
  } else if (terrain === 'sun') {
    c.strokeStyle = '#e7a928'; c.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      c.beginPath(); c.moveTo(centerX + Math.cos(angle) * 13, centerY + Math.sin(angle) * 13);
      c.lineTo(centerX + Math.cos(angle) * 21, centerY + Math.sin(angle) * 21); c.stroke();
    }
    round(c, centerX, centerY, 12, '#ffd347');
  } else if (terrain === 'slime') {
    c.fillStyle = '#906bc2'; c.beginPath();
    c.ellipse(centerX, centerY + 3, 21, 12, -.12, 0, Math.PI * 2); c.fill();
    round(c, centerX - 10, centerY - 4, 5, '#bfa5e5');
    round(c, centerX + 8, centerY + 4, 3, '#d6c5ed');
  }
  c.restore();
}

// Draws the board and tactical overlays while keeping the terrain visible.
export function drawBoard(c, s) {
  const {x: ox, y: oy} = ORIGIN;
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const px = ox + x * CELL, py = oy + y * CELL;
      const terrain = terrainAt(s.map, x, y);
      c.fillStyle = (x + y) % 2 ? '#b9df91' : '#d8efb4';
      c.fillRect(px, py, CELL, CELL);
      c.strokeStyle = '#789b68'; c.lineWidth = 1; c.strokeRect(px, py, CELL, CELL);
      if (terrain !== 'plain') {
        c.fillStyle = TERRAIN[terrain].color; c.globalAlpha = .48;
        c.fillRect(px + 3, py + 3, CELL - 6, CELL - 6); c.globalAlpha = 1;
        drawTerrain(c, terrain, px, py);
      }
    }
  }

  if (s.abilityMode === 'dew' && s.cursor) {
    for (let y = Math.max(0, s.cursor.y - 1); y <= Math.min(ROWS - 1, s.cursor.y + 1); y++) {
      for (let x = Math.max(0, s.cursor.x - 1); x <= Math.min(COLS - 1, s.cursor.x + 1); x++) {
        const px = ox + x * CELL, py = oy + y * CELL;
        c.fillStyle = 'rgba(246, 151, 67, .34)'; c.fillRect(px + 2, py + 2, CELL - 4, CELL - 4);
        c.fillStyle = '#a04c35'; c.font = '900 13px system-ui'; c.textAlign = 'center';
        c.fillText('−5', px + CELL / 2, py + CELL - 5);
      }
    }
  }

  const queen = s.enemies.find(enemy => enemy.alive && enemy.type === 'queen' && enemy.intent === 'CHARGE');
  if (queen?.target) {
    const rowY = oy + queen.target.y * CELL;
    c.fillStyle = 'rgba(217, 55, 70, .24)'; c.fillRect(ox, rowY, COLS * CELL, CELL);
    c.save(); c.translate(ox + COLS * CELL, rowY); c.scale(-1, 1);
    c.fillStyle = '#a52e42'; c.font = '900 24px system-ui'; c.textAlign = 'center';
    for (let x = 0; x < COLS; x++) c.fillText('>>>', x * CELL + CELL / 2, CELL / 2 + 8);
    c.restore();
  }

  // Movement uses a soft tint and a small center dot.
  for (const key of s.moveTiles || []) {
    const [x, y] = key.split(',').map(Number), px = ox + x * CELL, py = oy + y * CELL;
    c.fillStyle = 'rgba(35, 137, 194, .48)'; c.fillRect(px + 2, py + 2, CELL - 4, CELL - 4);
    c.strokeStyle = '#17658c'; c.lineWidth = 2; c.strokeRect(px + 3, py + 3, CELL - 6, CELL - 6);
    round(c, px + CELL / 2, py + CELL / 2, 5, '#145a80');
  }

  // Only enemies in attack range receive red corner brackets.
  const selected = [...s.units, ...s.enemies].find(unit => unit.id === s.selected);
  if (selected) {
    for (const enemy of s.enemies.filter(unit => unit.alive)) {
      const key = `${enemy.x},${enemy.y}`;
      if (!s.rangeTiles?.has(key)) continue;
      const px = ox + enemy.x * CELL, py = oy + enemy.y * CELL, inset = 5, length = 13;
      c.strokeStyle = '#c52e43'; c.lineWidth = 4; c.lineCap = 'square';
      c.beginPath();
      c.moveTo(px + inset, py + inset + length); c.lineTo(px + inset, py + inset); c.lineTo(px + inset + length, py + inset);
      c.moveTo(px + CELL - inset - length, py + inset); c.lineTo(px + CELL - inset, py + inset); c.lineTo(px + CELL - inset, py + inset + length);
      c.moveTo(px + inset, py + CELL - inset - length); c.lineTo(px + inset, py + CELL - inset); c.lineTo(px + inset + length, py + CELL - inset);
      c.moveTo(px + CELL - inset - length, py + CELL - inset); c.lineTo(px + CELL - inset, py + CELL - inset); c.lineTo(px + CELL - inset, py + CELL - inset - length);
      c.stroke();
    }
  }
  c.strokeStyle = '#617f59'; c.lineWidth = 2; c.strokeRect(ox, oy, COLS * CELL, ROWS * CELL);
}

export {round};
