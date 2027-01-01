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
 let g=group(parent),lamp=new T.PointLight(0xffa143,3.5,6,1.8);lamp.position.set(0,.89,.65);g.add(lamp)
 let seed=349;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
 batch(g,(o,b,r,v,c,add)=>{
 for(let s of [-1,1]){
 for(let z of [-1.62,.56]){b(wood,s*1.82,1.1,z,.15,2.4,.17,s*.024)
 b(0x905336,s*.96,2.67,z,2.33,.165,.18,-s*.473)
 b(wood,s*1.46,1.985,z,.99,.115,.12,s*.76)}
 for(let j=0;j<34;j++){let z=-2.05+j*.093
 b(j%3?0x734222:0xa46530,s*.98,2.766,z,2.36+rnd()*.16,.12,.106,-s*.473)}
 for(let j=0;j<6;j++)b(wood,s*1.83,.18+j*.237,-1,.081,.18,1.46)
 for(let j=0;j<9;j++)b(j%2?0x805033:wood,s*.93,.146+j*.249,-1.72,1.88,.22,.16)
 b(wood,s*.31,.25,.253,.078,.587,.08,.64)
 b(wood,s*.31,.25,.253,.078,.587,.08,-.64)
 }
 b(0x60371d,0,2.28,.58,3.94,.16,.19)
 b(0x81462a,0,.415,.29,.95,.198,.48)
 for(let j=0;j<160;j++){let a=rnd()*tau
 b(j%2?0xc18a46:0xeabb68,Math.cos(a)*.43*rnd(),.519+rnd()*.049,.29+Math.sin(a)*.22,.26,.009,.01,rnd()-.5)
 b(0xa57143,(rnd()-.5)*3.5,.014,(rnd()-.5)*2.7,.19,.008,.029,rnd()-.5)}
 o(cream,.055,.63,.292,.284,.121,.126,-.126)
 for(let j=0;j<5;j++)o(0xfff0c7,-.06+j*.064,.637-j*.007,.31,.083,.124-j*.008,.121,-.41)
 o(cream,-.193,.684,.285,.14,.132,.132);o(0xe5a779,-.195,.7,.341,.101,.096,.093)
 for(let s of [-1,1])o(0x60361c,-.195+s*.034,.723,.424,.014,.004,.004)
 add(0xffdf89,new T.TorusGeometry(.168,.006,5,48),-.192,.72,.209,0,0,0,2)
 for(let s of [-1,1]){
 let mary=s<0,x=s*.666,y=mary?1.18:1.51,col=mary?0x224374:0x793424,veil=mary?0xc9c4af:0x8a5932
 o(col,x,.36,-.201,.356,.37,.399)
 o(col,x,.6*y,-.255,.266,y*.431,.244,-s*.18)
 for(let j=0;j<15;j++){let a=j*tau/15
 c(col,[[x+Math.sin(a)*.29,.065,-.2+Math.cos(a)*.31],[x+Math.sin(a)*.204,y*.62,-.24+Math.cos(a)*.18],[x-s*.086+Math.sin(a)*.124,y*.87,-.235+Math.cos(a)*.13]],.065)}
 let hx=x-s*.138
 o(veil,hx,y,-.251,.204,.245,.21,s*.4)
 o(skin,hx-s*.054,y-.036,-.133,.145,.179,.134,s*.41)
 o(skin,hx-s*.111,y-.059,-.018,.026,.039,.028)
 for(let d of [-1,1]){
 o(0x3d2017,hx-s*.098+.048*d,y-.027+s*.018*d,-.011,.021,.006,.012,s*.37)
 c(veil,[[hx,y+.177,-.149],[hx+.151*d,y+.095,-.125],[x+d*.182,.74*y,-.159],[x+d*.266,.3,-.408]],.074)
 c(col,[[x+d*.16,.788*y,-.17],[x+d*.211,.58*y,.047],[x-s*.254+d*.061,.746,.172]],.089)
 o(skin,x-s*.261+d*.055,.733,.202,.062,.055,.081)}
 if(!mary){o(0x38201b,hx-.065,y-.168,-.09,.133,.142,.109,-.27);c(wood,[[1.093,0,.05],[1.003,1.75,.02],[1.108,1.933,.02],[1.208,1.86,.02]],.032)}
 add(0xffdb87,new T.TorusGeometry(.275,.006,5,56),hx,y,-.398,0,0,0,2)
 }
 for(let i=0;i<3;i++){let x=i===0?-1.32:1.27+(i-1)*.77,z=i===2?-.28:.565
 for(let s of [-1,1])for(let d of [-1,1])b(0x693924,x+s*.146,.164,z+d*.09,.055,.32,.059)
 o(cream,x,.353,z,.286,.187,.155)
 for(let j=0;j<26;j++)o(cream,x+(rnd()-.5)*.398,.307+rnd()*.147,z+(rnd()-.5)*.206,.114,.102,.092)
 let hx=x-Math.sign(x)*.244
 o(0x674638,hx,.43,z+.101,.1,.129,.098,.34)
 for(let s of [-1,1]){o(0x674638,hx+s*.092,.495,z+.11,.079,.03,.032,s*.45);o(0x171015,hx+s*.048,.456,z+.18,.011,.011,.011)}}
 })
 let offerings=[0,1,2].map((i)=>{let obj=treasure(g,i);obj.position.set((i-1)*.348,.154,.96);obj.scale.setScalar(.33);obj.userData.index=i;return obj})
 return {g,offerings,update(t){lamp.intensity=2.4+.097*Math.sin(8*t)+.082*Math.sin(5*t)}}
}