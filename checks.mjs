import assert from 'node:assert/strict'
import {days,position,dist,season,stages,total} from './tracker/route.js'
assert.ok(total>260000 && total<280000)
for(let y=2025;y<=2031;y++){
 for(let i=0;i<13;i++){
 const midnight=new Date(y,11,25+i)
 assert.equal(season(midnight).n,i)
 assert.equal(season(new Date(+midnight-1)).n,i-1)
 assert.ok(dist(position(days[i]),stages[i].slice(1,3))<.01)
 if(i>0)assert.ok(days[i]>days[i-1])
 }
 assert.equal(season(new Date(y+1,0,7)).n,-1)
}
console.log('Passed Christmas, midnight and Epiphany checks in '+Intl.DateTimeFormat().resolvedOptions().timeZone)