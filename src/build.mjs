// Run "node src/build.mjs" to render the included data. See SETUP.md for live mode.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {artCSS, portrait, lettering, icon, githubMark} from './art.mjs';
import {calendar, fetchProfile, monthYear} from './github.mjs';

const root = new URL('../',import.meta.url);
const json = file => JSON.parse(readFileSync(new URL(file,root),'utf8'));
const cfg = json('profile.json');
const live = process.argv.includes('--live');
const data = live ? await fetchProfile(cfg,process.env.GITHUB_TOKEN) : json('src/snapshot.json');
const projects = data.projects || cfg.projects;
const stats = calendar(data);
const url = 'https://github.com/'+encodeURIComponent(cfg.username);
const white='#f7edef', light='#ccb9b9', muted='#b09596', red='#f21624', bright='#ff3341';
const esc = val => String(val).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const seq = (count,cb)=>Array.from({length:count},(_,i)=>cb(i)).join('');
const limit = (s,n)=>s.length<=n?s:s.slice(0,n-1)+'…';
const num = n=>Number(n).toLocaleString('en-US');
const compact = n=>new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1}).format(n);
const round = n=>+n.toFixed(2);
const dayCount = n=>num(n)+(n===1?' day':' days');
const dayMonth = iso=>new Date(iso).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const slug = name => String(name).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const label = (x,y,val,size=14,color=light,bold=false,anchor='start',extra='')=>
  `<text x="${round(x)}" y="${round(y)}" font-size="${size}" fill="${color}" text-anchor="${anchor}"${bold?` font-weight="bold" stroke="${color}" stroke-width=".55"`:''} ${extra}>${esc(val)}</text>`;
const box = (x,y,w,h,c,r=2,extra='') =>
  `<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" rx="${r}" fill="${c}" ${extra}/>`;
const move = (x,y,body,scale=1)=>`<g transform="translate(${round(x)} ${round(y)}) scale(${scale})">${body}</g>`;
const anim = (name,delay,body) => `<g class="${name}" style="animation-delay:${round(delay)}s">${body}</g>`;
const heading = (name,cmd='',x=30,y=41) =>
  box(x,y-12,12,12,red,2.4,'class="beacon"') + label(x+22,y,name,18,white,true)
  + (cmd ? label(x+35+name.length*10.8,y,cmd,14,light) : '');
const css = `
text {font-family:"JetBrains Mono","DejaVu Sans Mono",Consolas,monospace;stroke-linejoin:round}
@keyframes pulse {0%,65%,100%{opacity:1}80%{opacity:.38}}
@keyframes focus {0%,65%,100%{opacity:1}79%{opacity:.52}}
@keyframes flip {0%,70%,100%{transform:scaleX(1)}77%{transform:scaleX(.03)}}
@keyframes draw {0%,67%,100%{opacity:1;transform:scaleY(1)}75%{opacity:.18;transform:scaleY(.04)}}
@keyframes tile {0%,64%,100%{opacity:1;transform:scale(1)}75%{opacity:.15;transform:scale(.52)}}
@keyframes push {0%,60%,100%{opacity:1}65%,77%{opacity:.14}79%{opacity:1}}
@keyframes tick {0%,70%,100%{fill:#67020e}80%{fill:#ff5360}90%{fill:#d10617}}
.beacon{animation:pulse 3s ease-in-out infinite}
.focus{animation:focus 7s ease-in-out infinite}
.flip,.draw,.tile{transform-box:fill-box;transform-origin:center}
.flip{animation:flip 6s ease-in-out infinite}
.draw{transform-origin:center bottom;animation:draw 7s ease-in-out infinite}
.tile{animation:tile 7s ease-in-out infinite}
.push{animation:push 6s linear infinite}
.tick{animation:tick 2.4s linear infinite}
`;

const files = new Map();
function panel(id,title,width,height,body,extra='') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title">
<title id="title">${esc(title)}</title>
<style>${css}${extra}
@media (prefers-reduced-motion:reduce) { * {animation:none!important} }
</style>
${box(.5,.5,width-1,height-1,'#0c0508',15,'stroke="#2b0b12"')}
${body}
</svg>\n`;
  files.set('assets/'+id+'.svg',svg);
}

function banner(small) {
  const w=small?520:880, h=small?188:296;
  const picture = move(small?15:24,small?16:20,portrait(json('src/portrait.json')),small?.65:1.066);
  const x=small?192:318;
  panel(small?'hero-sm':'hero',cfg.name+' • '+cfg.role,w,h,picture+
    lettering(cfg.name,x,small?77:124,small?311:532)+
    label(x,small?134:203,limit(cfg.role,small?30:49),small?16:17,white,true),artCSS);
}

function about(small) {
  const rows = data.recent.map(([id,repo,date],i)=>[id,i?'worked on ':'working on ',repo,date]);
  rows.push(['6d47461','made ',num(data.total)+' contributions in the last year',data.through.slice(0,4)]);
  if (stats.longest) rows.push(['390c3d','kept a ',stats.longest+' day streak going',monthYear(stats.best.at(-1))]);
  rows.push(['c53d824','init: ',cfg.role,'since '+data.since]);
  // The final three short IDs are decorative labels from the reference.
  const w=small?520:880, top=small?78:86, pitch=small?54:36.7;
  const x=small?28:42, tx=small?52:71;
  let body = heading('about','git log --graph',small?22:30) + box(x-1,top,2,(rows.length-1)*pitch,red);
  rows.forEach(([id,verb,value,date],i)=>{
    const y=top+i*pitch;
    const head=i===0 && data.recent.length>0 ? '(HEAD → '+limit(data.branch||'main',14)+') ' : '';
    const text=limit(verb+value,(small?46:65)-(small?0:head.length));
    body+=anim('focus',i*.11,
      box(x-7,y-7,14,14,i?red:'#0c0508',3,i?'':'stroke="#ff1528" stroke-width="2.6"')+
      label(tx,y+5,id,14,light)+
      label(tx+69,y+5,head,14,bright,true)+
      label(small?tx:tx+69+head.length*8.5,small?y+27:y+5,text,small?15:14.5,white,true)+
      label(w-(small?22:30),y+5,date,small?13:12,muted,false,'end'));
  });
  panel(small?'about-sm':'about','About • '+rows.map(r=>r[1]+r[2]).join(' • '),w,
    Math.ceil(top+(rows.length-1)*pitch+(small?51:37)),body);
}

function stack(small) {
  const cols=small?4:8, x=small?22:34, pitch=small?121:102;
  let body = heading('stack','ls ~/stack | wc -l  '+cfg.stack.length,small?22:30,44);
  cfg.stack.forEach((name,i)=>{
    const width=small?111:94;
    body+=move(x+i%cols*pitch,63+Math.floor(i/cols)*100,
      anim('flip',i*.15,box(0,0,width,90,'#17080c',10)+
      move(width/2-18,14,icon(name))+
      label(width/2,74,limit(name,12),name.length>10?11:13,white,true,'middle')));
  });
  panel(small?'stack-sm':'stack','Stack • '+cfg.stack.join(', '),small?520:880,
    80+Math.ceil(cfg.stack.length/cols)*100,body);
}

function charts(small) {
  const names=['commits','PRs','issues','stars','repos'];
  const max=Math.log1p(Math.max(...data.counters,1));
  let body=heading('stats','log scale',small?22:30,45);
  data.counters.forEach((value,i)=>{
    const x=60+i*(small?99:96), n=value?Math.max(1,Math.round(12*Math.log1p(value)/max)):0;
    const bars=seq(n,j=>box(x-30,212-j*10.75,60,9.8,j===n-1?'#f14b58':j<4?'#a00010':'#d50014'));
    body+=anim('draw',i*.13,bars)+label(x,214-n*10.75,compact(value),18,white,true,'middle')
      +label(x,251,names[i],small?15:14,light,false,'middle');
  });
  const x=small?28:542,y=small?256:0;
  body+=heading('languages','',x,45+y);
  const colors=['#db0d1a','#ebe5de','#ed6b6e','#9a0012'];
  let j=0;
  data.languages.forEach(([lang,n],i)=>{
    const color=colors[i], pitch=small?21:16.8;
    for(let a=0;a<n;a++,j++) {
      const px=x+(j%10)*pitch, py=y+65+Math.floor(j/10)*pitch;
      body+=anim('tile',.013*j,box(px,py,pitch-1.7,pitch-1.7,color));
    }
    const lx=x+(small?237:184), ly=y+80+i*(small?38:28.6);
    body+=box(lx,ly-11,11,11,color) + label(lx+18,ly,limit(lang,small?13:11),small?16:12,white,true)
       +label(small?492:857,ly,n+'%',small?16:12,light,false,'end');
  });
  if(!data.languages.length) body+=label(x,y+94,'No language data yet.');
  const title=names.map((v,i)=>num(data.counters[i])+' '+v).join(', ')+' • '+
    data.languages.map(d=>d[0]+' '+d[1]+'%').join(', ');
  panel(small?'stats-sm':'stats',title,small?520:880,small?552:276,body);
}

function streak(small) {
  let body=heading('streak','',small?22:30);
  const columns=Math.ceil(stats.days.length/7), step=(small?448:624)/columns;
  const left=small?52:65, top=small?91:97;
  let month='', prev=-10;
  stats.days.forEach(({key,value},i)=>{
    const col=Math.floor(i/7), row=i%7, x=left+col*step,y=top+row*step;
    const name=monthYear(key).slice(0,3);
    if (month!==name) {
      if ((i || new Date(key).getUTCDate()<10) && col-prev>=3 && col<columns-1.5) {
        body+=label(x,top-14,name,small?11:12,light);
        prev=col;
      }
      month=name;
    }
    const color=['#1d090f','#55000c','#8b0010','#d60013','#f14b58'][value];
    const stroke=stats.best.includes(key)?'stroke="#ffe4e2" stroke-width="1"':
      i===stats.days.length-1?'stroke="#ff4755" stroke-width="1.3"':'';
    const tile=box(x,y,step-1.6,step-1.6,color,value||stroke?1.7:.3,stroke);
    body+=value ? anim('tile',col*.03,tile) : tile;
  });
  ['Mon','Wed','Fri'].forEach((n,i)=>{
    body+=label(left-8,top+(2*i+1.85)*step,n,small?11:12,light,false,'end');
  });
  const range=stats.best.length>1?dayMonth(stats.best[0])+' - '+dayMonth(stats.best.at(-1)):
    stats.best.length?dayMonth(stats.best[0]):'';
  const metrics=[[num(data.total),'in the last year'],[dayCount(stats.current),'current streak'],
    [dayCount(stats.longest),'longest streak']];
  metrics.forEach(([count,cap],i)=>{
    const x=small?22+i*161:720,y=small?199:47+59*i;
    body+=label(x,y,count,18,i?white:red,!!i)+label(x,y+16,cap,small?13:11,muted);
    if(i===2) body+=label(x,y+31,range,small?12:11,muted);
  });
  panel(small?'streak-sm':'streak',num(data.total)+' contributions • Current streak '+dayCount(stats.current)+
    ' • Longest streak '+dayCount(stats.longest)+' '+range,small?520:880,small?253:216,body);
}

function wrap(text,cols,lines) {
  const words = text.trim().split(/\s+/), out=[];
  let row='';
  for (const word of words) {
    if ((row+' '+word).trim().length>cols && row) {out.push(row); row='';}
    row=(row+' '+limit(word,cols)).trim();
  }
  if(row) out.push(row);
  if(out.length>lines) out[lines-1]=out[lines-1].slice(0,cols-1).trimEnd()+'…';
  return out.slice(0,lines);
}
const book = '<path d="M13 1H3a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h10V1ZM1 15a2 2 0 0 0 2 2h1m6 0h3v-4M5 15v5l2-1.5L9 20v-5" fill="none" stroke="#cebbbb" stroke-width="1.45" stroke-linejoin="round"/>';
const star = '<path fill="#f6eaed" d="M6 0 7.7 4.2 12 4.5 8.7 7.4 9.8 12 6 9.5 2.2 12 3.3 7.4 0 4.5 4.3 4.2Z"/>';
function project(p,i,small) {
  const w=small?288:432, h=small?226:164, x=small?17:25;
  const name=limit(p.name,small?19:20), chars=small?23:44;
  const description=wrap(p.description||'No description yet.',chars,small?3:2);
  let body=move(x+1,small?17:25,book)+
    label(x+26,small?33:40,name,small?(name.length>17?18:20):18,bright,true)+
    label(small?x:Math.min(290,x+40+name.length*10.85),small?59:40,'Public',small?16:12,light);
  body+=seq(4,j=>box(w-(small?64:73)+j*12,small?49:30,9.4,9.4,'#8e0010',1.8,
    `class="tick" style="animation-delay:-${round(j*.22+i*.27)}s"`));
  body+=description.map((line,n)=>label(x,small?94+n*24:75+n*21,line,small?18:13.5,light)).join('');
  const bottom=h-(small?22:26), lang=limit(p.language,small?12:19);
  const sx=small?211:x+35+lang.length*8.25;
  body+=`<circle cx="${x+5.5}" cy="${bottom-5}" r="5.6" fill="${red}"/>`
    +label(x+18,bottom,lang,small?17:13.5,white,true)
    +move(sx,bottom-10,star)+label(sx+18,bottom,compact(p.stars),small?17:13.5,white,true);
  panel('repo-'+slug(p.name)+(small?'-sm':''),p.name+' • '+p.description+' • '+p.language+' ★ '+p.stars,w,h,body);
}

function footer(small) {
  const x=small?22:30,y=small?23:0,n=small?35:46;
  const status='Writing objects: 100% ('+data.total+'/'+data.total+'), done.';
  const body = label(x,45,'$',18,red,true)+label(x+20,45,'git push origin main',18,white,true)+
    label(x,73,status,small?16:15,light)+
    seq(n,i=>anim('push',i*.032,box(x+i*13.7,91,12.1,12,i>=n*.78?'#f04d5b':'#df0011',1.8)))+
    label(small?x:673,101+y,'Everything up-to-date',small?14:12.5,bright);
  panel(small?'push-sm':'push','git push origin main • '+status+' Everything up-to-date',small?520:880,small?147:137,body);
}

for (const small of [false,true]) {
  banner(small);
  about(small);
  stack(small);
  charts(small);
  streak(small);
  panel(small?'projects-sm':'projects','Projects',small?520:880,64,heading('projects','gh repo list',small?22:30,38));
  projects.forEach((p,i)=>project(p,i,small));
  footer(small);
}
panel('github','GitHub',211,64,move(60,19,githubMark,.93)+label(93,37,'GitHub',16,white,true)
  +seq(7,i=>box(94+i*7,44,5,2.8,red,.4,`class="tick" style="animation-delay:-${i*.11}s"`)));

// GitHub renders local SVG files as images. Keep the actual links in the README.
function picture(name,alt,width='100%') {
  return `<picture><source media="(max-width: 600px)" srcset="./assets/${name}-sm.svg"><img src="./assets/${name}.svg" width="${width}" alt="${esc(alt)}"></picture>`;
}
const section = content=>'<p align="center">\n  '+content+'\n</p>';
const link = (dest,content)=>`<a href="${dest}">${content}</a>`;
const sections=[
  picture('hero',cfg.name+' — '+cfg.role),
  picture('about','About '+cfg.username+' and recent projects'),
  picture('stack',cfg.stack.join(' · ')),
  picture('stats','Commits, pull requests, issues, stars, repositories and language breakdown'),
  picture('streak','Contribution calendar and streaks'),
  link(url+'?tab=repositories',picture('projects','Browse projects'))
];
for(let i=0;i<projects.length;i+=2) {
  const row = projects.slice(i,i+2).map(p=>
    link(url+'/'+encodeURIComponent(p.name),picture('repo-'+slug(p.name),p.name+' — '+p.description,'49%')));
  sections.push(row.join('\n  '));
}
sections.push(link(url,`<img src="./assets/github.svg" width="24%" alt="Visit ${esc(cfg.username)} on GitHub">`));
sections.push(picture('push','git push origin main — Everything up-to-date'));
const readme=sections.map(section).join('\n\n')+'\n';
mkdirSync(new URL('assets/',root),{recursive:true});
for(const [file,svg] of files) writeFileSync(new URL(file,root),svg);
if (process.argv.includes('--readme')) writeFileSync(new URL('README.md',root),readme);
console.log('Built '+files.size+' SVGs from '+(live?'GitHub':'the offline snapshot')+'.');
