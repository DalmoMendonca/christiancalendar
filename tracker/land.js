import * as T from 'three'
import {position,total,days} from './route.js'
const mix=T.MathUtils.lerp,clamp=T.MathUtils.clamp
let seed=429
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function hash(x,y){let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;return ((Math.imul(n^n>>>13,1274126177)>>>0)/4294967296)-.5}
function noise(x,y){let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)}
export async function grid(name,w,h,l,n,r,s){
let res=await fetch('/tracker/'+name+'.dem');if(!res.ok)throw Error(name)
let bytes=new Uint8Array(await res.arrayBuffer()),a=new Int16Array(w*h),prev=0,j=0
for(let i=0;i<a.length;i++){
 let u=0,k=0,c
 do{if(j>=bytes.length||k>14)throw Error(name);c=bytes[j++];u|=(c&127)<<k;k+=7}while(c&128)
 a[i]=prev+=((u>>>1)^-(u&1))
}
return (lat,lon)=>{let x=clamp((lon-l)/(r-l)*(w-1),0,w-1.001),z=clamp((lat-n)/(s-n)*(h-1),0,h-1.001),i=Math.floor(z)*w+Math.floor(x)
return mix(mix(a[i],a[i+1],x%1),mix(a[i+w],a[i+w+1],x%1),z%1)}}
export function world(scene,renderer,low){
scene.fog=new T.FogExp2(0xf2c29a,.00108)
let sun=new T.DirectionalLight(0xffdb9d,3.9);sun.position.set(13,6,-9);sun.castShadow=true;sun.shadow.mapSize.setScalar(low?1024:2048);Object.assign(sun.shadow.camera,{left:-12,right:12,top:10,bottom:-10,near:.1,far:55});sun.shadow.normalBias=.014;sun.shadow.bias=-.00018;const fill=new T.HemisphereLight(0xffeae4,0xd98e63,1.32);scene.add(sun,fill)
let sky=new T.Mesh(new T.SphereGeometry(3500,48,24),new T.ShaderMaterial({uniforms:{night:{value:0},guide:{value:new T.Vector3()}},side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
uniform float night; uniform vec3 guide;varying vec3 dir;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(h(a),h(a+vec2(1,0)),b.x),mix(h(a+vec2(0,1)),h(a+1.),b.x),b.y);}
void main(){vec3 d=normalize(dir);float y=max(0.,d.y);
vec3 c=mix(vec3(1.,.49,.21),vec3(.105,.21,.34),smoothstep(-.04,.28,y));c=mix(c,vec3(.009,.025,.073),smoothstep(.13,.6,y));
vec2 p=d.xz/(y+.018)*vec2(1.1,3.3);float f=n(p)*.5+n(p*2.1)*.27+n(p*4.4)*.13+n(p*9.)*.07+n(p*18.)*.03;
c=mix(c,vec3(.82,.45,.29),smoothstep(.49,.79,f)*.45*smoothstep(.02,.1,y));
float a=length(d-normalize(vec3(.81,.084,-.62)));c+=vec3(1.,.55,.19)*(.08/(.026+a)+4.*(1.-smoothstep(.018,.021,a)));
vec2 uv=vec2(atan(d.x,-d.z),asin(d.y));vec2 q=uv*250.;c+=smoothstep(.12,.5,y)*step(.993,h(floor(q)))*exp(-33.*dot(fract(q)-.5,fract(q)-.5));
vec3 nocturne=mix(vec3(.133,.135,.225),vec3(.006,.013,.056),smoothstep(-.05,.28,y));
nocturne+=vec3(.029,.026,.065)*smoothstep(.42,.72,f)*smoothstep(.012,.115,y);
float band=exp(-pow(abs(uv.x*.5+uv.y-.21)*6.,2.));
nocturne+=band*vec3(.049,.032,.044)*f;
nocturne+=smoothstep(.01,.12,y)*step(.979,h(floor(q)))*exp(-36.*dot(fract(q)-.5,fract(q)-.5))*1.9;
c=mix(c,nocturne,night);
c*=vec3(1.,.91,.91);
if(night>.01){
 vec3 right=normalize(cross(guide,vec3(0.,1.,0.)));
 vec2 ray=abs(vec2(dot(d,right),dot(d,cross(right,guide))));
 float r=length(d-guide);
 float glint=exp(-ray.x*1350.-ray.y*42.)+exp(-ray.y*1300.-ray.x*79.)+.35*exp(-abs(ray.x-ray.y)*1500.-r*120.);
 c+=night*vec3(1.,.774,.386)*(.0035/(r+.0002)+smoothstep(.08,.99,dot(d,guide))*glint*3.5+exp(-r*r*75000.)*3.);
}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}))
scene.add(sky)
let tex=document.createElement('canvas');tex.width=tex.height=512
let ctx=tex.getContext('2d'),img=ctx.createImageData(512,512)
for(let i=0;i<512*512;i++){let x=i%512,y=i>>9,t=175+rand()*72+noise(x/5,y/4)*66+noise(x/23,y/18)*44
img.data.set([t,t,t,255],i*4)}ctx.putImageData(img,0,0)
let map=new T.CanvasTexture(tex);map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
let walk={value:0},miles={value:0}
let groundMat=new T.MeshStandardMaterial({vertexColors:true,map,bumpMap:map,bumpScale:.055,roughness:1})
groundMat.onBeforeCompile=s=>{
s.uniforms.walk=walk;s.uniforms.miles=miles;
s.vertexShader='varying vec3 patchPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npatchPos=position;')
s.fragmentShader='uniform float walk,miles; varying vec3 patchPos;\n'+s.fragmentShader.replace('#include <map_fragment>',`
#include <map_fragment>
vec2 q=vMapUv;
float grit=texture2D(map,q*4.2).g;
float track=1.-smoothstep(.0,.075,abs(abs(patchPos.z)-.2));
float ochre=texture2D(map,q*.139).r;
diffuseColor.rgb*=vec3(.81+.36*grit,.67+.53*grit,.66+.58*grit)*(.82+.29*ochre);
float bend=sin(patchPos.x*.035)*smoothstep(9.,70.,abs(patchPos.x))*3.;
float lateral=patchPos.z-bend;
float path=1.-smoothstep(.86,1.38,abs(lateral)+.28*(grit-.7));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.59,.322,.131)*(.68+.36*grit),path*.71);
float xx=patchPos.x+miles;
float lane=mod(xx+step(0.,lateral)*.55,1.1)-.55;
vec2 hoof=vec2(lane*8.3,(abs(lateral)-.203-.044*sin(xx*2.))*12.);
float printMark=1.-smoothstep(.72,1.28,length(hoof));
diffuseColor.rgb*=1.-walk*.54*printMark*(1.-smoothstep(0.,2.,patchPos.x-walk*900.));
diffuseColor.rgb*=1.-.135*track*grit;
`)
}
let N=low?128:208,geo=new T.PlaneGeometry(1,1,N,N);geo.rotateX(-Math.PI/2)
let pos=geo.attributes.position,uv=geo.attributes.uv,col=new T.BufferAttribute(new Float32Array(pos.count*3),3);geo.setAttribute('color',col)
let ground=new T.Mesh(geo,groundMat);ground.receiveShadow=true;scene.add(ground)
let dem=null,last=-1e8,start=0,lat,lon,elev,dx,dz
function height(x,z){
let worldX=x+last
let a=x*dx-z*dz,b=x*dz+z*dx,r=Math.hypot(x,z),k=T.MathUtils.smoothstep(Math.abs(z),1.1,11)
k=mix(k,1,T.MathUtils.smoothstep(Math.abs(x),13,70))
let base=dem?(dem(lat-b/111200,lon+a/94400)-elev):0
x=worldX;let detail=noise(x*.033,z*.033)*2.3+noise(x*.16,z*.16)*.39+noise(x*.6,z*.6)*.095
return base*T.MathUtils.smoothstep(r,62,210)+(.16+.84*T.MathUtils.smoothstep(r,45,95))*k*(detail+noise(x/156,z/156)*Math.min(32,r*.12))+Math.min(.024,Math.abs(z)*.008)*noise(x*1.3,z*1.7)}
let dummy=new T.Object3D(),color=new T.Color()
function instances(g,n){let mesh=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:1,flatShading:true}),n);mesh.receiveShadow=true;mesh.frustumCulled=false;scene.add(mesh);return mesh}
let stone=new T.IcosahedronGeometry(1,1)
for(let i=0;i<stone.attributes.position.count;i++){
 let p=stone.attributes.position,x=p.getX(i),y=p.getY(i),z=p.getZ(i)
 let r=1+noise(x*3+z*4,y*5)*.44
 p.setXYZ(i,x*r,Math.min(.68,y*r),z*r)}
stone.computeVertexNormals()
let rocks=instances(stone,low?850:2200),grass=instances(new T.ConeGeometry(.045,1,3),low?1100:3600),homes=instances(new T.BoxGeometry(),140),roofs=instances(new T.SphereGeometry(1,10,6),32),windows=instances(new T.BoxGeometry(),230),ledges=instances(new T.BoxGeometry(),140),doors=instances(new T.BoxGeometry(),140)
rocks.castShadow=homes.castShadow=true
function place(mesh,i,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,color.set(c).multiplyScalar(.69+rand()*.46))}
function rebuild(m){
last=m;seed=4491;[lat,lon]=position(m);elev=dem?dem(lat,lon):0
let a=position(Math.max(0,m-50)),b=position(Math.min(total,m+50)),ang=Math.atan2((a[0]-b[0])*111200,(b[1]-a[1])*94400);dx=Math.cos(ang);dz=Math.sin(ang)
let curve=u=>u*19+Math.sign(u)*Math.pow(Math.abs(u),4)*2250
for(let i=0;i<pos.count;i++){
let x=curve(i%(N+1)/N*2-1),z=curve(Math.floor(i/(N+1))/N*2-1),y=height(x,z)
pos.setXYZ(i,x,y,z);uv.setXY(i,(x+m%3)/3,z/3)
let green=m>days[5]&&m<days[10],k=noise((x+m)/38,z/38)+noise((x+m)/11,z/11)*.41
color.set(0xc79a6d).lerp(new T.Color(green?0x68683b:0x89604a),clamp(.45+k,0,1)*T.MathUtils.smoothstep(Math.abs(z),.8,3)).multiplyScalar(1+noise((x+m)*.55,z*.55)*.17)
col.setXYZ(i,color.r,color.g,color.b)}
pos.needsUpdate=uv.needsUpdate=col.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
for(let i=0;i<rocks.count;i++){
let x=(rand()*72+m*71)%72-36,z=(rand()-.5)*42,r=(.02+rand()**6*.48)*Math.min(1,Math.abs(z)/5)*(z>0?.35:1)
place(rocks,i,x,height(x,z),z,r*1.43,r*.83,r,rand()<.5?0x9c6949:0xd7aa7a,rand(),rand()*6,rand())}
for(let i=0,x,z,h;i<grass.count;i++){
if(i%12===0){x=(rand()*66+m*65)%66-33;z=(rand()<.5?-1:1)*(1.7+rand()*16);h=(.15+rand()*.34)*(z>0?.59:1)}
let X=x+rand()*.35,Z=z+rand()*.35;place(grass,i,X,height(X,Z)+h*.29,Z,.66,h*rand()+.1,.75,rand()<.4?0xc8a354:0x7d7538,rand()-.5,0,rand()*1.8-.9)}
let near=Math.min(...days.map(d=>Math.abs(m-d))),size=near<2700?1:.42
for(let i=0;i<homes.count;i++){
let x=(m>=total-50?-12:40)+rand()*85,z=-105-rand()*72,y=height(x,z),w=4+rand()*5,h=(4+rand()*9)*size
place(homes,i,x,y+h*.32,z,w,h*1.36,6,0xd7ad86)
place(ledges,i,x,y+h,z,w+.3,.27,6.25,0xe7c499);place(doors,i,x,y+1.2,z+3.04,1.2,2.6,.14,0x3e2217);if(i<roofs.count)place(roofs,i,x,y+h,z,2.3,1.85,2.3,0xe9cba0)
if(i<115)for(let j=0;j<2;j++)place(windows,i*2+j,x+j*2-1,y+h*.66,z+3.02,.63,1,.1,rand()<.3?0xffbb55:0x492e27)}
for(let mesh of [rocks,grass,homes,roofs,windows,ledges,doors])mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
}
let motes=new T.BufferGeometry(),points=[]
for(let i=0;i<360;i++)points.push(rand()*30-15,rand()**3*3,rand()*14-11)
motes.setAttribute('position',new T.Float32BufferAttribute(points,3))
let dust=new T.Points(motes,new T.PointsMaterial({size:.018,opacity:.38,color:0xffd18c,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));scene.add(dust)
let group=new T.Group();scene.add(group);group.add(ground,rocks,grass,homes,roofs,windows,ledges,doors)
return (m,sample,night,cam,lift,past)=>{
 walk.value=past?1:0;miles.value=last%110
 group.visible=lift<.56;dust.visible=lift<.18
 sky.position.copy(cam.position);sky.scale.setScalar(Math.max(1,cam.far*.82/3500))
 const dir=sky.material.uniforms.guide.value
 dir.set(Math.min(.22,.115*cam.aspect),.235,-1).applyQuaternion(cam.quaternion).normalize()
 if(dir.y<.115){dir.y=.115;dir.normalize()}
 
sky.material.uniforms.night.value=night
scene.fog.color.set(0xd18a65).lerp(new T.Color(0x313865),night)
sun.color.set(0xffc289).lerp(new T.Color(0x98baff),night)
sun.intensity=3.65-night*2.45;fill.color.set(0xf8e1de).lerp(new T.Color(0x8aa7ff),night);fill.groundColor.set(0xc0805e).lerp(new T.Color(0x543653),night);fill.intensity=1.15-night*.41
if(sample!==dem||Math.abs(last-m)>8){dem=sample;rebuild(Math.floor(m/8)*8)}scene.fog.density=.00108*Math.pow(.00042,lift)
 sun.intensity+=lift*1.2;fill.intensity+=lift*.33
 dust.position.x=Math.sin(m*.33)*1.8;dust.position.y=.12*Math.cos(m*.9);group.position.x=last-m;return elev}}
