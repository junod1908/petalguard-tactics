// Defines board dimensions, terrain, and grid helpers.
export const COLS=9, ROWS=7, CELL=60, ORIGIN={x:70,y:181};
export const TERRAIN={plain:{label:'Garden path',color:'#cbe8a6'},hedge:{label:'Hedge / cover',color:'#78bd77'},flower:{label:'Flowerbed / high ground',color:'#f7d681'},pond:{label:'Pond / impassable',color:'#95d9e5'},thorn:{label:'Thorns / 3 damage',color:'#e99a9c'},sun:{label:'Sun / heal + charge',color:'#ffe98b'},slime:{label:'Slime / slows movement',color:'#c5b3dc'}};
export function cellKey(x,y){return `${x},${y}`}
export function inBounds(x,y){return x>=0&&y>=0&&x<COLS&&y<ROWS}
export function neighbors(x,y){return [[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(([a,b])=>inBounds(a,b))}
export function distance(a,b){return Math.abs(a.x-b.x)+Math.abs(a.y-b.y)}
export function terrainAt(map,x,y){return map.terrain[cellKey(x,y)]||'plain'}
export function lineClear(map,a,b){let dx=b.x-a.x,dy=b.y-a.y,n=Math.max(Math.abs(dx),Math.abs(dy));for(let i=1;i<n;i++){let x=Math.round(a.x+dx*i/n),y=Math.round(a.y+dy*i/n);if(terrainAt(map,x,y)==='hedge')return false}return true}
