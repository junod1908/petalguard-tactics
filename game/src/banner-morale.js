// Tracks banner morale and applies the team-wide surge ability.
export function addMorale(s,n){s.morale=Math.min(100,s.morale+n)}
export function surge(s){if(s.morale<100)return false;s.morale=0;s.units.filter(u=>u.alive).forEach(u=>{u.move+=2;u.moved=false;u.cool=0});return true}
