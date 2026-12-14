// Plans enemy intent labels and attack damage for the next resolution.
import {distance} from './grid-and-terrain.js';
export function planIntents(s){for(const e of s.enemies.filter(e=>e.alive)){let targets=s.units.filter(u=>u.alive).sort((a,b)=>distance(a,e)-distance(b,e));let target=targets[0];e.target=target?{x:target.x,y:target.y}:null;e.intent=e.type==='queen'?(s.mapTurn%4===0?'SUMMON':s.mapTurn%3===0?'CHARGE':'WATCH'):e.type==='wasp'?'STING':e.type==='slug'?'SLIME':'CHOMP';if(e.type==='queen'&&e.intent==='CHARGE')e.chargeRow=target?.y;}}
export function intentDamage(e){return e.type==='queen'?7:e.damage}
