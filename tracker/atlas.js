import * as T from 'three'
import {position,stages,total,days,route} from './route.js'
const clamp=T.MathUtils.clamp,smooth=T.MathUtils.smoothstep
const east=94400,south=111200
export function terrain(scene,region,broad,judah,water,low){
 const root=new T.Group();scene.add(root)
 function height(a,b){
 let e=region(a,b),edge=Math.min(a-31.48,33.7-a,b-34.94,36.56-b)
 if(broad&&edge<.05)e=T.MathUtils.lerp(broad(a,b),e,smooth(edge,0,.05))
 if(judah&&Math.abs(a-31.72)<.11&&Math.abs(b-35.22)<.1)e=T.MathUtils.lerp(e,judah(a,b),smooth(Math.min(.11-Math.abs(a-31.72),.1-Math.abs(b-35.22)),0,.02))
 return e}
 const xyz=([a,b])=>new T.Vector3((b-35.75)*east,height(a,b),(32.6-a)*south)
 let g=new T.PlaneGeometry(1,1,low?196:298,low?244:366);g.rotateX(-Math.PI/2)
 let p=g.attributes.position,c=new T.BufferAttribute(new Float32Array(p.count*3),3)
 let sand=new T.Color(0xc39968),olive=new T.Color(0x676c45),limestone=new T.Color(0xeac397),sea=new T.Color(0x215366),tint=new T.Color()
 for(let i=0;i<p.count;i++){
 let u=p.getX(i)*2,v=p.getZ(i)*2,x=u*104000+u**5*490000,z=v*153000+v**5*225000
 let a=32.6-z/south,b=35.75+x/east,e=height(a,b)
 p.setXYZ(i,x,e,z)
 let irrigated=.55*Math.exp(-(((b-35.55)/.11)**2))*(1-smooth(e,-170,130))+.55*(1-smooth(b,35,35.9))
 tint.copy(sand).lerp(olive,clamp(irrigated,0,.9)).lerp(limestone,smooth(e,400,1700))
 if((b<35.5&&e<=0&&b<34.82+(a-32)*.236)||(b>35.26&&b<35.7&&e< -399))tint.copy(sea)
 tint.multiplyScalar(.89+.14*Math.random());c.setXYZ(i,tint.r,tint.g,tint.b)
 }
 g.setAttribute('color',c);g.computeVertexNormals();g.computeBoundingSphere()
 let mat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true})
 let relief=new T.Mesh(g,mat);root.add(relief)
 let trace=new T.Group();root.add(trace)
 function stroke(points,color,order,width){
 let strip=new T.BufferGeometry(),v=[],indices=[]
 points.forEach((q,i)=>{
 let diff=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(0,i-1)]);diff.y=0;diff.normalize()
 for(let side of [-1,1])v.push(q.x+side*diff.z*width,q.y+8,q.z-side*diff.x*width)
 let j=2*i;if(i)indices.push(j-2,j-1,j,j,j-1,j+1)})
 strip.setAttribute('position',new T.Float32BufferAttribute(v,3));strip.setIndex(indices)
 let mesh=new T.Mesh(strip,new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));mesh.renderOrder=order;trace.add(mesh);return mesh}
 for(let line of water.rivers_lake_centerlines)stroke(line.map(([b,a])=>xyz([a,b])),0x2d6678,1,330)
 for(let line of water.lakes){
 if(!line.length)continue
 let loop=line.map(([b,a])=>new T.Vector2((b-35.75)*east,(a-32.6)*south))
 let geo=new T.ShapeGeometry(new T.Shape(loop));geo.rotateX(-Math.PI/2)
 let lake=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x286275,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));lake.position.y=height(line[0][1],line[0][0]);lake.renderOrder=1;trace.add(lake)}
 let samples=Array.from({length:1401},(_,i)=>xyz(position(i*total/1400)))
 stroke(samples,0x492718,2,820);stroke(samples,0xffe0ad,3,410)
 let done=stroke(samples,0xf09a36,4,515)
 let labels=stages.map(([name,a,b],i)=>{
 let el=document.createElement('span');el.className='place';el.textContent=name
 document.querySelector('#labels').append(el);return {el,v:xyz([a,b]),i}})
 let marker=document.querySelector('#marker'),labelBox=document.querySelector('#labels')
 let at=new T.Vector3(),here=new T.Vector3(),rot=0
 const anchor=new T.Vector3()
 function orient(m,lift,exag){
 root.visible=lift>.001;labelBox.hidden=!root.visible
 if(!root.visible)return 0
 let q=position(m),a=position(Math.max(0,m-50)),b=position(Math.min(total,m+50))
 rot=Math.atan2((a[0]-b[0])*south,(b[1]-a[1])*east)
 root.rotation.y=rot;root.scale.y=exag
 at.copy(xyz(q));at.y*=exag;at.applyAxisAngle(new T.Vector3(0,1,0),rot)
 root.position.copy(at).negate();root.position.y-=Math.max(0,1-lift)*46
 root.updateMatrixWorld()
 anchor.copy(root.position);anchor.y=0
 trace.visible=lift>.58
 trace.children.forEach(l=>l.material.opacity=smooth(lift,.58,.85))
 return rot}
 function project(camera,live,lift,w,h){
 if(!root.visible)return
 let box=[],project=v=>v.clone().applyMatrix4(root.matrixWorld).project(camera)
 let q=project(xyz(position(live))),x=(q.x+1)*w/2,y=(1-q.y)*h/2
 marker.hidden=lift<.62||q.z>1||q.z< -1||x<0||x>w||y<0||y>h
 marker.style.transform='translate('+x+'px,'+y+'px)'
 if(!marker.hidden)box.push([x-16,y-16,x+16,y+16])
 for(let i of [12,0,11,10,6,4,8,1,2,3,5,7,9]){
 let {v,el}=labels[i],q=project(v),x=(q.x+1)*w/2,y=(1-q.y)*h/2
 el.hidden=true
 if(lift<.5||Math.abs(q.z)>1||q.x< -1||q.x>1||y<16||y>h-118||lift>.94&&![0,4,6,10,11,12].includes(i))continue
 let len=el.textContent.length*(w<600?7.1:8.9)+8
 for(let [dx,dy] of [[11,-10],[-len-11,-10],[11,-32],[-len-11,7]]){
 let l=x+dx,t=y+dy
 if(l<6||l+len>w-4||t<5||t+21>h-100||box.some(([a,b,c,d])=>l<c&&l+len>a&&t<d&&t+23>b))continue
 box.push([l,t,l+len,t+23]);el.hidden=false;el.style.transform='translate('+l+'px,'+t+'px)';break}}
 done.geometry.setDrawRange(0,6*Math.floor(live*1400/total))}
 return {orient,anchor,project,root}
}