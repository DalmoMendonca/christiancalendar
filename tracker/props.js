import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const tau=Math.PI*2,bronze=0xc67a2c,gold=0xffc557,wood=0x673724,skin=0xbc7648,cream=0xf1d8b3
const group=(p,x=0,y=0,z=0)=>{let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function batch(parent,fn){
 let buckets=[[],[],[]]
 function add(c,g,x,y,z,rx=0,ry=0,rz=0,k=0){
 g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
 if(g.index)g=g.toNonIndexed()
 let rgb=new T.Color(c),arr=new Float32Array(g.attributes.position.count*3)
 for(let i=0;i<arr.length;i+=3)rgb.toArray(arr,i)
 g.setAttribute('color',new T.BufferAttribute(arr,3));g.deleteAttribute('uv');buckets[k].push(g)}
 function oval(c,x,y,z,a,b,d,r=0,k=0){add(c,new T.SphereGeometry(1,18,12).scale(a,b,d),x,y,z,0,0,r,k)}
 function bar(c,x,y,z,a,b,d,r=0,k=0){add(c,new T.BoxGeometry(a,b,d),x,y,z,0,0,r,k)}
 function rim(c,y,r,w=.012,k=1){add(c,new T.TorusGeometry(r,w,8,48),0,y,0,Math.PI/2,0,0,k)}
 function vessel(c,pts,k=1){add(c,new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),48),0,0,0,0,0,0,k)}
 function cord(c,pts,r=.012,k=0){add(c,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),16,r,6),0,0,0,0,0,0,k)}
 fn(oval,bar,rim,vessel,cord,add)
 buckets.forEach((gs,i)=>{if(!gs.length)return
 let m=new T.Mesh(mergeGeometries(gs),i===2?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:i?.28:.85,metalness:i?.54:0}));m.castShadow=m.receiveShadow=i!==2;parent.add(m);gs.forEach(g=>g.dispose())})
}
export function treasure(parent,i){
 let g=group(parent)
 batch(g,(o,b,r,v,c,add)=>{
 if(i===0){
 b(0x72321b,0,-.08,0,.84,.39,.54)
 b(0x451313,0,.25,-.285,.83,.36,.063,-.01)
 for(let y of [-.25,.1,.41])b(gold,0,y,y>.2?-.285:0,.89,.045,y>.2?.088:.57,0,1)
 for(let s of [-1,1])for(let x of [-.37,-.25,.25,.37]){
 b(bronze,x,-.08,.28*s,.041,.38,.023,0,1)
 for(let j=0;j<4;j++)o(gold,x,j*.085-.21,.294*s,.013,.013,.009,0,1)}
 for(let x of [-.38,.38])b(gold,x,.25,-.25,.038,.34,.026,0,1)
 b(gold,0,-.02,.299,.125,.21,.036,0,1);o(0x940f14,0,.014,.333,.045,.057,.016,0,1)
 for(let j=0;j<36;j++){let x=Math.sin(11*j)*.315,z=Math.cos(21*j)*.18
 add(j%3?gold:0xffad20,new T.CylinderGeometry(.083,.083,.023,24),x,.134+(j%5)*.017,z,.27*Math.sin(j),0,.38*Math.cos(j),1)}
 }else if(i===1){
 v(0xb15a1c,[[0,-.43],[.19,-.43],[.19,-.39],[.076,-.33],[.12,-.22],[.295,-.122],[.33,.055],[.295,.07],[.26,.015],[0,-.015]])
 for(let [y,w] of [[-.42,.193],[-.33,.085],[-.175,.226],[.019,.33],[.064,.33]])r(gold,y,w,.017)
 for(let j=0;j<18;j++){let a=j*tau/18,x=Math.cos(a),z=Math.sin(a)
 c(gold,[[x*.13,-.222,z*.13],[x*.302,-.12,z*.302],[x*.326,0,z*.326]],.011,1)
 o(j%2?0xffdd91:0xf1ac60,x*.177,.075+.034*Math.sin(j),z*.177,.064,.066,.072,j)}
 for(let s of [-1,1])c(gold,[[s*.265,-.13,0],[s*.43,-.019,0],[s*.405,.125,0],[s*.31,.058,0]],.025,1)
 o(0xffc255,0,.09,0,.16,.08,.15,0,2)
 }else{
 v(0x136065,[[0,-.44],[.165,-.44],[.167,-.393],[.238,-.258],[.25,-.092],[.21,.04],[.081,.184],[.08,.302],[.12,.33],[.12,.37],[0,.38]],0)
 for(let [y,w] of [[-.42,.175],[-.31,.222],[-.13,.25],[.028,.219],[.17,.102],[.31,.107],[.37,.125]])r(gold,y,w)
 for(let j=0;j<18;j++){
 let a=tau*j/18,u=Math.cos(a),w=Math.sin(a)
 c(gold,[[u*.08,.185,w*.08],[u*.22,.034,w*.22],[u*.252,-.13,w*.252],[u*.174,-.39,w*.174]],.007,1)
 o(0xd65729,u*.25,-.095,w*.25,.019,.037,.019,0,1)}
 for(let s of [-1,1])c(bronze,[[s*.19,.048,0],[s*.28,.255,0],[s*.091,.27,0]],.02,1)
 o(gold,0,.412,0,.108,.09,.108,0,1);o(0xffb237,0,.505,0,.041,.059,.041,0,1)
 }
 })
 if(i===1){let wisps=new T.Group();g.add(wisps)
 for(let j=0;j<4;j++){let pts=[];for(let k=0;k<20;k++)pts.push(new T.Vector3(.048*Math.sin(k*.44+j*.43),.13+k*.035,.021*Math.cos(k*.48+j)))
 wisps.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),36,.012,6),new T.MeshBasicMaterial({transparent:true,opacity:.105,depthWrite:false,color:0xfff0df})))}
 g.userData.smoke=wisps}
 return g
}
export function nativity(parent){
 const g=group(parent),{sin,cos,exp,PI}=Math
 let seed=314159
 function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
 function surface(n,m,f){
 let geo=new T.PlaneGeometry(1,1,n,m),p=geo.attributes.position
 for(let i=0;i<p.count;i++)p.setXYZ(i,...f(i%(n+1)/n,Math.floor(i/(n+1))/m))
 geo.computeVertexNormals();return geo}
 function glow(p,x,y,z,size,color){
 let can=document.createElement('canvas');can.width=can.height=128
 let ctx=can.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'white');gradient.addColorStop(.32,'#ffffff44');gradient.addColorStop(1,'#ffffff00')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
 let s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(can),color,transparent:true,blending:T.AdditiveBlending,opacity:.36,depthWrite:false}))
 s.position.set(x,y,z);s.scale.setScalar(size);p.add(s);return s}
 const hair=0x291413,thread=0xe1aa55
 function face(head,male,baby=false){
 let flesh=baby?0xffc69c:male?0xb26a43:0xe29a6c
 batch(head,(o,b,r,v,c,add)=>{
 let fx=(x,y)=>exp(-x*x-y*y)
 function front(x,y){
 let z=.345*Math.sqrt(Math.max(0,1-(x/.333)**2-(y/.443)**2))
 return z+(.054*fx(x/.055,(y+.04)/.154)+.068*fx(x/.056,(y+.105)/.047))*(baby?.42:1)
 +.034*fx((Math.abs(x)-.147)/.083,(y+.115)/.081)-.023*fx((Math.abs(x)-.128)/.082,(y+.016)/.047)+.039*fx(x/.124,(y+.31)/.093)}
 add(flesh,surface(96,66,(u,v)=>{
 let a=tau*u-PI,y=.443*cos(PI*v),x=.333*sin(PI*v)*sin(a)
 return [x,y,cos(a)>0?front(x,y):.365*cos(a)*sin(PI*v)]}),0,0,0)
 for(let s of [-1,1]){
 o(flesh,s*.32,-.053,-.027,.048,.091,.052)
 for(let brow of [false,true]){
 let path=Array.from({length:10},(_,j)=>{let u=j/9,x=s*(.06+u*.15),y=brow?.061+.028*sin(PI*u)-.006*u:-.025-.017*sin(PI*u)+.006*u
 return [x,y,front(x,y)+.005]})
 c(brow&&baby?0xbb7658:hair,path,brow?(male?.021:baby?.005:.011):.007)}
 o(0x7c3925,.032*s,-.132,front(.032,-.132),.012,.005,.006)
 }
 for(let j=0;j<2;j++)c(j?0xb45646:0x873532,Array.from({length:13},(_,i)=>{let x=(i-6)*.013,y=-.202+.012*(x/.078)**2-j*.011*cos(x*19);return [x,y,front(x,y)+.006]}),j?.009:.007)
 if(!baby){
 o(hair,0,.12,-.093,.374,.392,.395)
 for(let i=0;i<38;i++){
 let a=(i/37-.5)*2.72,x=.332*sin(a),y=.3-.265*a*a*.5+.021*sin(i*1.5)
 o(i%4?hair:0x47261b,x,y,.29*cos(a),.053,.085,.056,a*.45)}
 if(male){
 for(let i=0;i<50;i++){
 let a=(i/49-.5)*PI,x=.302*sin(a),y=-.249+.18*Math.abs(sin(a))**3,z=.289*cos(a)
 c(i%5?0x311c17:0x533022,[[x,y,z],[x*.94,y-.108,z+.031],[x*.61,y-.252-rnd()*.078,z+.008]],.036)}
 for(let s of [-1,1])c(hair,[[0,-.159,.366],[s*.09,-.176,.34],[s*.16,-.245,.281]],.03)
 }}
 let rad=baby?.53:.642
 for(let j of [0,1])add(j?0xe7a443:0xffd276,new T.TorusGeometry(rad+j*.032,j?.003:.007,5,84),0,.035,-.21,0,0,0,2)
 for(let j=0;j<36;j++){let a=tau*j/36;o(thread,rad*sin(a),.035+rad*cos(a),-.21,.008,j%3?.009:.023,.009,-a,1)}
 })}
 function parentFigure(s){
 let male=s>0,body=group(g,s*1.05,0,-.32),head=group(body,-s*.33,male?2.48:2.26,.59)
 let fabric=male?0x863521:0x173f73,lining=male?0xba8150:0xe9c999
 body.rotation.y=-s*.32
 face(head,male)
 batch(body,(o,b,r,v,c,add)=>{
 o(male?0xb26a43:0xe29a6c,-s*.33,1.99+(male?.19:0),.324,.207,.345,.205)
 let robe=(u,v)=>{
 let a=tau*u,rad=.37+.36*v+.089*sin(PI*v)+(.027+.052*v)*sin(16*a+v*3)+.018*sin(29*a-v*3)
 return [-s*.29*(1-v)+rad*sin(a),.034+(1.96+(male?.14:0))*(1-v)+.02*sin(11*a),.12*(1-v)+rad*cos(a)*(.67+.7*v**4)]}
 add(fabric,surface(112,42,robe),0,0,0)
 for(let h of [.928,.95,.977])c(thread,Array.from({length:97},(_,i)=>robe(i/96,h)),h===.95?.017:.007,1)
 for(let j=0;j<4;j++)c(j===3?thread:lining,[[-.42,1.87-j*.037,.326],[-.18,1.69-j*.041,.502],[.11,1.74-j*.036,.478],[.38,1.87-j*.041,.32]],j===3?.008:.023)
 o(0x945032,0,1.05,0,.656,.126,.632)
 })
 batch(head,(o,b,r,v,c,add)=>{
 let fold=(u,v)=>{
 let a=(u-.5)*PI*1.26,drop=Math.max(0,Math.abs(a)-1.45),rad=.469+.026*sin(a*12+v*4)+v*.174
 return [sin(a)*rad,.058+rad*cos(a)-drop*1.26-v*v*.69,.36-.96*v+.08*cos(a)+.11*drop]}
 add(male?0x9a5b32:0x174682,surface(84,32,fold),0,0,0)
 for(let j of [0,.039,.064,.11])c(j===0?lining:thread,Array.from({length:49},(_,i)=>fold(i/48,j)),j===0?.031:.009,j===0?0:1)
 for(let j=0;j<35;j++)o(thread,...fold(j/34,.085),.009,.012,.009,0,1)
 })
 let arm=group(body,0,1.67,.24)
 batch(arm,(o,b,r,v,c,add)=>{
 for(let outer of [false,true]){
 let a=outer?s:-s,x=outer?s*.17:-s*.57,y=outer?-.81:-.51,z=outer?.94:.7
 let curve=new T.CatmullRomCurve3([new T.Vector3(a*.34,.11,0),new T.Vector3(a*.54,-.42,.25),new T.Vector3(x,y,z)])
 add(fabric,new T.TubeGeometry(curve,36,.207,20),0,0,0)
 for(let i=0;i<5;i++){let p=curve.getPoint(.83+i*.032);o(i%2?thread:lining,p.x,p.y,p.z,.204,.205,.044,0,i%2)}
 let f=male?0xba7048:0xe39b6e
 o(f,x-s*.087,y,z+.109,.153,.076,.13,s*.25)
 for(let j=0;j<5;j++){let k=j*.044-.077;c(f,[[x-s*.116,y,z+.11+k],[x-s*.21,y-.024,z+.146+k],[x-s*(.26+.047*sin(j*.82)),y-.081,z+.14+k]],.022)}
 }})
 return t=>{head.rotation.set(.435+.043*sin(t*.86+s),-s*(.38+.052*sin(t*.57)),s*.118,'YXZ');head.position.y=(male?2.48:2.26)+.014*sin(t*1.8+s);arm.rotation.x=.023*sin(t*1.17+s)}
 }
 const mary=parentFigure(-1),joseph=parentFigure(1)
 let cradle=group(g,0,0,.77);cradle.rotation.y=-.12
 batch(cradle,(o,b,r,v,c,add)=>{
 for(let s of [-1,1]){
 for(let t of [-1,1])b(wood,s*.58,.408,t*.345,.129,.92,.128,s*t*.58)
 for(let j=0;j<3;j++){
 let z=s*(.33+j*.052),y=.49+.136*j
 b([0x6b361e,0x804623,0x914623][j],0,y,z,1.93,.128,.086)
 for(let k=0;k<7;k++)c(k%2?0x522812:0x9f6237,[[-.95,y+k*.016-.05,z+s*.044],[rnd()-.5,y+k*.015-.048,z+s*.046],[.95,y+k*.015-.05,z+s*.045]],.003)
 for(let a of [-1,1])o(bronze,a*.79,y,z+s*.046,.024,.024,.009,0,1)
 b(wood,s*.91,y,0,.08,.13,.68+j*.104)}
 }
 o(0xa5712b,0,.808,0,.96,.182,.468)
 for(let j=0;j<420;j++){
 let x=rnd()*1.84-.92,z=rnd()-.5,y=.849+rnd()*.104
 b([0xffcf64,0xbb7627,0xe8a440][j%3],x,y,z,.27+rnd()*.22,.008,.011,(rnd()-.5)*1.1)}
 })
 let child=group(cradle,0,1.072,0),infant=group(child,-.428,.115,0)
 infant.scale.setScalar(.61);face(infant,false,true)
 batch(child,(o,b,r,v,c,add)=>{
 o(cream,.186,0,0,.576,.221,.268,-.105)
 for(let i=0;i<10;i++){
 let x=-.19+i*.089,w=.245*Math.sqrt(1-((x-.17)/.61)**2)
 add(i%2?0xf6e1b9:0xfff0d7,new T.TorusGeometry(w,.031,10,42).scale(.99,.85,1),x,-x*.096,0,0,1.57,i<5?.34:-.28)}
 o(0xffb682,-.164,.122,.175,.066,.058,.064)
 for(let j=0;j<4;j++)o(0xffc59b,-.191+j*.019,.158,.214,.013,.035,.018,.33)
 })
 // A weathered limestone shelter, open to the valley.
 batch(g,(o,b,r,v,c,add)=>{
 for(let i=0;i<65;i++){
 let a=rnd()*tau,d=3.1+rnd()*2.9
 if(cos(a)>-.12||Math.abs(sin(a))<.41)continue
 let geo=new T.DodecahedronGeometry(1,2),p=geo.attributes.position
 for(let j=0;j<p.count;j++){let x=p.getX(j),y=p.getY(j),z=p.getZ(j),k=1+.09*sin(9*x+y*5)*cos(z*12)+.043*sin(31*y+x*6);p.setXYZ(j,x*k,y*k,z*k)}
 geo.computeVertexNormals()
 add([0x6c4937,0x50342d,0x88624e][i%3],geo.scale(1.11,.55+rnd()*.7,1.14),sin(a)*d,rnd()*5,cos(a)*d,0,a,.18)}
 for(let j=0;j<36;j++){
 let x=rnd()*13-6.5,z=-12-rnd()*13,h=.4+rnd()*1.46
 b(0x896455,x,h*.5,z,1.3,h,1.23)
 b(0xffb147,x,h*.64,z+.622,.12,.21,.02,0,2)}
 for(let j=0;j<490;j++){
 let x=rnd()*6-3,z=rnd()*4-1
 add(j%3?0x9e6028:0xdca759,new T.BoxGeometry(.07+rnd()*.285,.009,.012),x,.039+rnd()*.012,z,0,rnd()*tau,0)}
 })
 let sun=new T.PointLight(0xffbc70,4,5);sun.position.set(-.14,1.64,1.37);g.add(sun)
 let back=new T.PointLight(0xff9236,7,6);back.position.set(0,2.5,-1.4);g.add(back)
 let halo=glow(cradle,-.36,1.14,.34,1.85,0xffb54b)
 let flames=[]
 for(let s of [-1,1])for(let i=0;i<3;i++){
 let lamp=group(g,s*(1.56+i*.214),.05,.91-i*.29),h=.23+.26*i
 batch(lamp,(o,b,r,v,c,add)=>{
 v(bronze,[[0,0],[.136,0],[.141,.04],[.043,.08],[.04,h-.056],[.134,h],[0,h]])
 o(0xffdb76,0,h+.085,0,.033,.091,.034,0,2)})
 flames.push(glow(lamp,0,h+.09,.02,.74,0xff8822))}
 let offerings=[0,1,2].map(i=>{let obj=treasure(g,i);obj.position.set((i-1)*.61,.225,1.66);obj.scale.setScalar(.53);return obj})
 return {g,offerings,update(t,arrived){
 offerings.forEach(o=>o.visible=arrived)
 mary(t);joseph(t)
 infant.rotation.set(-.55+.07*sin(t*1.31),.34,.55+.06*cos(t*.8),'YXZ')
 child.scale.y=1+.045*sin(2.7*t);child.position.y=1.072+.008*sin(2.7*t)
 sun.intensity=1.85+.105*sin(t*2.7);halo.material.opacity=.22+.028*sin(t*2.7)
 back.intensity=7+.36*sin(t*5)+.19*cos(t*13)
 flames.forEach((f,i)=>f.material.opacity=.46+.11*sin(t*8+i)+.044*sin(23*t+i))
 }}
}