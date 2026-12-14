// Manages combat feedback particles, screen trauma, and hit stop.
export function juice(){return{items:[],trauma:0,stop:0}}
export function feedback(j,x,y,kind,text){j.items.push({x,y,kind,text,t:0,d:kind==='ko'?.8:.58});if(kind==='hit')j.trauma=Math.min(1,j.trauma+.28);if(kind==='ko'){j.stop=.075;j.trauma=Math.min(1,j.trauma+.52)}}
export function tickJuice(j,dt){let frozen=Math.min(dt,j.stop),activeDt=dt-frozen;j.stop=Math.max(0,j.stop-dt);j.trauma=Math.max(0,j.trauma-dt*2.5);j.items=j.items.filter(p=>(p.t+=activeDt)<p.d)}
