import './checks.mjs'
import {PNG} from 'pngjs'
import fs from 'node:fs'
import {build} from 'esbuild'
fs.mkdirSync('public/tracker',{recursive:true})
fs.copyFileSync('tracker/index.html','public/tracker/index.html')
fs.writeFileSync('public/_redirects','/ /tracker/ 302\n')
if(fs.existsSync('tracker/main.js'))await build({entryPoints:['tracker/main.js'],bundle:true,minify:true,format:'esm',outfile:'public/tracker/app.js'})
const rad=Math.PI/180
async function tile(z,x,y){
for(let i=0;i<3;i++)try{
let r=await fetch('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+z+'/'+x+'/'+y+'.png',{signal:AbortSignal.timeout(9000)})
if(!r.ok)throw Error(r.status)
return PNG.sync.read(Buffer.from(await r.arrayBuffer())).data
}catch(e){if(i===2)throw e}
}
async function dem(name,z,left,top,right,bottom,w,h){
let X=l=>(l+180)/360*2**z,Y=l=>(1-Math.asinh(Math.tan(l*rad))/Math.PI)/2*2**z
let tasks=[],tiles={}
for(let x=Math.floor(X(left));x<=X(right);x++)for(let y=Math.floor(Y(top));y<=Y(bottom);y++)tasks.push(async()=>tiles[x+','+y]=await tile(z,x,y))
await Promise.all(Array.from({length:6},async()=>{while(tasks.length)await tasks.shift()()}))
let data=new Int16Array(w*h)
for(let j=0;j<h;j++)for(let i=0;i<w;i++){
let u=X(left+(right-left)*i/(w-1)),v=Y(top+(bottom-top)*j/(h-1))
let t=tiles[Math.floor(u)+','+Math.floor(v)],p=4*((Math.floor(v*256)%256)*256+Math.floor(u*256)%256)
data[j*w+i]=t[p]*256+t[p+1]-32768
}
console.log(name,Math.min(...data.slice(0,60000)),Math.max(...data.slice(0,60000)))
let packed=Buffer.alloc(data.length*3),cursor=0,prev=0
for(let v of data){
let d=v-prev;prev=v
let u=(d<<1)^(d>>31)
while(u>127){packed[cursor++]=(u&127)|128;u>>>=7}
packed[cursor++]=u}
fs.writeFileSync('public/tracker/'+name+'.dem',packed.subarray(0,cursor))
}
await dem('levant',10,34.94,33.7,36.56,31.48,1024,1640)
await dem('judah',12,35.12,31.83,35.32,31.61,512,640)
await dem('east',7,29,36,42,29,1500,940)
for(let style of ['normal','italic'])fs.copyFileSync('node_modules/@fontsource/im-fell-english/files/im-fell-english-latin-400-'+style+'.woff2','public/tracker/'+style+'.woff2')
fs.copyFileSync('node_modules/@fontsource/im-fell-english/LICENSE','public/tracker/font-license.txt')
const water={}
for(let type of ['rivers_lake_centerlines','lakes']){
let res=await fetch('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_'+type+'.geojson')
if(!res.ok)throw Error('Hydrography '+res.status)
let lines=[]
function extract(arr){
 if(!arr?.length)return
 if(typeof arr[0][0]==='number'){
 if(arr.some(([x,y])=>x>34.9&&x<36.6&&y>31.4&&y<33.7))lines.push(arr);return}
 arr.forEach(extract)
}
for(let f of (await res.json()).features)if(f.geometry)extract(f.geometry.coordinates)
water[type]=lines
}
fs.writeFileSync('public/tracker/water.json',JSON.stringify(water))

import {route} from './tracker/route.js'
function side([x,y],[u,v],[a,b]){return (u-x)*(b-y)-(v-y)*(a-x)}
let crossings=0
for(let l of water.rivers_lake_centerlines)for(let i=1;i<l.length;i++){
let a=l[i-1],b=l[i]
for(let j=1;j<route.length;j++){
let c=route[j-1].p.slice().reverse(),d=route[j].p.slice().reverse()
if(side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0) {crossings++;if(a[1]>32 || b[1]>32)throw Error('Unexpected river crossing north of Jericho')}
}}
if(crossings!==1)throw Error('Expected a single mapped river crossing')


await import('./identity.mjs')
fs.writeFileSync('public/tracker/site.webmanifest',JSON.stringify({
 name:'The Journey of the Magi',short_name:'Magi',start_url:'/tracker/',scope:'/tracker/',display:'standalone',background_color:'#101627',theme_color:'#10162a',
 icons:[192,512].map(n=>({src:'star-'+n+'.png',sizes:n+'x'+n,type:'image/png'}))
}))
fs.writeFileSync('public/robots.txt','User-agent: *\nAllow: /\nSitemap: https://christmas.dalmo.ai/sitemap.xml\n')
fs.writeFileSync('public/sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://christmas.dalmo.ai/tracker/</loc></url></urlset>')
fs.writeFileSync('public/_headers','/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n/tracker/*.woff2\n  Cache-Control: public, max-age=604800\n')
