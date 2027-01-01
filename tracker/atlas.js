import {position,route,days,total,stages} from './route.js'
export function atlas(canvas,sample,water){
let ctx=canvas.getContext('2d'),paper=document.createElement('canvas'),P=paper.getContext('2d'),W=850,H=1350
paper.width=W;paper.height=H
let img=P.createImageData(W,H)
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let a=33.7-j/H*2.22,b=34.94+i/W*1.62,e=sample(a,b)
 let k=.42*(sample(a+.003,b-.003)-sample(a-.003,b+.003))+.18*(sample(a+.011,b-.011)-sample(a-.011,b+.011))
 let shade=30*Math.tanh(k/40)+Math.random()*12-6-8*Math.cos(e*.0628)**24
 img.data.set([213+shade,185+shade,137+shade,255],4*(j*W+i))}
P.putImageData(img,0,0)
for(let [name,lines] of Object.entries(water))for(let line of lines){
 P.beginPath()
 line.forEach(([b,a],i)=>P[i?'lineTo':'moveTo']((b-34.94)/1.62*W,(33.7-a)/2.22*H))
 P.strokeStyle='#386e76';P.lineWidth=3;P.stroke()
 if(name==='lakes'){P.fillStyle='#508088';P.fill()}}
let w,h,ratio,scale,xy
function paint(m,t){
 if(w!==innerWidth||h!==innerHeight){
 w=innerWidth;h=innerHeight;ratio=Math.min(devicePixelRatio,2)
 canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0)
 }
 scale=Math.min(w*1.1,h*.498)
 xy=([a,b])=>[w*.5+(b-35.75)*scale/1.62,h*.412+(32.61-a)*scale*H/W/2.22]
 let [x,y]=xy([33.7,34.94])
 ctx.fillStyle='#c4a570';ctx.fillRect(0,0,w,h)
 ctx.drawImage(paper,x,y,scale,scale*H/W)
 let wash=ctx.createLinearGradient(x,0,x+scale,0)
 for(let [v,c] of [[0,'#c4a570'],[.12,'#c4a57000'],[.88,'#c4a57000'],[1,'#c4a570']])wash.addColorStop(v,c)
 ctx.fillStyle=wash;ctx.fillRect(0,0,w,h)
 let topWash=ctx.createLinearGradient(0,y,0,y+scale*.12);topWash.addColorStop(0,'#c4a570');topWash.addColorStop(1,'#c4a57000');ctx.fillStyle=topWash;ctx.fillRect(0,0,w,h)
 let edge=ctx.createLinearGradient(0,0,0,h)
 for(let [v,c] of [[0,'#815627aa'],[.095,'#9c754500'],[.705,'#35221800'],[.825,'#20151cff'],[1,'#160e1c']])edge.addColorStop(v,c)
 ctx.fillStyle=edge;ctx.fillRect(0,0,w,h)
 ctx.lineJoin='round';ctx.lineCap='round'
 for(let past of [false,true]){
 ctx.beginPath()
 for(let p of route){if(past&&p.m>m)break;ctx.lineTo(...xy(p.p))}
 if(past)ctx.lineTo(...xy(position(m)))
 ctx.strokeStyle=past?'#8c2e1b':'#603e2a';ctx.lineWidth=past?2.25:1.4;ctx.setLineDash(past?[]:[2,4]);ctx.stroke()}
 ctx.setLineDash([])
 for(let i=0;i<days.length;i++){
 let [x,y]=xy(position(days[i]))
 ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fillStyle='#52281b';ctx.fill()
 if(![0,4,6,10,12].includes(i))continue
 ctx.font='italic '+Math.max(14,Math.min(w/24,h/31,23))+'px Fell';let left=i<6||(i===12&&x>116)
 ctx.textAlign=left?'right':'left';ctx.lineWidth=4;ctx.strokeStyle='#d2b589';ctx.fillStyle='#352014'
 let args=[stages[i][0],x+(left?-10:10),y+(i===12?8:i===10?-4:4)]
 ctx.strokeText(...args);ctx.fillText(...args)}
 let p=xy(position(m));ctx.beginPath();ctx.arc(...p,6+Math.sin(t*2),0,Math.PI*2);ctx.fillStyle='#fff3b7';ctx.fill();ctx.strokeStyle='#a24322';ctx.lineWidth=2;ctx.stroke()
}
return paint}