import fs from 'node:fs'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
import * as icons from 'simple-icons'
import subset from 'subset-font'

const read=path=>JSON.parse(fs.readFileSync(path))
const c=read('profile/config.json')
const path='profile/data/github.json'
const cache=fs.existsSync(path)?read(path):null
const sample=cache?.username!==c.username
const range=n=>Array.from({length:n},(_,i)=>i)
const repeat=(n,fn)=>range(n).map(fn).join('')
const days=range(365).map(i=>[new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10),
  i%47<9?1+i%6:(i*37%17)<8?0:i%8])
const d=sample?{days,total:days.reduce((s,a)=>s+a[1],0),commits:324,prs:21,issues:8,stars:46,repos:18,followers:35,
  languages:{Python:54,JavaScript:23,HTML:12,CSS:8,Shell:3}}:cache
const font=fs.readFileSync('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2')
const photo=sharp(c.photo)
const {width,height}=await photo.metadata()
const [left,top,size]=c.crop.map(v=>Math.round(v*Math.min(width,height)))
const pixels=await photo.extract({left,top,width:size,height:size}).resize(40,40).removeAlpha().raw().toBuffer()
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 '
const patterns=[
 'ehhhvhh','uhhuhhu','fgggggf','uhhhhhu','vggug gv','vgguggg','fggnhhf','hhhvhhh','e44444e','72222ic',
 'hikokih','ggggggv','hrllhhh','hpljhhh','ehhhhhe','uhhuggg','ehhhlid','uhhukih','fgg e11u','v444444',
 'hhhhhhe','hhhhha4','hhhlllh','hha4ahh','hha4444','v1248gv','ehjlphe','4c4444e','eh1248v','u11e11u',
 '26aiv22','vggu11u','eggu hhe','v124888','ehhehhe','ehhf11e','0000000'
].map(p=>p.replaceAll(' ',''))
const rows=[]
fs.mkdirSync('profile/cards',{recursive:true})
const css=`
@media (prefers-reduced-motion:no-preference){
.a{transform-box:fill-box;transform-origin:center;animation:pop 12s infinite both;animation-delay:var(--d)}
.flip{animation-name:flip}.drop{animation-name:drop}.line{animation-name:line;transform-origin:top}
.lit{animation-name:lit}.run{animation-name:run}
}
@keyframes pop{0%,96%,100%{opacity:0;transform:scale(.2)}3%{transform:scale(1.12)}5%,92%{opacity:1;transform:scale(1)}}
@keyframes flip{0%,96%,100%{transform:rotateY(90deg)}5%,92%{transform:rotateY(0)}}
@keyframes drop{0%,96%,100%{opacity:0;transform:translateY(-22px)}4%,92%{opacity:1;transform:none}}
@keyframes line{0%,94%,100%{transform:scaleY(0)}9%,91%{transform:scaleY(1)}}
@keyframes lit{0%,94%,100%{opacity:0}4%,13%,91%{opacity:1;filter:brightness(1)}10%{filter:brightness(1.65)}}
@keyframes run{0%,90%,100%{opacity:0}3%,87%{opacity:1}}
`
for(const mode of ['light','dark']){
 const dark=mode==='dark'
 const [bg,border,ink,muted,...q]=(dark?
 '140A0B 2E1A1C FBF3EC A98F8B 24100F 5A0D12 9A1218 E1141A FF5A5E':
 'FBF3EC EAD3CC 1E0B0C 7A5E5A F1E2DD F7C6BF F08A80 E1141A 9A0B10').split(' ').map(v=>'#'+v)
 const red=dark?q[4]:q[3]
 let chars=''
 const anim=(ms,type='')=>`class="a ${type}" style="--d:${Math.round(ms)}ms"`
 const group=(body,ms,type)=>`<g ${anim(ms,type)}>${body}</g>`
 const box=(x,y,w,h=w,color=q[0],r=3,attr='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" ${attr}/>`
 function label(x,y,s,n=24,color=ink,align='start',limit=1200){
   chars+=s
   return `<text x="${x}" y="${y}" font-size="${Math.min(n,Math.floor(limit/(.61*String(s).length)))}" fill="${color}" text-anchor="${align}">${esc(s)}</text>`
 }
 const title=s=>box(36,33,16,16,red)+label(68,51,s,28)
 function logo(name,x,y,n){
   const key=({Email:'gmail',YOLOv8:'ultralytics'})[name]||name.toLowerCase().replace(/[^a-z0-9]/g,'')
   const icon=icons['si'+key[0].toUpperCase()+key.slice(1)]
   const fallback=name==='LinkedIn'?'M4 9v11M4 4v1M10 20V9m0 5q0-5 5-5t5 5v6':'M8 5h8q4 0 5 6l1 8-6-4H8l-6 4 1-8q1-6 5-6M6 10h5M8.5 7.5v5M16 9h1M18 12h1'
   return `<svg x="${x}" y="${y}" width="${n}" height="${n}" viewBox="0 0 24 24"><path ${icon?`fill="${red}" d="${icon.path}"`:`fill="none" stroke="${red}" stroke-width="2" d="${fallback}"`}/></svg>`
 }
 async function card(id,w,h,body,alt,url='',data=false){
   if(data&&sample){
     body+=label(w-30,50,'Sample data',19,red,'end')
     alt+=' (Sample data)'
   }
   const bytes=await subset(font,[...new Set(chars)].join(''),{targetFormat:'woff2'})
   chars=''
   const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<title>${esc(alt)}</title><style>@font-face{font-family:JB;src:url(data:font/woff2;base64,${bytes.toString('base64')}) format('woff2')}text{font-family:JB,monospace}${css}</style>
${box(1,1,w-2,h-2,bg,22,`stroke="${border}" stroke-width="2"`)}${body}</svg>`
   fs.writeFileSync('profile/cards/'+id+'-'+mode+'.svg',svg)
   if(!dark) rows.push({id,alt,url,width:w===1280?100:w===630?49:23})
 }
 const portrait=repeat(1600,i=>{
   const x=i%40,y=Math.floor(i/40),[r,g,b]=pixels.subarray(i*3,i*3+3)
   const empty=(b>g+6||b>105&&r>215&&b>g*.78)&&(x<9||x>30||y<11||y>33)
   const light=Math.max(0,Math.min(6,Math.round((.3*r+.6*g+.1*b-24)/34)))
   const shades=dark?['#570D12','#760F15',q[2],q[3],q[4],'#FF908D','#FFD1CB']:
     [q[4],'#C40F16',q[3],'#EC5353',q[2],q[1],bg]
   return box(31+x*9,31+y*9,7.8,7.8,empty?q[0]:shades[light],1.6,anim((x+y)*14))
 })
 const name=c.name.toUpperCase()
 const pitch=Math.min(24,Math.floor(810/(name.length*6-1)))
 const cols=Math.floor(810/pitch)
 const grid=repeat(cols*7,i=>{
   const x=i%cols,y=Math.floor(i/cols)
   const p=patterns[alphabet.indexOf(name[Math.floor(x/6)])]
   const on=x%6<5&&p&&(parseInt(p[y],32)&(16>>(x%6)))
   const tile=(color,a)=>box(432+x*pitch,65+y*pitch,pitch-3,pitch-3,color,3,a)
   return tile(q[(i*73%101)<24?1+i%2:0],anim(x*9+y*18))+(on?tile(red,anim(460+x*1100/cols,'lit')):'')
 })
 await card('header',1280,420,portrait+grid+group(label(432,303,c.role,38,ink,'start',810)+label(432,356,c.location,27,muted),650,'drop'),[c.fullName,c.role,c.location].join(' - '))
 await card('about',1280,106+c.about.length*66,title('git log --graph')+
 box(51,107,4,(c.about.length-1)*66,q[2],1,anim(0,'line'))+
 c.about.map(([msg,date],i)=>{
   const y=116+i*66
   const hash=createHash('sha1').update(msg).digest('hex').slice(0,7)
   return group(box(43,y-18,20,20,i?q[2]:red)+label(88,y,hash,24,red)+
    (i?'':label(209,y,'(HEAD -> main)',21,red))+label(i?209:402,y,msg,24,ink,'start',i?824:630)+label(1240,y,date,22,muted,'end'),i*300)
 }).join(''),c.about.map(a=>a.join(' - ')).join(', '))
 await card('stack',1280,98+Math.ceil(c.stack.length/8)*150,title('Toolkit')+c.stack.map((tool,i)=>{
   const x=35+i%8*153,y=80+Math.floor(i/8)*150
   return group(box(x,y,138,138,q[0],12)+logo(tool,x+41,y+20,56)+label(x+69,y+113,tool,22,ink,'middle',126),i*92,'flip')
 }).join(''),c.stack.join(', '))

 const stats={Commits:d.commits,PRs:d.prs,Issues:d.issues,Stars:d.stars,Repos:d.repos}
 const max=Math.log1p(Math.max(1,...Object.values(stats)))
 await card('stats',630,424,title('GitHub activity')+Object.entries(stats).map(([key,value],i)=>{
   const x=79+i*118,n=Math.ceil(10*Math.log1p(value)/max)
   return repeat(n*4,k=>box(x-37+k%4*19,295-Math.floor(k/4)*19,16,16,q[2+Math.floor(k/16)],3,anim(i*105+k*22,'drop')))+
   label(x,302-n*19,value,25,ink,'middle',106)+label(x,348,key,22,muted,'middle')
 }).join('')+label(315,395,'12 months / public stars & repos / '+d.followers+' followers',19,muted,'middle',570),
 Object.entries(stats).join(' / ')+' / Followers '+d.followers,'',true)

 const langs=Object.entries(d.languages).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1])
 const total=langs.reduce((s,a)=>s+a[1],0)
 if(langs.length>6) langs.push(['Other',langs.splice(5).reduce((s,a)=>s+a[1],0)])
 const colors=[red,q[2],q[1],ink,muted,dark?q[3]:q[4]]
 let bytes=0,last=0
 const legend=langs.map(([lang,count],i)=>{
   bytes+=count
   const end=Math.round(bytes*100/total),y=121+i*47
   const squares=repeat(end-last,k=>{
     const j=last+k
     return box(34+j%10*27,90+Math.floor(j/10)*27,23,23,colors[i],4,anim(j*15))
   })
   const entry=box(325,y-18,18,18,colors[i])+label(356,y,lang,22,ink,'start',166)+label(598,y,end-last+'%',22,muted,'end')
   last=end
   return squares+entry
 }).join('')
 await card('languages',630,424,title('Languages')+(legend||label(40,210,'No language data'))+
 label(34,395,'1 square = 1% of code bytes / forks excluded',20,muted,'start',560),langs.map(a=>a[0]).join(', ')||'Languages','',true)

 const calendar=d.days
 let best=[],current=[],run=[]
 calendar.forEach(([,count],i)=>{
   if(count){
     run.push(i)
     if(run.length>best.length) best=run
   }else if(i!==calendar.length-1) run=[]
 })
 current=run
 const date=i=>calendar[i][0]
 const dates=a=>a.length?date(a[0])+' / '+date(a.at(-1)):'No active days'
 const offset=new Date(date(0)).getUTCDay()
 const peak=Math.max(1,...calendar.map(a=>a[1]))
 let month=''
 const heat=calendar.map(([day,n],i)=>{
   const j=i+offset,x=35+Math.floor(j/7)*16,y=132+j%7*16
   const rank=n?Math.ceil(Math.sqrt(n/peak)*4):0
   const k=i-best[0]
   let caption=''
   if(day.slice(5,7)!==month&&calendar.length-i>19&&j%7===0){
     month=day.slice(5,7)
     caption=label(x,111,new Date(day).toLocaleString('en',{month:'short',timeZone:'UTC'}),17,muted)
   }
   return caption+box(x,y,13,13,q[rank],2,anim(j*3))+
     (k>=0&&k<best.length?box(x,y,13,13,ink,2,anim(1400+1450*k/best.length,'run')):'')
 }).join('')
 const measures=[['Contributions',d.total,[0,calendar.length-1]],['Current streak',current.length,current],['Longest streak',best.length,best]]
 await card('streak',1280,330,title('Contribution calendar')+heat+
 label(35,288,'Less',18,muted)+repeat(5,i=>box(92+i*21,273,16,16,q[i]))+label(205,288,'More',18,muted)+box(316,273,16,16,ink)+label(346,288,'Longest streak',18,muted)+
 measures.map(([key,n,a],i)=>label(937,93+i*86,key,22)+label(1242,93+i*86,n,28,red,'end')+label(937,124+i*86,dates(a),20,muted)).join(''),
 measures.map(([key,n,a])=>key+' '+n+' '+dates(a)).join(', '),'',true)

 await card('projects',1280,86,title('Selected projects')+repeat(19,i=>box(813+i*22,34,16,16,q[1+i%4],3,anim(i*59))),'Selected projects')
 for(const [i,p] of c.projects.entries()){
   const lines=['']
   for(const word of p.description.split(' ')){
     if(lines.at(-1).length+word.length>39) lines.push('')
     lines[lines.length-1]=(lines.at(-1)+' '+word).trim()
   }
   let x=33
   const tags=p.tags.map((tag,k)=>{
     const w=tag.length*12+26
     const chip=group(box(x,211,w,36,q[0],6)+label(x+13,236,tag,19),450+k*180)
     x+=w+12
     return chip
   }).join('')
   await card('project-'+(i+1),630,275,group(title(p.name)+repeat(4,k=>box(568+k%2*15,27+Math.floor(k/2)*15,12,12,q[k+1],2,anim(130*k))),0)+
     lines.map((line,k)=>label(33,95+k*30,line,23,muted)).join('')+
     box(33,173,15,15,({Python:'#3776AB',JavaScript:'#C99A09','Jupyter Notebook':'#E47B31'})[p.language]||red,7.5)+label(60,188,p.language,21)+tags,
     p.name+' - '+p.description+' '+p.language,p.url)
 }
 for(const [i,[name,url]] of Object.entries(c.links).entries()){
   await card('link-'+i,300,88,group(logo(name,32,24,40)+label(94,54,name,28,ink,'start',182),i*170,'flip'),name,url)
 }
 await card('footer',1280,108,label(34,62,'$ git push origin main',24)+
 repeat(27,i=>box(391+i*19,46,15,15,q[0])+box(391+i*19,46,15,15,red,3,anim(i*53)))+
 group(label(1244,62,'Everything up-to-date',23,red,'end'),1550,'drop'),'git push origin main - Everything up-to-date')
}
const groups=[]
for(const row of rows){
 if(!groups.length||groups.at(-1).length>=Math.floor(100/groups.at(-1)[0].width)||groups.at(-1)[0].width!==row.width) groups.push([])
 groups.at(-1).push(row)
}
function markup(theme){
 return groups.map(items=>'<p align="center">'+items.map(({id,alt,url,width})=>{
   const base=(theme?'':'profile/')+'cards/'+id+'-'
   const source=theme?'':`<source media="(prefers-color-scheme: dark)" srcset="${base}dark.svg">`
   const picture=`<picture>${source}<img src="${base}${theme||'light'}.svg" width="${width}%" alt="${esc(alt)}"></picture>`
   return url?`<a href="${esc(url)}">${picture}</a>`:picture
 }).join(' ')+'</p>').join('\n\n')
}
const extras=Object.entries({...c.extras,'Original profile':'README.original.md'}).map(([name,url])=>`<a href="${esc(url)}">${esc(name)}</a>`).join(' · ')
fs.writeFileSync('README.md',markup()+'\n\n<p align="center">'+extras+'</p>\n')
fs.writeFileSync('profile/preview.html',`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(c.fullName)} | Preview</title>
<style>body{margin:0;font:16px system-ui}section{padding:24px 12px}main{max-width:830px;margin:auto}img{vertical-align:middle}#dark{background:#0d1117;color:white}a{color:inherit}p{margin:14px 0}</style>
${['light','dark'].map(t=>`<section id="${t}"><main><a href="#light">Light</a> / <a href="#dark">Dark</a>${markup(t)}<p align="center">${extras.replace('README.original.md','data:text/plain;charset=utf-8,'+encodeURIComponent(fs.readFileSync('README.original.md','utf8'))).replace('<a href="data:', '<a download="README.original.md" href="data:')}</p></main></section>`).join('')}`)
