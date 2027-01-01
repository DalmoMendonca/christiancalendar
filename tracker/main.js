import * as T from 'three'
import {season,position,days,stages,total} from './route.js'
import {world,grid} from './land.js'
import {caravan} from './rig.js'
import {atlas} from './atlas.js'
const $=s=>document.querySelector(s),nav=$('nav'),hint=$('#hint'),low=matchMedia('(pointer:coarse)').matches||innerWidth<800,reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
let preview=null,paused=false,mode=0,shot=reduced?1:0,angle=0,zoom=1,t=0,m=0,last=0,dirty=true,renderer,scene,camera,land,move,region,judah,views=[],quality=Math.min(devicePixelRatio,low?1.22:1.65),w=0,h=0
let fmt=new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric'})
let controls=['Auto','Trail','Portrait','Ridge']
function reset(){document.querySelectorAll('.pin').forEach(el=>el.style.display='none');angle=0;zoom=1;dirty=true}
function cameraName(){$('#cam').textContent=mode?(mode===1?'Bethlehem':'Full route'):'Camera · '+controls[shot]}
function pause(v){if(paused&&!v&&preview!==null)previewStart+=performance.now()-animTime;paused=v;$('#pause').textContent=v?'▷':'Ⅱ';$('#pause').ariaLabel=v?'Resume motion':'Pause motion';dirty=true}
function seek(n){priorPreview=undefined;preview=n;pause(false);reset();if(mode===2&&n!==null&&n<11)mode=1;buttons()}
function buttons(){cameraName();$('#back').hidden=preview===null;$('#map').textContent=mode?'Caravan':'Route map'}
for(let i=0;i<=12;i++){let b=document.createElement('button');b.textContent=i===12?'✦':i+1;b.ariaLabel=i===12?'Epiphany':'Day '+(i+1);b.onclick=()=>seek(i);nav.append(b)}
$('#back').onclick=()=>seek(null)
$('#cam').onclick=()=>{if(mode)mode=mode===1?2:1;else shot=(shot+1)%4;reset();buttons()}
$('#map').onclick=()=>{mode=mode?0:1;reset();buttons()}
$('#pause').onclick=()=>pause(!paused)
$('#about').onclick=()=>$('dialog').showModal()
let frozen,prevKey,previewStart=0,priorPreview,stamp=0
function update(now){
let date=new Date(paused?performance.timeOrigin+now:Date.now()),{n,y,dates}=season(date)
if(preview!==priorPreview){previewStart=now;priorPreview=preview}
if(preview!==null)n=preview
let i=Math.min(11,Math.max(0,n)),seconds=(dates[i+1]-dates[i])/1000,length=days[i+1]-days[i],speed=length/seconds
let f=n<0?0:n===12?1:preview!==null?Math.min(1,.5+(now-previewStart)/1000/seconds):(+date-dates[i])/1000/seconds
m=days[i]+length*f
let key=[n,y,mode,preview].join('/')
if(key!==prevKey){
prevKey=key
$('#date').textContent=(preview!==null?'Preview · ':'')+fmt.format(n<0?date:dates[n])+(n>=0&&n<12?'  /  Day '+(n+1)+' of 12':'')
$('#title').textContent=mode===2?'Judean hills':mode===1?'Road to Bethlehem':n<0?'Before the journey':n===12?'Epiphany':stages[i][0]
$('#leg').textContent=mode===2?'Jerusalem to Bethlehem':n<0?Math.ceil((dates[0]-date)/86400000)+' days until Christmas':n===12?'The Magi have arrived':(mode?stages[i][0]+' → ':'Toward ')+stages[i+1][0]
$('#mode').textContent=n===12?'Journey complete':n<0?'Departing December 25':preview!==null?'Stage preview':'Distance to Bethlehem'
$('#velocity').textContent=n<0||n===12?'Damascus → Bethlehem':(speed*60).toFixed(2)+' m/min   ·   '+speed.toFixed(3)+' m/s   ·   Calendar pace'
$('#details').textContent=(total/1000).toFixed(1)+' km in 12 days · '+(total/12000).toFixed(1)+' km/day on average. '+stages[i][0]+' to '+stages[i+1][0]+' covers '+(length/1000).toFixed(1)+' km, about '+(length/1000/(i===10?2.8:4)).toFixed(1)+' hours of walking.'
Array.from(nav.children).forEach((b,j)=>{b.className=j<=n?'past':'';b.setAttribute('aria-pressed',j===n)})}
if(now-stamp>100||dirty){stamp=now
let [a,b]=position(m),sample=i===11&&judah?judah:region
$('#positions').textContent=a.toFixed(5)+'° N   '+b.toFixed(5)+'° E'+(sample?'   ·   '+Math.round(sample(a,b))+' m elevation':'')
$('#distance').innerHTML=n===12?(total/1000).toFixed(1)+' <span>km traveled</span>':((total-m)/1000).toFixed(4)+' <span>km'+(preview!==null?' left':'')+'</span>'
nav.style.setProperty('--progress',(i+f)*100/13+'%')}
return n>=0&&n<12?1:0}
buttons();update(performance.now())
function setup(){
renderer=new T.WebGLRenderer({antialias:!low,powerPreference:'high-performance'})
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
let canvas=renderer.domElement;$('main').prepend(canvas)
scene=new T.Scene();camera=new T.PerspectiveCamera(42,1,.045,5000)
move=caravan(scene);land=world(scene,renderer,low)
let pointers=new Map(),gap=()=>{let [a,b]=[...pointers.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)}
canvas.onpointerup=canvas.onpointercancel=e=>pointers.delete(e.pointerId)
function scale(x){zoom=T.MathUtils.clamp(zoom*x,mode?.18:.6,mode?1.5:2);dirty=true}
canvas.onpointermove=e=>{let old=pointers.get(e.pointerId);if(!old)return
let g=pointers.size===2?gap():0;pointers.set(e.pointerId,e)
if(g)scale(g/Math.max(1,gap()));else angle+=(old.clientX-e.clientX)*.007;dirty=true}
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(e.deltaY*.001))};onresize=()=>{w=0;dirty=true}
canvas.onwebglcontextrestored=()=>{dirty=true}
}
function load(){
grid('levant',1024,1640,34.94,33.7,36.56,31.48).then(s=>{region=s;dirty=true}).catch(()=>{hint.textContent='Regional elevation unavailable'})
grid('judah',512,640,35.12,31.83,35.32,31.61).then(s=>{judah=s;dirty=true}).catch(()=>{hint.textContent='Local elevation unavailable'})
}
let frames=0,dtSum=0,animTime=0
function frame(now){
requestAnimationFrame(frame)
if(document.hidden||paused&&!dirty||!dirty&&now-last<(low?31:15))return
let dt=Math.min(.12,(now-last)*.001);last=now
if(!paused){t+=dt;animTime=now}
let walking=update(animTime)
if(!renderer)return
if(!w||w!==$('main').clientWidth||h!==$('main').clientHeight){
w=$('main').clientWidth;h=$('main').clientHeight;renderer.setPixelRatio(quality);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<h?52:42;camera.updateProjectionMatrix()}
if(mode){
let sample=mode===2?judah:region
if(!sample){hint.hidden=false;return}
views[mode]??=atlas(sample,mode===2)
views[mode](renderer,w,h,m,t,angle,zoom)
}else{
land(m,m>=days[11]?judah||region:region);move(m,t,walking)
let u=shot===0&&walking?(1-Math.cos(t*.094))*.5:0
let a=walking===0&&shot===0?angle-.1+.08*Math.sin(t*.09):angle+(w<h&&shot===0?-.36:0)+(shot===0?Math.sin(t*.093)*.74:shot===2?.58:shot===3?-1.04:0)
let portrait=w<h,rad=(shot===2?4.1:shot===3?19:shot===1?12:11.6-4.9*u)*(portrait?(shot===2?1.7:Math.max(1.18,1.24*h/w)):1)*zoom
let target=shot===2?4.73:shot===0?u*3.9:0
let height=shot===3?8:shot===2?2.1:shot===0?2.32+u*1.15:2.32
camera.position.set(target+Math.sin(a)*rad,height+Math.max(0,rad-14)*.052+Math.max(0,zoom-1)*2,Math.cos(a)*rad)
camera.lookAt(target,shot===2?1.99:1.54+(portrait?-.94:.19),0)
renderer.render(scene,camera)}
hint.hidden=true;dirty=false
if(++frames>50){if(dtSum/frames>.044&&quality>.81){quality=Math.max(.8,quality*.8);w=0}frames=0;dtSum=0}dtSum+=dt}
try{setup();load()}catch(err){renderer=null;hint.textContent='3D unavailable · Calendar active';$('#map').hidden=$('#cam').hidden=true;console.error(err)}
requestAnimationFrame(frame)