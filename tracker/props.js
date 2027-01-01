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
 const g=group(parent),loader=new T.TextureLoader(),painting=loader.load('/tracker/adoration.webp')
 painting.colorSpace=T.SRGBColorSpace;painting.anisotropy=4
 let panel=new T.Mesh(new T.PlaneGeometry(4,5),new T.MeshBasicMaterial({map:painting,toneMapped:false,fog:false}));panel.position.y=2.5;g.add(panel)
 let ebony=0x291813,blue=0x102038,gilt=0xbc863c,leaf=0xeaaf51
 let candles=[],lights=[]
 function ornament(o,b,r,v,c,add,x,y,size){
 for(let j=0;j<8;j++){
 let a=tau*j/8
 b(gilt,x+size*.45*Math.sin(a),y+size*.45*Math.cos(a),.055,size*.054,size*(j%2?.49:.918),.015,-a,1)}
 o(leaf,x,y,.056,size*.19,size*.19,.024,0,1)}
 for(let side of [-1,1]){
 let wing=group(g,side*2,0,0);wing.rotation.y=-side*.36
 batch(wing,(o,b,r,v,c,add)=>{
 let x=1.44*side
 b(ebony,x,2.5,-.11,2.87,5.18,.18)
 b(blue,x,2.5,-.018,2.66,4.89,.052)
 for(let k of [.06,.156,2.756,2.85])b(gilt,k*side,2.5,.033,k===.06?.06:.018,5,.04,0,1)
 for(let y of [.05,.15,4.85,4.95])b(gilt,x,y,.035,2.81,.021,.029,0,1)
 for(let j=0;j<3;j++){
 let X=side*(.595+j*.853),Y=4.25+(j===1?.37:0)
 for(let l of [-1,1]){
 c(gilt,[[X+l*.387,.22,.038],[X+l*.387,2.3,.038],[X+l*.387,Y-.71,.038]],.012,1)
 c(gilt,[[X+l*.387,Y-.71,.038],[X+l*.344,Y-.42,.038],[X+l*.18,Y-.202,.038],[X,Y,.038]],.014,1)}
 for(let k=0;k<5;k++)ornament(o,b,r,v,c,add,X,.63+k*.67,j===1&&k===4?.275:.089)
 for(let k=0;k<13;k++){
 let y=.335+k*.237
 for(let s of [-1,1])o(gilt,X+s*.278,y,.024,.022,.065,.017,s*(k%2?.52:-.52),1)}
 }
 for(let j=0;j<25;j++)o(leaf,side*.09,.098+j*.2,.084,.027,.027,.017,0,1)
 })
 }
 batch(g,(o,b,r,v,c,add)=>{
 b(ebony,0,-.128,.35,10.6,.224,2.3)
 for(let y of [-.028,5.03])b(gilt,0,y,.02,4.13,.066,.06,0,1)
 for(let s of [-1,1]){b(gilt,s*2.01,2.5,.027,.045,5.09,.05,0,1)
 for(let j=0;j<44;j++)o(leaf,s*2.013,.04+j*.114,.056,.014,.022,.018,0,1)}
 })
 for(let side of [-1,1])for(let j=0;j<4;j++){
 let candle=group(g,side*(1.96+j*.345),0,.65+(j%2)*.36),h=[.51,1.16,.85,1.67][j]
 batch(candle,(o,b,r,v,c,add)=>{
 v(bronze,[[0,0],[.155,0],[.155,.048],[.08,.074],[.033,h*.43],[.131,h*.48],[.142,h*.53],[0,h*.53]])
 v(cream,[[0,h*.53],[.062,h*.53],[.062,h-.018],[.048,h],[0,h-.02]],0)
 r(gold,h*.53,.13,.013);r(gold,h*.3,.052,.012)
 })
 let wick=group(candle,0,h,0)
 batch(wick,o=>o(0xffedac,0,.067,0,.028,.086,.027,.07,2))
 candles.push(wick)
 if(j===1||j===3){let light=new T.PointLight(0xff9a35,2,3.5);light.position.set(0,h+.14,.15);candle.add(light);lights.push(light)}
 }
 let offerings=[0,1,2].map(i=>{let obj=treasure(g,i);obj.position.set((i-1)*.61,.225,.58);obj.scale.setScalar(.53);return obj})
 return {g,offerings,update(t,arrived){
 offerings.forEach(o=>o.visible=arrived)
 candles.forEach((o,i)=>{o.rotation.z=Math.sin(i+t*4)*.09;o.scale.y=1+.12*Math.sin(i+9*t)})
 lights.forEach((o,i)=>o.intensity=2.6+.19*Math.sin(i*7+t*5)+.14*Math.cos(i+t*12))
 }}
}