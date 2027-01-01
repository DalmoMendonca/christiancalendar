import * as T from 'three'
import {days,total,season,stages} from './route.js'
import {grid,world} from './land.js'
import {caravan} from './rig.js'
import {treasure,nativity} from './props.js'
import {terrain} from './atlas.js'
const $=q=>document.querySelector(q),main=$('main'),nav=$('nav'),gift=$('#gift'),today=$('#today')
const low=matchMedia('(pointer:coarse)').matches||innerWidth<760,still=matchMedia('(prefers-reduced-motion:reduce)').matches
const titles='First Second Third Fourth Fifth Sixth Seventh Eighth Ninth Tenth Eleventh Twelfth'.split(' ')
const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp
let live=0,broad,flight=0,desired=0,orbit=0,pitch=0,preview=null,start=0,lastDay=-2,key='',day,m=0,angle=0,tilt=0,zoom=1,selected=-1,opened=0,turn=0,region,judah,water,paint,overview=false,lastTouch=-1e8,night=0
let renderer,camera,scene,move,land,birth,caravanRoot,display,stillCam,relics,roots=[],pointer=new Map(),startPt,dragged=false
let t=0,w,h,last=0,quality=Math.min(devicePixelRatio,low?1.45:1.7),previous=0,frames=0,slow=0
function choose(i){selected=i;main.classList.toggle('offering',i>=0);opened=t;turn=0;gift.textContent=['Gold','Frankincense','Myrrh'][i]||''}
function reset(){angle=tilt=0;zoom=1;choose(-1);lastTouch=t}
function overviewMode(v){overview=v;desired=v?1:0;orbit=pitch=0;reset();if(v)zoom=1.75}
today.onclick=()=>jump(lastDay)
function jump(i){preview=i===lastDay||preview===i?null:i;start=Date.now();overviewMode(false);clock();history.replaceState(null,"",location.pathname+location.search+(preview===null?"":preview===12?"#epiphany":"#day-"+(preview+1)))}
for(let i=0;i<13;i++){let el=document.createElement('button');el.textContent=i===12?'✧':i+1;el.ariaLabel=i===12?'Epiphany':'Day '+(i+1);el.onclick=()=>jump(i);nav.append(el)}
function clock(){
 let date=new Date(),{n,dates}=season(date);lastDay=n
 if(preview===n)preview=null
 day=preview??n
 let i=clamp(n,0,11)
 live=lerp(days[i],days[i+1],clamp((date-dates[i])/(dates[i+1]-dates[i]),0,1))
 m=preview===null?live:day===12?total:(days[day]+days[day+1])/2
 today.hidden=preview===null&&!overview&&zoom>.74&&zoom<1.5&&Math.abs(angle)<.65&&selected<0
  let hours=date.getHours()+date.getMinutes()/60
 night=day===12?1:1-T.MathUtils.smoothstep(Math.min(hours-5.8,18.1-hours),0,1.2)
 let next=day+' '+n
 if(next!==key){
 key=next;choose(-1)
 $('#stage').textContent=preview!==null&&day<12?stages[day][0]+'  –  '+stages[day+1][0]:''
 $('h1').textContent=day<0?'The Journey of the Magi':day===12?'Epiphany':'The '+titles[day]+' Day of Christmas'
 Array.from(nav.children).forEach((b,j)=>{if(j===n)b.setAttribute('aria-current','date');else b.removeAttribute('aria-current');b.className=j===n?'current':'';b.setAttribute('aria-pressed',j===day)})
 }}
function setup(){
 renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 let canvas=renderer.domElement;main.prepend(canvas);canvas.setAttribute('aria-label','Tap a Magus to see his gift. Drag to orbit. Zoom out for the route.')
 scene=new T.Scene();camera=new T.PerspectiveCamera(42,1,.04,5200)
 caravanRoot=new T.Group();scene.add(caravanRoot)
 move=caravan(caravanRoot,roots);land=world(scene,renderer,low)
 grid('east',1500,940,29,36,42,29).then(s=>broad=s)
 display=new T.Scene();stillCam=new T.OrthographicCamera(-1,1,1,-1,.01,5000);stillCam.position.z=2100
 let keyLight=new T.DirectionalLight(0xffe8ba,4.1);keyLight.position.set(3,4,3)
 let edge=new T.DirectionalLight(0xffba54,4);edge.position.set(-2,1,-1)
 display.add(keyLight,edge,new T.HemisphereLight(0xffebc4,0xdd8366,1.34))
 relics=[0,1,2].map(i=>treasure(display,i))
 grid('levant',1024,1640,34.94,33.7,36.56,31.48).then(s=>region=s)
 grid('judah',512,640,35.12,31.83,35.32,31.61).then(s=>judah=s)
 fetch('/tracker/water.json').then(r=>r.json()).then(v=>water=v)
}
function hit(e){
 if(!camera||!w||overview||preview!==null||lastDay<0||flight>.03||day===12&&!birth)return -1
 let x=e.clientX,y=e.clientY,ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(x/w*2-1,1-y/h*2),camera)
 let list=day===12?birth.offerings:roots
 let hits=ray.intersectObjects(list,true)
 if(hits.length){let o=hits[0].object;while(o&&!list.includes(o))o=o.parent;return list.indexOf(o)}
 let best=day===12?32:Math.max(30,Math.min(70,w*.074)),index=-1
 list.forEach((o,i)=>{let p=o.localToWorld(new T.Vector3(0,day===12?0:2.2,0)).project(camera),d=Math.hypot((p.x+1)*w/2-x,(1-p.y)*h/2-y)
 if(p.z<1&&d<best){best=d;index=i}})
 return index
}
function scale(f){
 lastTouch=t
 if(overview){
 desired=clamp(desired+Math.log(f)*.83,0,1)
 if(desired<.015){overviewMode(false);zoom=1.5}
 return}
 if(selected>=0&&f>1){choose(-1);return}
 zoom=clamp(zoom*f,.38,2.1);if(zoom>1.9){overviewMode(true);desired=.32}
}
let gap=()=>{let [a,b]=pointer.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
main.onpointerdown=e=>{if(e.target.closest('button'))return
 main.setPointerCapture(e.pointerId);pointer.set(e.pointerId,e);dragged=pointer.size>1;startPt=e;lastTouch=t}
main.onpointermove=e=>{
 let old=pointer.get(e.pointerId);if(!old){if(e.pointerType==='mouse'&&renderer)renderer.domElement.style.cursor=hit(e)>=0||selected>=0?'pointer':'grab';return}
 let g=pointer.size===2?gap():0;pointer.set(e.pointerId,e)
 if(Math.hypot(e.clientX-startPt.clientX,e.clientY-startPt.clientY)>5)dragged=true
 if(g){scale(g/Math.max(gap(),1));return}
 if(!dragged)return
 if(overview){orbit-=(e.clientX-old.clientX)*.005;pitch=clamp(pitch+(e.clientY-old.clientY)*.003,-.43,.2);return}
 let dx=e.clientX-old.clientX
 if(selected>=0)turn+=dx*.016
 else {angle-=dx*.006;tilt=clamp(tilt+(e.clientY-old.clientY)*.003,-.06,.27)}
 lastTouch=t}
main.onpointercancel=e=>pointer.delete(e.pointerId)
main.onpointerup=e=>{if(!pointer.delete(e.pointerId)||dragged)return
 if(overview){overviewMode(false);return}
 if(selected>=0){choose(-1);return}
 let index=hit(e);choose(index);if(index>=0){zoom=1;tilt=0}}
main.onwheel=e=>{e.preventDefault();scale(Math.exp(clamp(e.deltaY*.002,-.38,.38)))}
onkeydown=e=>{if(e.key==='Escape')overviewMode(false);if(e.key==='Home')jump(lastDay);if(preview===null&&!overview&&lastDay>=0&&['1','2','3'].includes(e.key))choose(+e.key-1);if(e.key.toLowerCase()==='m')overviewMode(!overview)}
function drawGift(){
 if(selected<0)return
 let obj=relics[selected],q=still?1:T.MathUtils.smoothstep(t-opened,0,.62)
 relics.forEach((o,i)=>o.visible=i===selected)
 let s=Math.min(h*.35,w*.53)
 stillCam.left=-w/2;stillCam.right=w/2;stillCam.top=h/2;stillCam.bottom=-h/2;stillCam.updateProjectionMatrix()
 obj.position.set(w<h?0:w*.214,w<h?-h*.122:h*.034,0)
 obj.scale.setScalar(Math.max(.001,q)*s);obj.rotation.set(.23,turn+Math.sin(t*.65)*.39,0)
 if(obj.userData.smoke)obj.userData.smoke.rotation.y=t*1.45
 renderer.autoClear=false;renderer.clearDepth();renderer.render(display,stillCam);renderer.autoClear=true
}
let focus=new T.Vector3(),camGoal=new T.Vector3(),aim=new T.Vector3()
function frame(now){
 requestAnimationFrame(frame)
 if(document.hidden||now-last<(low?31:15))return
 let dt=Math.min(.12,(now-last)*.001);t+=dt;last=now;clock()
 if(overview&&region&&water&&broad&&!paint)paint=terrain(scene,region,broad,judah,water,low)
 flight=lerp(flight,paint?desired:0,still?1:1-Math.exp(-dt*5))
 if(flight<.001)flight=0
  if(!renderer)return
 if(w!==main.clientWidth||h!==main.clientHeight){w=main.clientWidth;h=main.clientHeight
 renderer.setPixelRatio(quality);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<h?50:42;camera.updateProjectionMatrix()}
 let end=day===12,small=w<h,active=selected>=0,auto=still?0:T.MathUtils.smoothstep(t-lastTouch,3,9)

 if(end&&!birth)birth=nativity(scene)
 if(birth){birth.g.visible=end&&flight<.28;if(end)birth.update(t,lastDay===12)}
 caravanRoot.visible=!end&&preview===null&&lastDay>=0&&flight<.42
 if(caravanRoot.visible)move(live,t,1)
 const exploring=preview!==null&&!end
 let drift=auto*Math.sin(t*.105),a=angle+(end?.057:.29)*drift
 if(exploring)a+=day<lastDay?1.37:-1.37
 if(end)a=clamp(a,-1.32,1.32)
 let radius=end?Math.max(6.24,4.28*h/w):exploring?8:Math.max(13.4,14.4*h/w)
 radius*=zoom*(1+.034*auto*Math.cos(.14*t))
 let mid=end?2.64:exploring?1.02:1.43,eye=end?1.96:exploring?2.1:2.32
 if(active){
 let x=end?(selected-1)*.61:(1-selected)*4.25
 a=end?0:.28;radius=(end?3.95:4.54)*Math.max(1,h/w*.84)*zoom
 mid=end?.37:small?1.49:2.26;eye=end?1.36:2.42
 focus.set(x+(small?0:radius*.222),mid+.11,end?1.49:0)
 }else focus.set(0,mid-.44,0)
 if(end&&!active){focus.y=1.42;radius=Math.max(radius,2.88)}
 let gain=T.MathUtils.smoothstep(flight,.43,.96)
 let heading=paint?paint.orient(m,flight,1+gain*5):0
 let maxDistance=Math.max(445000,169000*h/w)
 let reach=radius*Math.pow(maxDistance/radius,flight)
 let tip=T.MathUtils.smoothstep(flight,0,.69)
 let bearing=a+Math.atan2(Math.sin(heading-a),Math.cos(heading-a))*tip+orbit*tip
 let elevation=lerp(Math.atan2(eye-focus.y+tilt*radius+Math.max(0,radius-15)*.068,radius),1.19+pitch,tip)
 if(flight>0&&paint){
 let recenter=T.MathUtils.smoothstep(flight,.79,1)
 focus.lerp(paint.anchor,recenter)
 let offset=reach*(small?.091:.105)*recenter
 focus.x+=Math.sin(bearing)*offset;focus.z+=Math.cos(bearing)*offset
 }
 camGoal.set(focus.x+Math.sin(bearing)*reach*Math.cos(elevation),focus.y+Math.sin(elevation)*reach,focus.z+Math.cos(bearing)*reach*Math.cos(elevation))
 camGoal.y=Math.max(1.14,camGoal.y)
 let blend=still||!frames||flight>.001?1:1-Math.exp(-dt*5)
 camera.position.lerp(camGoal,blend);aim.lerp(focus,blend);camera.lookAt(aim)
 camera.near=Math.max(.039,reach*.00045);camera.far=Math.max(5200,reach*5)
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
 land(m,m>=days[11]&&judah?judah:region,night*(1-gain),camera,flight,day<lastDay)
 if(paint)paint.project(camera,live,flight,w,h)
 renderer.shadowMap.enabled=flight<.35
 renderer.render(scene,camera);drawGift()
 if(++frames%55===0){if(slow/55>.047&&quality>.86){quality=Math.max(.85,quality*.83);w=0}slow=0}slow+=dt
}
function readLink(){
 const match=/^#day-([1-9]|1[0-2])$/.exec(location.hash)
 preview=location.hash==='#epiphany'?12:match?Number(match[1])-1:null
 overviewMode(false);clock()
}
addEventListener('hashchange',readLink)
let feedbackTimer
$('#share').onclick=async()=>{
 const target=new URL('/tracker/',location.origin)
 if(preview!==null)target.hash=preview===12?'epiphany':'day-'+(preview+1)
 let data={title:'The Journey of the Magi',url:target.href}
 if(navigator.share)try{await navigator.share(data);return}catch(err){if(err.name==='AbortError')return}
 try{
 await navigator.clipboard.writeText(target.href)
 $('#feedback').textContent='Link copied'
 clearTimeout(feedbackTimer);feedbackTimer=setTimeout(()=>$('#feedback').textContent='',2300)
 }catch{window.prompt('Copy this link',target.href)}
}
readLink()
try{setup()}catch(e){renderer=null;$('#notice').textContent='The journey requires WebGL 2.';console.error(e)}
requestAnimationFrame(frame)