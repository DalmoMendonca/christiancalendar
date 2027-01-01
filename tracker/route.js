// Interpretive waypoints, not a survey of an ancient track.
export const stages=[
['Damascus',33.51,36.30,[33.45,36.29],[33.36,36.25]],
['Al-Kiswah',33.298,36.25,[33.22,36.193],[33.16,36.16]],
['Ghabaghib',33.075,36.224,[33.061,36.183],[33.047,36.131]],
['Jasim',32.993,36.061,[32.957,36.054],[32.923,36.042]],
['Nawa',32.89,36.04,[32.81,35.918],[32.753,35.879]],
['The Yarmouk hills',32.709,35.785,[32.674,35.709],[32.635,35.66]],
['The Jordan Valley',32.61,35.608,[32.562,35.616],[32.5,35.609],[32.425,35.607]],
['The valley road',32.355,35.615,[32.27,35.63],[32.189,35.603]],
['The Jabbok',32.124,35.604,[32.047,35.606],[31.986,35.603]],
['The plains of Moab',31.92,35.591,[31.879,35.578],[31.8742,35.5408],[31.87,35.49]],
['Jericho',31.87,35.444,[31.845,35.419],[31.838,35.381],[31.815,35.355],[31.82,35.335],[31.802,35.306],[31.781,35.289],[31.772,35.26],[31.781,35.244]],
['Jerusalem',31.778,35.232,[31.763,35.225],[31.75,35.22],[31.732,35.216],[31.715,35.204]],
['Bethlehem',31.7043,35.2075]]
const rad=Math.PI/180
export function dist([a,b],[c,d]){return 12742000*Math.asin(Math.sqrt(Math.sin((c-a)*rad/2)**2+Math.cos(a*rad)*Math.cos(c*rad)*Math.sin((b-d)*rad/2)**2))}
export const route=[],days=[]
let total=0
for(let [name,a,b,...via] of stages){
for(let p of [[a,b],...via]){
if(route.length)total+=dist(route.at(-1).p,p)
route.push({p,m:total})
if(p[0]===a&&p[1]===b)days.push(total)
}}
export {total}
export function position(m){
let i=route.findIndex(v=>v.m>=m);if(i<1)return route[i===0?0:route.length-1].p
let a=route[i-1],b=route[i];return a.p.map((x,j)=>x+(b.p[j]-x)*(m-a.m)/(b.m-a.m))}
export function season(t){
let y=t.getFullYear()-(t.getMonth()===0&&t.getDate()<=6?1:0)
let dates=days.map((_,i)=>+new Date(y,11,25+i))
let n=dates.filter(x=>x<=+t).length-1
return {y,n,dates}}
