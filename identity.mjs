import sharp from 'sharp'
import fs from 'node:fs'
const dir='public/tracker/'
const symbol='<path fill="#ffdb88" d="M32 3Q34 23 37 22L47 15L40 25Q40 27 60 29Q40 31 40 33L47 43L37 36Q34 36 32 61Q30 36 27 36L17 43L24 33Q24 31 4 29Q24 27 24 25L17 15L27 22Q30 23 32 3Z"/><path fill="#fffbed" d="M32 16L34 27L44 29L34 31L32 44L30 31L20 29L30 27Z"/>'
const icon='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512"><rect width="64" height="64" rx="14" fill="#101831"/>'+symbol+'</svg>'
fs.writeFileSync(dir+'star.svg',icon)
for(let size of [32,180,192,512]){
 let data=Buffer.from(size===32?icon:icon.replace('rx="14"','rx="0"'))
 await sharp(data).resize(size).png().toFile(dir+'star-'+size+'.png')}
let png=fs.readFileSync(dir+'star-32.png'),header=Buffer.alloc(22)
header.set([0,0,1,0,1,0,32,32,0,0,1,0,32,0]);header.writeUInt32LE(png.length,14);header.writeUInt32LE(22,18)
fs.writeFileSync('public/favicon.ico',Buffer.concat([header,png]))
let seed=101
function rand(){return (seed=seed*16807%2147483647)/2147483647}
let stars='',hills=''
for(let i=0;i<530;i++){
 let x=rand()*1200,y=rand()*398,r=rand()**4*1.7+.3
 stars+='<circle fill="#fff2cf" cx="'+x+'" cy="'+y+'" r="'+r+'" opacity="'+((1-y/450)*(.38+.62*rand()))+'"/>'}
for(let [j,color] of ['#b76753','#814153','#482943','#16162a'].entries()){
 let d='M0 630'
 for(let x=0;x<=1200;x+=3){
 let y=j===3?562-x*.076+Math.sin(x*.007)*6:384+j*49+Math.sin(x*.011+j)*26+Math.sin(x*.024+j*2)*9+rand()*4
 d+='L'+x+' '+y}
 hills+='<path fill="'+color+'" d="'+d+'L1200 630Z"/>'}
function magus(x,y,s,t){
 return `<g transform="translate(${x} ${y}) scale(${s})" fill="#151426">
 <path d="M-52-66Q-63-54-70-24L-75-19Q-72-16-68-22L-47-57M-48-73Q-25-78-20-88Q-11-100 5-92L29-73Q49-62 58-95L67-116L64-126L73-121Q81-123 85-117L96-111L94-105Q89-103 80-107Q74-103 73-91Q66-37 31-45Q10-39-8-43L-34-48Q-59-43-48-73Z"/>
 <path d="M-45-57L-52-36L-62-24L-49 1H-39L-46-6L-53-23L-31-48M-32-56L-22-33L-30-1H-18L-23-5L-14-33L-19-51M21-51L28-32L46-7L44-2L57-3L36-34L33-55M33-50L25-27L18-5L28-5L25-9L42-47"/>
 <path d="M-16-136Q-23-129-25-116L-44-83L-18-91L-30-61Q-6-52 18-68L7-94L-1-111L23-99L31-103L9-116L1-135Z"/>
 <path d="M-15-133L-18-149Q-13-161 0-153L5-144L2-144L1-131Z"/>
 <path fill="none" stroke="#181528" stroke-width="1.7" d="M24-103Q62-84 88-111M26-102Q73-73 83-110"/>
 <path fill="none" stroke="#c58049" stroke-width="2" d="M-40-78Q-17-62 14-75M-17-147L0-151M-18-99L-8-125"/>
 <path d="M-18-130Q-44-123 -55-${124+t}Q-45-111-21-116Z"/>
 </g>`}
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs>
<linearGradient id="d" x2="0%" y2="100%"><stop stop-color="#070e24"/><stop offset=".35" stop-color="#222546"/><stop offset=".56" stop-color="#995168"/><stop offset=".77" stop-color="#ffbc66"/></linearGradient>
<radialGradient id="s"><stop stop-color="#fff7cf"/><stop offset=".11" stop-color="#fdc15f" stop-opacity=".52"/><stop offset="1" stop-color="#FF9939" stop-opacity="0"/></radialGradient></defs>
<rect width="1200" height="630" fill="url(#d)"/>${stars}<circle cx="600" cy="105" r="107" fill="url(#s)"/><g transform="translate(555.2 64.4) scale(1.4)">${symbol}</g>${hills}
${magus(405,537,.92,3)}${magus(584,516,1.03,-5)}${magus(779,503,.97,6)}</svg>`
// Reconstitute the bundled WOFF as SFNT for Pango, which may lack WOFF2 support.
import {inflateSync} from 'node:zlib'
const woff=fs.readFileSync('node_modules/@fontsource/im-fell-english/files/im-fell-english-latin-400-normal.woff')
let sfnt=Buffer.alloc(woff.readUInt32BE(16)),count=woff.readUInt16BE(12),off=12+count*16,k=Math.floor(Math.log2(count)),family='IM FELL English'
woff.copy(sfnt,0,4,8)
;[count,16<<k,k,count*16-(16<<k)].forEach((v,i)=>sfnt.writeUInt16BE(v,4+i*2))
for(let i=0;i<count;i++){
 let src=44+i*20,dst=12+i*16,pos=woff.readUInt32BE(src+4),size=woff.readUInt32BE(src+8),len=woff.readUInt32BE(src+12)
 let bytes=woff.subarray(pos,pos+size)
 if(size<len)bytes=inflateSync(bytes)
 woff.copy(sfnt,dst,src,src+4);woff.copy(sfnt,dst+4,src+16,src+20)
 sfnt.writeUInt32BE(off,dst+8);sfnt.writeUInt32BE(len,dst+12);bytes.copy(sfnt,off)
 if(woff.toString('ascii',src,src+4)==='name'){
 for(let j=0;j<bytes.readUInt16BE(2);j++){
 let p=6+12*j
 if(bytes.readUInt16BE(p)!==3||bytes.readUInt16BE(p+6)!==1)continue
 let a=bytes.readUInt16BE(4)+bytes.readUInt16BE(p+10)
 family=Buffer.from(bytes.subarray(a,a+bytes.readUInt16BE(p+8))).swap16().toString('utf16le');break
 }}
 off+=Math.ceil(len/4)*4
}
fs.writeFileSync('fell.ttf',sfnt)
let title=await sharp({text:{text:'The Journey of the Magi',font:family+', serif 96',fontfile:process.cwd()+'/fell.ttf',rgba:true}}).png().toBuffer()
fs.unlinkSync("fell.ttf")
let ink=await sharp(title).resize(820,111,{fit:'inside'}).tint('#fff1c4').ensureAlpha().linear([0,0,0,1],[255,240,203,0]).png().toBuffer({resolveWithObject:true})
await sharp(Buffer.from(svg)).composite([{input:ink.data,left:Math.floor((1200-ink.info.width)/2),top:192}]).jpeg({quality:92,mozjpeg:true}).toFile(dir+'journey.jpg')
