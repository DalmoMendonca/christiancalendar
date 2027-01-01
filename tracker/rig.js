import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const tau=Math.PI*2
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide})
mat.onBeforeCompile=s=>{
s.vertexShader='varying vec3 textile;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n textile=position;')
s.fragmentShader='varying vec3 textile;\n'+s.fragmentShader.replace('#include <color_fragment>',`
#include <color_fragment>
vec3 q=abs(textile);
float weave=sin(q.y*1310.)*sin((q.x+q.z)*1490.);
float falloff=1.-smoothstep(.001,.007,length(fwidth(textile)));
float grain=fract(sin(dot(floor(textile*vec3(400.,164.,313.)),vec3(19.3,97.4,21.5)))*19354.);
diffuseColor.rgb*=.92+.15*grain+.21*weave*falloff;
float fold=sin(q.x*44.+sin(q.y*8.)+q.z*31.);
diffuseColor.rgb*=.94+.06*fold;
`)
}
function group(parent,x=0,y=0,z=0){let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
function sculpt(parent,fn){
let parts=[]
function add(g,c,x=0,y=0,z=0,a=0,b=0,d=0){
g.rotateX(a);g.rotateY(b);g.rotateZ(d);g.translate(x,y,z)
g=g.index?g.toNonIndexed():g
let col=new T.Color(c),p=g.attributes.position,colors=[]
for(let i=0;i<p.count;i++){
let k=.96+.04*Math.sin(32*p.getY(i)+11*p.getX(i))
colors.push(col.r*k,col.g*k,col.b*k)}
g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.deleteAttribute('uv');parts.push(g)}
function oval(c,x,y,z,w,h,l,d=0,a=0,b=0){add(new T.SphereGeometry(1,14,10).scale(w,h,l),c,x,y,z,a,b,d)}
function band(c,x,y,z,w,h,l,r=.008,d=0){add(new T.TorusGeometry(1,r/w,5,32).rotateX(Math.PI/2).scale(w,h,l),c,x,y,z,0,0,d)}
function rope(c,pts,r=.009){add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),Math.max(8,pts.length*3),r,5,false),c)}
function loft(c,rows,fold=0){
let v=[],idx=[],N=32
rows.forEach(([y,x,z,w,l],i)=>{for(let j=0;j<N;j++){
let a=j*tau/N,k=1+fold*(Math.sin(a*9+i*.28)+.4*Math.cos(a*15))
v.push(x+w*k*Math.cos(a),y,z+l*k*Math.sin(a))
let u=i*N+j,t=i*N+(j+1)%N;if(i)idx.push(u-N,u,t,t,t-N,u-N)}})
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();add(g,c)}
fn(oval,band,rope,loft)
let mesh=new T.Mesh(mergeGeometries(parts),mat);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);parts.forEach(g=>g.dispose())}
export function caravan(scene,roots){
let units=[]
let shadow=document.createElement('canvas');shadow.width=shadow.height=96
let ctx=shadow.getContext('2d'),fade=ctx.createRadialGradient(48,48,0,48,48,48)
fade.addColorStop(0,'#190b05dc');fade.addColorStop(.45,'#190b0561');fade.addColorStop(1,'#190b0500')
ctx.fillStyle=fade;ctx.fillRect(0,0,96,96)
const ao=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
function contact(root,w,d){let m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),ao);root.add(m);m.position.y=.012;return m}
for(let i=0;i<3;i++){
let root=group(scene),body=group(root),rider=group(body,0,1.99,0)
let fur=[0xae7040,0x814b30,0xc19058][i],robe=[0x214c57,0x962f20,0x4d3561][i],wrap=[0xefcc91,0xe3aa54,0xc2ae93][i],skin=[0x98532f,0x633820,0xb67549][i],gold=0xe5a449,hide=0x502419,dark=0x1c1615
contact(root,3.1,1)
sculpt(body,(o,b,r,l)=>{
o(fur,0,1.39,0,.96,.43,.36);o(fur,-.14,1.68,0,.54,.37,.31)
o(fur,.62,1.34,0,.36,.42,.31);o(fur,-.64,1.4,0,.38,.41,.32)
l(fur,[[1.16,.73,0,.13,.12],[1.23,.89,0,.29,.195],[1.38,1.01,0,.34,.205],[1.55,1.14,0,.247,.17],[1.8,1.24,0,.16,.132],[2.05,1.32,0,.122,.116],[2.26,1.4,0,.139,.115],[2.34,1.43,0,.1,.1]])
o(fur,1.47,2.29,0,.212,.167,.129,-.2);o(fur,1.65,2.237,0,.191,.103,.102,-.19)
o(0x653c2c,1.78,2.196,0,.087,.067,.086);o(0x663930,1.66,2.158,0,.155,.044,.078,-.13)
o(hide,0,1.93,0,.41,.123,.35);o(robe,0,1.86,0,.65,.115,.4)
r(hide,[[-.9,1.55,0],[-1.13,1.09,.02],[-1.16,.69,.06]],.026);o(dark,-1.16,.65,.06,.045,.14,.038)
for(let s of [-1,1]){
o(fur,1.348,2.43,.065*s,.044,.098,.039,.4);o(dark,1.519,2.327,.119*s,.031,.022,.013)
o(0xffe1bb,1.53,2.334,.131*s,.006,.006,.004)
o(dark,1.802,2.23,.07*s,.028,.012,.008,-.3)
r(hide,[[1.42,2.42,.08*s],[1.48,2.22,.131*s],[1.71,2.18,.096*s],[1.72,2.306,.056*s]],.014)
r(hide,[[1.67,2.183,.106*s],[1.2,1.96,.218*s],[.85,1.944,.27*s],[.344,2.27,.16*s]],.007)
for(let j=0;j<6;j++)o(0x332116,1.518-j*.004,2.35+j*.001,.123*s,.017,.003,.014,.16)
r(gold,[[1.35,2.371,.098*s],[1.443,2.291,.134*s],[1.522,2.227,.147*s]],.006)
for(let j=0;j<10;j++)o(j%2?0x9b321b:gold,1.44+j*.026,2.22-.028*Math.sin(j*.27),s*.128,.011,.018,.011)
o(gold,1.5,2.224,.14*s,.035,.037,.01)
o(robe,-.12,1.57,s*.32,.68,.323,.089)
for(let k=0;k<15;k++){
let x=-.72+k*.086,y=1.56-.271*Math.sqrt(1-((x+.12)/.69)**2)
r(k%2?gold:wrap,[[x,y,.367*s],[x-.01,y-.08,.39*s]],.011)
o(gold,x,y+.025,s*.39,.019,.021,.013)}
o(hide,-.561,1.46,.393*s,.282,.235,.125,-.18)
o(0x95613d,-.565,1.546,.436*s,.26,.124,.104,-.18)
for(let x of [-.69,-.44])r(hide,[[x,1.68,.44*s],[x,1.52,.543*s],[x,1.29,.459*s]],.018)
o(gold,-.56,1.495,.541*s,.033,.035,.013)
o(wrap,-.643,1.74,.31*s,.235,.095,.115,.2)
for(let k=0;k<7;k++)o(k%2?gold:robe,1.05+k*.025,1.42+k*.046,s*(.211-k*.009),.031,.036,.027)
}
})
sculpt(rider,(o,b,r,l)=>{
l(robe,[[-.14,0,0,.265,.342],[.03,-.02,0,.251,.239],[.25,-.045,0,.162,.152],[.49,-.032,0,.145,.222],[.58,-.029,0,.124,.166],[.62,0,0,.082,.099]],.059)
for(let s of [-1,1]){
l(robe,[[-.598,.203,s*.375,.157,.085],[-.56,.205,s*.375,.165,.086],[-.28,.245,s*.353,.146,.092],[-.077,.174,s*.284,.244,.132],[.06,.076,s*.219,.19,.106],[.1,.02,s*.191,.122,.091]],.075)
b(gold,.205,-.56,s*.375,.17,.14,.093,.014)
o(hide,.257,-.645,s*.379,.128,.063,.065,.1)
o(robe,.021,.377,s*.209,.108,.215,.094,.3)
o(robe,.207,.263,s*.21,.19,.078,.078,.127)
b(gold,.304,.274,.208*s,.086,.09,.085,.013,1.68)
o(skin,.369,.288,.182*s,.072,.046,.047)
for(let k=0;k<4;k++)o(skin,.395,.26+k*.017,.21*s,.041,.011,.019)
o(skin,0,.744,.094*s,.028,.044,.022)
o(dark,.105,.766,.046*s,.012,.009,.014)
o(gold,.012,.695,.11*s,.014,.024,.009)
}
o(skin,0,.696,0,.089,.141,.087);o(skin,.009,.77,0,.117,.143,.105)
o(skin,.124,.737,0,.033,.038,.022,.27)
o(i===2?0xaba396:dark,.071,.656,0,.091,.112+i*.017,.089,-.13)
o(dark,.121,.702,0,.038,.017,.065)
for(let j=0;j<5;j++)o(wrap,-.007,.825+j*.027,0,.151-j*.006,.056,.141-j*.006,(j%2?1:-1)*.134)
b(gold,0,.866,0,.148,.14,.14,.009,.098);o(robe,.14,.885,0,.022,.035,.021)
l(wrap,[[-.28,-.48,0,.074,.345],[.04,-.33,0,.093,.292],[.35,-.24,0,.089,.283],[.56,-.144,0,.086,.254],[.63,-.056,0,.101,.188],[.82,-.082,0,.06,.122]],.1)
for(let k=0;k<3;k++)r(k===1?gold:wrap,[[-.144,.56,-.191],[.09,.492,-.174],[.149,.41-k*.033,0],[.09,.492,.174],[-.144,.56,.191]],.018)
for(let s of [-1,1]){
r(gold,[[.05,.505,s*.193],[.111,.456,s*.166],[.14,.28,s*.102],[.196,.028,s*.15],[.35,-.123,s*.337],[.345,-.517,s*.39]],.009)
for(let k=0;k<10;k++)o(k%2?gold:wrap,.195+.134*Math.cos(k*.32),-.516,.379*s+.091*s*Math.sin(k*.32),.011,.017,.01,.7)
o(0x281610,.093,.791,s*.064,.032,.009,.021,.16)
o(0xffede0,.104,.764,s*.053,.016,.009,.018)
o(dark,.114,.764,s*.058,.008,.009,.009)
}
for(let k=0;k<17;k++){let z=(k-8)/100;r(i===2?0x918777:0x251613,[[.12-.038*Math.abs(z)*10,.69,z],[.149-.04*Math.abs(z)*10,.63,z],[.127,.556-i*.018+Math.abs(z)*.69,z*.64]],.008)}
o(gold,.157,.373,0,.025,.042,.032)
})
let legs=[]
for(let front of [-1,1])for(let s of [-1,1]){
let hip=group(root,front*.648,1.24,.198*s),knee=group(hip,0,-.66,0),foot=group(knee,0,-.61,0)
sculpt(hip,(o,b,r,l)=>{l(fur,[[-.68,0,0,.065,.056],[-.49,-front*.05,0,.078,.066],[-.22,-front*.063,0,.148,.125],[.02,0,0,.211,.14],[.2,0,0,.07,.071]]);o(fur,0,-.653,0,.083,.096,.071)})
sculpt(knee,(o,b,r,l)=>{l(fur,[[-.64,0,0,.04,.047],[-.46,-.012,0,.039,.04],[-.22,0,0,.041,.044],[0,0,0,.064,.053]]);o(fur,0,-.55,0,.054,.066,.049)})
sculpt(foot,o=>o(0x56362a,.045,-.034,0,.123,.059,.074,.04))
legs.push({shade:contact(root,.47,.26),hip,knee,foot,offset:s*Math.PI/2+front*.24})}
roots.push(root);units.push({root,body,rider,legs})}
return (meters,time,moving)=>{
units.forEach(({root,body,rider,legs},i)=>{
let phase=meters*2*Math.PI/2.15+i*1.97
root.position.set((1-i)*4.25,0,[.12,-.32,.3][i]);body.position.y=.011*Math.sin(time*1.7+i)+moving*.032*Math.cos(phase*2)
rider.rotation.x=.023*Math.sin(phase);rider.rotation.z=.025*Math.sin(time+i)+.025*Math.cos(phase*2)
for(let {shade,hip,knee,foot,offset} of legs){
let cycle=((phase+offset)/tau+1)%1,swing=Math.max(0,(cycle-.5)*2)
let dx=moving*(cycle<.5?.5375-cycle*2.15:-.5375+1.075*swing*swing*(3-2*swing)),dy=1.146-.178*Math.sin(Math.PI*swing)*moving
shade.position.set(hip.position.x+dx+.045,.013,hip.position.z);shade.scale.setScalar(1-.58*Math.sin(Math.PI*swing)*moving)
let bend=Math.acos(T.MathUtils.clamp((dx*dx+dy*dy-.66**2-.61**2)/(2*.66*.61),-1,1))
hip.rotation.z=Math.atan2(dx,dy)+Math.atan2(.61*Math.sin(bend),.66+.61*Math.cos(bend));knee.rotation.z=-bend;foot.rotation.z=bend-hip.rotation.z
}})}
}