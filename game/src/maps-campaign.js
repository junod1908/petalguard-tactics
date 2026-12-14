// Defines campaign maps, terrain placement, and enemy groups.
import {enemy} from './unit-classes.js';
const t=(pairs)=>Object.fromEntries(pairs.map(([x,y,v])=>[`${x},${y}`,v]));
export const MAPS=[
{name:'The Sunlit Gate',subtitle:'Hold the rose path · defeat every invader',terrain:t([[3,0,'flower'],[3,1,'hedge'],[3,5,'hedge'],[5,3,'thorn'],[7,2,'sun'],[7,4,'flower']]),foes:()=>[enemy('beetle',6,1,'b1'),enemy('beetle',7,5,'b2'),enemy('slug',6,3,'s1'),enemy('wasp',8,2,'w1'),enemy('slug',8,6,'s2')]},
{name:'Pond of Glass',subtitle:'Wasps fly over water · claim the flowerbeds',terrain:t([[3,1,'pond'],[4,1,'pond'],[3,2,'pond'],[4,2,'pond'],[5,4,'hedge'],[5,5,'flower'],[2,5,'sun'],[6,0,'thorn']]),foes:()=>[enemy('beetle',7,1,'b1'),enemy('wasp',6,3,'w1'),enemy('wasp',7,5,'w2'),enemy('slug',5,6,'s1'),enemy('beetle',8,0,'b2')]},
{name:'Queen’s Crown',subtitle:'Break the charge · end the garden siege',terrain:t([[3,1,'hedge'],[3,5,'hedge'],[5,2,'thorn'],[5,4,'thorn'],[6,1,'flower'],[6,5,'sun'],[4,3,'flower']]),foes:()=>[enemy('queen',7,3,'q1'),enemy('wasp',6,0,'w1'),enemy('slug',6,6,'s1'),enemy('beetle',7,5,'b1'),enemy('wasp',8,1,'w2')]}
];
export function createMap(index){let m=MAPS[index];return{...m,index,terrain:{...m.terrain},enemies:m.foes()}}
