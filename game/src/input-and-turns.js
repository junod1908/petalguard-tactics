// Owns game state, turns, movement, combat, and abilities.
import {STARTING_KNIGHTS, enemy as createEnemy} from './unit-classes.js';
import {createMap} from './maps-campaign.js';
import {neighbors, cellKey, distance, terrainAt, inBounds, lineClear} from './grid-and-terrain.js';
import {preview} from './combat-preview.js';
import {addMorale, surge} from './banner-morale.js';
import {planIntents} from './enemy-intent-ai.js';
import {feedback} from './juice-feedback.js';
import {sound} from './sound-synth.js';

// Creates the opening campaign state and initializes enemy intent.
export function createState(seed = 7) {
  let map = createMap(0), s = {seed, rng: (seed >>> 0) || 7, mapIndex: 0, mapTurn: 1, summons: 0, units: STARTING_KNIGHTS(), map, enemies: map.enemies, phase: 'player', turn: 1, morale: 0, selected: 'wren', active: 'wren', moveTiles: new Set(), rangeTiles: new Set(), preview: null, cursor: {x: 4, y: 3}, banner: 'The garden is under attack! Defeat every beetle.', scene: 'play', stats: {kos: 0, flanks: 0, turns: 0}, upgrades: [], abilityMode: null, juice: {items: [], trauma: 0, stop: 0}, logs: []};
  planIntents(s); refreshOverlays(s); return s;
}

// Finds a unit by its stable identifier.
export function unitById(s, id) { return [...s.units, ...s.enemies].find(unit => unit.id === id); }

// Rebuilds movement and attack range sets for the selected unit.
export function refreshOverlays(s) {
  let unit = unitById(s, s.selected); s.moveTiles = new Set(); s.rangeTiles = new Set();
  if (!unit?.alive || !unit.role) return;
  let costs = reachableCosts(s, unit, unit.move);
  for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) {
    let d = distance(unit, {x, y});
    if (!s.abilityMode && s.phase === 'player' && !unit.moved && costs.has(cellKey(x, y)) && d > 0) s.moveTiles.add(cellKey(x, y));
    let min = unit.id === 'wren' ? 2 : unit.range[0], max = unit.range[1] + (terrainAt(s.map, unit.x, unit.y) === 'flower' ? 1 : 0);
    let target = s.enemies.find(enemy => enemy.alive && enemy.x === x && enemy.y === y);
    if (!unit.acted && target && d >= min && d <= max && lineClear(s.map, unit, target)) s.rangeTiles.add(cellKey(x, y));
  }
}

// Checks whether a living unit occupies a tile.
function occupied(s, x, y) { return [...s.units, ...s.enemies].some(unit => unit.alive && unit.x === x && unit.y === y); }

function reachableCosts(s, unit, maxCost) {
  let costs = new Map([[cellKey(unit.x, unit.y), 0]]), queue = [{x: unit.x, y: unit.y}];
  while (queue.length) {
    queue.sort((a, b) => costs.get(cellKey(a.x, a.y)) - costs.get(cellKey(b.x, b.y)));
    let point = queue.shift(), cost = costs.get(cellKey(point.x, point.y));
    for (let [x, y] of neighbors(point.x, point.y)) {
      if (terrainAt(s.map, x, y) === 'pond' || occupied(s, x, y)) continue;
      let next = cost + 1 + (terrainAt(s.map, x, y) === 'slime' ? 1 : 0), key = cellKey(x, y);
      if (next <= maxCost && next < (costs.get(key) ?? Infinity)) { costs.set(key, next); queue.push({x, y}); }
    }
  }
  return costs;
}

function enemyPath(s, enemy, target) {
  let costs = new Map([[cellKey(enemy.x, enemy.y), 0]]), previous = new Map(), queue = [{x: enemy.x, y: enemy.y}];
  while (queue.length) {
    queue.sort((a, b) => costs.get(cellKey(a.x, a.y)) - costs.get(cellKey(b.x, b.y)));
    let point = queue.shift(), cost = costs.get(cellKey(point.x, point.y));
    for (let [x, y] of neighbors(point.x, point.y)) {
      if ((enemy.type !== 'wasp' && terrainAt(s.map, x, y) === 'pond') || occupied(s, x, y)) continue;
      let next = cost + 1 + (terrainAt(s.map, x, y) === 'slime' ? 1 : 0), key = cellKey(x, y);
      if (next < (costs.get(key) ?? Infinity)) { costs.set(key, next); previous.set(key, cellKey(point.x, point.y)); queue.push({x, y}); }
    }
  }
  let goal = [...costs.keys()].filter(key => { let [x, y] = key.split(',').map(Number); return distance({x, y}, target) <= enemy.range; }).sort((a, b) => costs.get(a) - costs.get(b))[0];
  if (!goal) return [];
  let path = [];
  while (goal !== cellKey(enemy.x, enemy.y)) { let [x, y] = goal.split(',').map(Number); path.unshift({x, y}); goal = previous.get(goal); }
  return path;
}

// Advances the deterministic random number generator.
function random(s) { s.rng = (Math.imul(s.rng, 1664525) + 1013904223) >>> 0; return s.rng / 4294967296; }

// Moves a unit to a reachable tile and applies terrain effects.
function move(s, unit, x, y) {
  if (!s.moveTiles.has(cellKey(x, y))) return false;
  let path = findPath(s, unit, {x, y}); if (!path) return false;
  unit.visual = {from: {x: unit.x, y: unit.y}, to: {x, y}, t: 0, d: .24}; unit.x = x; unit.y = y; unit.moved = true;
  if (terrainAt(s.map, x, y) === 'thorn') { damage(s, unit, 3, 'hit'); completeCheck(s); }
  if (terrainAt(s.map, x, y) === 'sun') { unit.hp = Math.min(unit.maxHp, unit.hp + 3); unit.cool = Math.max(0, unit.cool - 1); feedback(s.juice, x, y, 'heal', '+3'); sound('heal'); }
  sound('move'); s.cursor = {x, y}; refreshOverlays(s); return true;
}

// Finds a valid route and accounts for slime movement cost.
function findPath(s, unit, to) {
  let queue = [[unit.x, unit.y]], seen = new Map([[cellKey(unit.x, unit.y), null]]);
  while (queue.length) {
    let [x, y] = queue.shift(); if (x === to.x && y === to.y) break;
    for (let [a, b] of neighbors(x, y)) {
      let key = cellKey(a, b);
      if (seen.has(key) || terrainAt(s.map, a, b) === 'pond' || (occupied(s, a, b) && !(a === to.x && b === to.y))) continue;
      seen.set(key, [x, y]); queue.push([a, b]);
    }
  }
  let key = cellKey(to.x, to.y); if (!seen.has(key)) return null;
  let path = [];
  while (key) { let [x, y] = key.split(',').map(Number); path.unshift({x, y}); let previous = seen.get(key); key = previous ? cellKey(...previous) : null; }
  let cost = path.slice(1).length + path.slice(1).filter(point => terrainAt(s.map, point.x, point.y) === 'slime').length;
  return cost <= unit.move ? path : null;
}

// Applies damage, Bram's defensive aura, morale, and knockout feedback.
function damage(s, target, amount, kind = 'hit') {
  let aura = target.role && s.units.some(unit => unit.alive && unit.id === 'bram' && unit !== target && distance(unit, target) === 1) ? 2 : 0;
  let dealt = Math.min(target.hp, Math.max(1, amount - aura)); target.hp = Math.max(0, target.hp - dealt); feedback(s.juice, target.x, target.y, kind, `-${dealt}`); sound(target.hp <= 0 ? 'ko' : 'hit');
  if (target.hp <= 0) { target.alive = false; s.stats.kos++; addMorale(s, 20); feedback(s.juice, target.x, target.y, 'ko', 'PETALS!'); }
  return dealt;
}

// Resolves a normal attack using its current combat preview.
function hit(s, attacker, target, forced = false) {
  let p = preview(s, attacker, target); if (!forced && !p.legal) return;
  if (!attacker.alive || !target.alive || attacker.acted) return;
  let critical = random(s) * 100 < p.chance; attacker.acted = true;
  if (!critical) { s.banner = `Missed — ${p.reason}!`; feedback(s.juice, target.x, target.y, 'miss', 'MISS'); sound('miss'); }
  else {
    let dealt = damage(s, target, p.low + Math.floor(random(s) * (p.high - p.low + 1)), 'hit');
    if (p.flank) { s.stats.flanks++; addMorale(s, 25); }
    if (target.alive && attacker.id === 'bram' && distance(attacker, target) === 1) { let nx = target.x + Math.sign(target.x - attacker.x); if (inBounds(nx, target.y) && terrainAt(s.map, nx, target.y) !== 'pond' && !occupied(s, nx, target.y)) { target.x = nx; if (terrainAt(s.map, target.x, target.y) === 'thorn') damage(s, target, 3); } }
    if (target.alive && attacker.id === 'wren') for (let enemy of s.enemies.filter(enemy => enemy.alive && enemy !== target && enemy.y === target.y && Math.sign(enemy.x - attacker.x) === Math.sign(target.x - attacker.x))) damage(s, enemy, Math.max(1, p.low - 2));
    s.banner = `${attacker.name} strikes for ${dealt} damage.`;
    let counterMin = Array.isArray(target.range) ? target.range[0] : 1, counterMax = Array.isArray(target.range) ? target.range[1] : target.range;
    if (attacker.alive && target.alive && distance(target, attacker) >= counterMin && distance(target, attacker) <= counterMax && lineClear(s.map, target, attacker)) {
      let counter = damage(s, attacker, p.counter);
      s.banner = `Counter! ${target.name} strikes back for ${counter} damage.`;
    }
  }
  completeCheck(s); refreshOverlays(s); return critical;
}

// Resolves the selected knight's special ability at a target tile.
function ability(s, unit, x, y) {
  if (unit.cool > 0 || !unit.alive || unit.acted) return false;
  let point = {x, y}, targets = s.enemies.filter(enemy => enemy.alive && (unit.id === 'dew' ? Math.max(Math.abs(enemy.x - x), Math.abs(enemy.y - y)) <= 1 : distance(enemy, point) <= 1));
  if (unit.id === 'bram' && !s.enemies.some(enemy => enemy.alive && distance(unit, enemy) === 1)) return false;
  if (unit.id === 'wren' && !s.enemies.some(enemy => enemy.alive && enemy.y === y && Math.abs(enemy.x - unit.x) <= 4)) return false;
  if (unit.id === 'poppy' && (distance(unit, point) > 2 || occupied(s, x, y))) return false;
  if (unit.id === 'dew' && (distance(unit, point) > 3 || !targets.length)) return false;
  unit.cool = 2; unit.acted = true;
  if (unit.id === 'bram') { let enemy = s.enemies.filter(enemy => enemy.alive && distance(unit, enemy) === 1).sort((a, b) => distance(a, point) - distance(b, point))[0]; damage(s, enemy, 7); let nx = enemy.x + Math.sign(enemy.x - unit.x); if (inBounds(nx, enemy.y) && terrainAt(s.map, nx, enemy.y) !== 'pond' && !occupied(s, nx, enemy.y)) { enemy.x = nx; if (terrainAt(s.map, enemy.x, enemy.y) === 'thorn') damage(s, enemy, 3); } }
  if (unit.id === 'wren') for (let enemy of s.enemies.filter(enemy => enemy.alive && enemy.y === y && Math.abs(enemy.x - unit.x) <= 4)) damage(s, enemy, 5);
  if (unit.id === 'poppy') { s.map.terrain[cellKey(x, y)] = 'hedge'; s.banner = 'Poppy grows a sight-blocking hedge.'; }
  if (unit.id === 'dew') {
    for (let enemy of targets) { damage(s, enemy, 5); if (!enemy.alive) continue; let dx = Math.sign(enemy.x - x), dy = Math.sign(enemy.y - y), nx = enemy.x + dx, ny = enemy.y + dy; if ((dx || dy) && inBounds(nx, ny) && terrainAt(s.map, nx, ny) !== 'pond' && !occupied(s, nx, ny)) { enemy.x = nx; enemy.y = ny; if (terrainAt(s.map, nx, ny) === 'thorn') damage(s, enemy, 3); } }
    s.banner = `Rainburst splashes and scatters ${targets.length} foes!`;
  }
  sound('hit'); completeCheck(s); refreshOverlays(s); return true;
}

// Moves the campaign to victory, upgrade, or defeat scenes when finished.
function completeCheck(s) {
  if (s.enemies.every(enemy => !enemy.alive)) {
    if (s.mapIndex === 2) { s.scene = 'victory'; s.banner = 'Garden saved!'; return; }
    if (s.mapIndex === 0 || s.mapIndex === 1) { s.scene = 'upgrade'; s.banner = 'Map cleared · choose a garden blessing'; return; }
  }
  if (s.units.every(unit => !unit.alive)) { s.scene = 'defeat'; s.banner = 'The garden has fallen.'; }
}

// Applies an upgrade and initializes the next campaign map.
export function advanceCampaign(s, upgrade) {
  s.upgrades.push(upgrade);
  if (upgrade === 'Petal armor') s.units.forEach(unit => { unit.maxHp += 3; if (unit.alive) unit.hp += 3; });
  if (upgrade === 'Quickstep') s.units.forEach(unit => { unit.bonusMove = (unit.bonusMove || 0) + 1; });
  if (upgrade === 'Bright steel') s.units.forEach(unit => { unit.damage = [unit.damage[0] + 1, unit.damage[1] + 1]; });
  s.mapIndex++; s.mapTurn = 1; s.summons = 0; s.map = createMap(s.mapIndex); s.enemies = s.map.enemies;
  s.units.forEach((unit, index) => {
    unit.x = [1, 1, 1, 2][index]; unit.y = [3, 1, 5, 3][index]; unit.acted = false; unit.moved = false;
    unit.move = ({bram: 3, wren: 4, poppy: 3, dew: 3})[unit.id] + (unit.bonusMove || 0); if (unit.alive) unit.hp = Math.min(unit.maxHp, unit.hp + 5);
  });
  s.phase = 'player'; s.turn++; s.scene = 'play'; planIntents(s); refreshOverlays(s);
}

// Runs enemy actions, resets player actions, and starts the next turn.
export async function endTurn(s){
 if(s.phase!=='player'||s.scene!=='play')return;
 s.phase='enemy';s.banner='Enemy intent resolves…';
 let foes=s.enemies.filter(e=>e.alive);
 for(let i=0;i<foes.length;i++){
  let e=foes[i];if(!e.alive)continue;e.acted=true;s.active=e.id;
  let target=s.units.filter(u=>u.alive).sort((a,b)=>distance(a,e)-distance(b,e))[0];if(!target)break;
  if(e.type==='queen'&&e.intent==='CHARGE'){let row=e.chargeRow??target.y;s.banner='Queen charges the marked row!';for(let u of s.units.filter(u=>u.alive&&u.y===row))damage(s,u,7);if(i<foes.length-1&&s.scene==='play')await new Promise(resolve=>setTimeout(resolve,220));continue}
  if(e.type==='queen'&&e.intent==='SUMMON'){let open=neighbors(e.x,e.y).find(([x,y])=>!occupied(s,x,y)&&terrainAt(s.map,x,y)!=='pond');if(open&&s.summons<2){s.summons++;s.enemies.push(createEnemy('beetle',open[0],open[1],`summon${s.summons}`));s.banner='The Queen calls a guard beetle!'}if(i<foes.length-1&&s.scene==='play')await new Promise(resolve=>setTimeout(resolve,220));continue}
  let oldX=e.x,oldY=e.y;
  if(distance(e,target)<=e.range){let dmg=e.damage;if(e.type==='beetle'&&target.x<e.x&&s.units.some(u=>u!==target&&u.alive&&u.x===e.x+1&&u.y===e.y))dmg-=2;damage(s,target,dmg)}
  else {
   let path=enemyPath(s,e,target),spent=0,destination={x:e.x,y:e.y};
   for(let point of path){let cost=1+(terrainAt(s.map,point.x,point.y)==='slime'?1:0);if(spent+cost>e.move)break;spent+=cost;destination=point;}
   if(destination.x!==oldX||destination.y!==oldY){e.x=destination.x;e.y=destination.y;e.visual={from:{x:oldX,y:oldY},to:{x:e.x,y:e.y},t:0,d:.24};}
   if(distance(e,target)<=e.range){let dmg=e.damage;if(e.type==='beetle'&&target.x<e.x&&s.units.some(u=>u!==target&&u.alive&&u.x===e.x+1&&u.y===e.y))dmg-=2;damage(s,target,dmg)}
  }
  if(e.type==='slug'&&(e.x!==oldX||e.y!==oldY))s.map.terrain[cellKey(oldX,oldY)]='slime';
  if(i<foes.length-1&&s.scene==='play')await new Promise(resolve=>setTimeout(resolve,220));
 }
 completeCheck(s); if(s.scene!=='play')return;s.active=s.selected;
 s.units.forEach(u=>{u.acted=false;u.moved=false;u.move=({bram:3,wren:4,poppy:3,dew:3})[u.id]+(u.bonusMove||0);u.cool=Math.max(0,u.cool-1)});
 s.phase='player';s.turn++;s.mapTurn++;s.stats.turns++;
 s.units.forEach(u=>{if(u.alive&&terrainAt(s.map,u.x,u.y)==='sun'){u.hp=Math.min(u.maxHp,u.hp+3);u.cool=Math.max(0,u.cool-1)}});
 planIntents(s);s.banner='Your turn · choose your order';
}

// Selects a knight or resolves an action at the chosen board tile.
export function actAt(s, x, y) {
  s.cursor = {x, y};
  if (s.scene === 'upgrade') {
    advanceCampaign(s, ['Petal armor', 'Quickstep', 'Bright steel'][Math.max(0, Math.min(2, Math.floor((x - 2) / 2)))]);
    return;
  }
  if (s.scene !== 'play' || s.phase !== 'player') return;
  let selected = unitById(s, s.selected), friendly = s.units.find(unit => unit.alive && unit.x === x && unit.y === y);
  if (friendly && friendly.id !== s.selected) {
    s.selected = friendly.id; s.active = friendly.id; refreshOverlays(s); return;
  }
  let target = s.enemies.find(enemy => enemy.alive && enemy.x === x && enemy.y === y);
  if (s.abilityMode && selected && !selected.acted) { ability(s, selected, x, y); s.abilityMode = null; return; }
  if (target && selected?.role && !selected.acted) { hit(s, selected, target); return; }
  if (selected?.role && !selected.moved) { move(s, selected, x, y); return; }
  if (friendly) { s.selected = friendly.id; s.active = friendly.id; refreshOverlays(s); }
}

// Activates the selected knight's ability targeting mode.
export function selectAbility(s, key) {
  let unit = unitById(s, s.selected);
  if (s.phase !== 'player' || !unit?.role || unit.cool > 0 || unit.acted) return;
  s.abilityMode = unit.id; s.banner = `${unit.ability}: choose a target tile`;
}

// Uses banner morale to refresh movement and ability charges.
export function useSurge(s) {
  if (s.phase === 'player' && surge(s)) {
    s.banner = 'BANNER SURGE! Fresh moves and abilities!'; s.units.forEach(unit => { unit.cool = 0; }); sound('surge');
  }
}
export {hit,move,ability,occupied};
