import * as T from 'three'
import {days,position,stages,total} from './route.js'
export function atlas(sample,local){
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,1600)
scene.background=new T.Color(0x112236)
let center=local?[31.72,35.21]:[32.598,35.74],W=local?18:152,H=local?24:246
let N=200,M=300,g=new T.PlaneGeometry(W,H,N,M);g.rotateX(-Math.PI/2)
let p=g.attributes.position,col=new T.BufferAttribute(new Float32Array(p.count*3),3)
let up=local?.004:.016,level=(a,b)=>sample(a,b)*up
for(let i=0;i<p.count;i++){
let a=center[0]-p.getZ(i)/111.2,b=center[1]+p.getX(i)/94.2,z=sample(a,b)
p.setY(i,z*up)
let c=new T.Color(0x284c53).lerp(new T.Color(0x9f9168),T.MathUtils.smoothstep(z,-245,330)).lerp(new T.Color(0xf6c99e),T.MathUtils.smoothstep(z,350,1400))
col.setXYZ(i,c.r,c.g,c.b)}
g.setAttribute('color',col);g.computeVertexNormals()
scene.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,flatShading:true})),new T.AmbientLight(0xffeee1,1))
let light=new T.DirectionalLight(0xffdfac,2.55);light.position.set(-3,3,-2);scene.add(light)
function pt(m){let [a,b]=position(m);return new T.Vector3((b-center[1])*94.2,level(a,b)+(local?.09:1.2),(center[0]-a)*111.2)}
let start=local?days[11]:0,pts=Array.from({length:901},(_,i)=>pt(start+(total-start)*i/900))
function overlay(geo,c,order){let obj=new T.Mesh(geo,new T.MeshBasicMaterial({color:c,depthTest:false,depthWrite:false,toneMapped:false}));obj.renderOrder=order;scene.add(obj);return obj}
let tube=new T.TubeGeometry(new T.CatmullRomCurve3(pts),900,H*.0016,5,false)
overlay(tube,0xfff0cb,2)
let done=overlay(tube.clone(),0xff9e36,3)
for(let d of days.filter(x=>x>=start))overlay(new T.SphereGeometry(H*.0055,12,8),0xffe8b2,4).position.copy(pt(d))
let dot=overlay(new T.SphereGeometry(H*.009,16,10),0xffffff,6),ring=overlay(new T.RingGeometry(.77,1,32),0xffc05d,5)
let labels=(local?[11,12]:[0,4,6,10,12]).map(i=>{
 let el=document.createElement('span');el.textContent=stages[i][0].replace('The Jordan Valley','Jordan Valley')
 el.className='pin';document.querySelector('main').append(el)
 return [el,pt(days[i]),i]})
return (renderer,w,h,m,t,angle,zoom)=>{
let span=Math.max(H*1.48,W*.77*h/w)*zoom
cam.left=-span*w/h/2;cam.right=-cam.left;cam.top=span*.5;cam.bottom=-cam.top;cam.updateProjectionMatrix()
let target=pt(Math.max(start,m));target.y=0;target.lerp(new T.Vector3(0,0,0),Math.min(1,zoom))
cam.position.set(Math.sin(angle)*H*.91,H*2,Math.cos(angle)*H*.91).add(target);cam.lookAt(target);cam.updateMatrixWorld()
let shift=w>h?.155:0
cam.setViewOffset(w,h,-shift*w,0,w,h)
for(let [el,v,i] of labels){
let q=v.clone().project(cam);el.style.display='block';el.style.left=((q.x+1)*50)+'%';el.style.top=((1-q.y)*50)+'%'
el.style.transform=i===0||i===4?'translate(calc(-100% - 9px),-55%)':'translate(10px,-50%)'
if(!local&&i===10)el.style.transform='translate(12px,-115%)'
if(!local&&i===12)el.style.transform='translate(10px,10%)'
}
dot.visible=ring.visible=m>=start;dot.position.copy(pt(Math.max(start,m)));ring.position.copy(dot.position);ring.quaternion.copy(cam.quaternion);ring.scale.setScalar(H*(.016+.004*Math.sin(t*3)))
let j=Math.max(0,pts.findIndex((_,i)=>start+(total-start)*i/900>=m))
done.geometry.setDrawRange(0,Math.floor(900*pts.slice(1,j+1).reduce((s,p,i)=>s+p.distanceTo(pts[i]),0)/tube.parameters.path.getLength())*30)
renderer.render(scene,cam)
}}
