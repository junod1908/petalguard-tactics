import assert from 'node:assert/strict';
import {MAPS,createMap} from './game/src/maps-campaign.js';
import {CLASSES,STARTING_KNIGHTS} from './game/src/unit-classes.js';
import {createState,refreshOverlays,move,hit,actAt,advanceCampaign,endTurn} from './game/src/input-and-turns.js';
import {COLS,ROWS,terrainAt} from './game/src/grid-and-terrain.js';
import {stageShot} from './game/src/shots-stage.js';
import {planIntents} from './game/src/enemy-intent-ai.js';
import './game/src/render-board.js';
import './game/src/render-units.js';
import './game/src/render-hud.js';
assert.equal(MAPS.length,3);
assert.equal(Object.keys(CLASSES).length,4);
assert.equal(STARTING_KNIGHTS().length,4);
for(let i=0;i<MAPS.length;i++){let m=createMap(i);assert.ok(m.name);assert.ok(m.enemies.length>=3);for(let e of m.enemies){assert.ok(e.x>=0&&e.x<COLS&&e.y>=0&&e.y<ROWS);assert.ok(e.hp>0&&e.maxHp>=e.hp)}}
let state=createState(7);assert.equal(state.units.length,4);assert.equal(state.phase,'player');assert.ok(state.moveTiles.size>0);assert.equal(terrainAt(state.map,3,1),'hedge');refreshOverlays(state);console.log('Petalguard data and initial-state checks passed.');
let mover=state.units.find(u=>u.id==='wren'),destination=[...state.moveTiles][0].split(',').map(Number);assert.equal(move(state,mover,...destination),true);assert.ok(mover.visual);assert.equal(mover.moved,true);
let slugTurn=createState(7);await endTurn(slugTurn);assert.equal(terrainAt(slugTurn.map,6,3),'slime');
let cover=stageShot('cover',7);assert.ok(cover.moveTiles.size>0);assert.ok(cover.preview.legal);let archer=cover.units.find(u=>u.id==='wren');hit(cover,archer,cover.enemies[0]);assert.ok(archer.acted);
let volley=stageShot('volley',7),boss=stageShot('boss',7),victory=stageShot('victory',7);assert.equal(volley.abilityMode,'dew');let grouped=volley.enemies[0],oldHp=grouped.hp;actAt(volley,5,3);assert.ok(volley.enemies.every(e=>e.hp<e.maxHp));assert.ok(grouped.hp<oldHp);assert.ok(grouped.y<2);assert.equal(boss.mapIndex,2);assert.equal(boss.morale,100);assert.equal(boss.enemies[0].intent,'CHARGE');assert.equal(victory.scene,'upgrade');advanceCampaign(victory,'Quickstep');assert.equal(victory.mapIndex,2);assert.ok(victory.units.every(u=>u.bonusMove===1));victory.mapTurn=4;planIntents(victory);assert.equal(victory.enemies[0].intent,'SUMMON');await endTurn(victory);assert.equal(victory.summons,1);console.log('Movement, deterministic combat, abilities, campaign progression, and four screenshot stages passed.');
