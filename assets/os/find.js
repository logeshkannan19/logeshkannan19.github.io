/* One index over everything on the site. Search, E.D.I.T.H. and the terminal all read from it. */
import Fuse from '../vendor/fuse.min.js';
import {own,data,$,$$,el,esc,icon,keep,tell,on} from './core.js';
import {apps,repos,uses} from './apps.js';
import {sound} from './sound.js';
const P=data.projects;
export const stops=[['home','Command centre','The desk in the middle'],['overview','Overview','The whole laboratory from above'],['bays','Armor gallery','Six suits, one for each project'],['projects','Project hologram','The scanned car beside the desk'],['lab','Workshop floor','The motorcycles'],['bench','Research laboratory','The engineering bench'],['garage','Garage','The car collection'],['vault','Document vault','The round door at the back']];
let list,fuse;
export function index(){if(list)return list;const a=(kind,title,text,app,arg,more='')=>({kind,title,text,app,arg,more});
  list=[...Object.values(apps).map(q=>a('Apps',q.name,q.hint,q.id,null,q.file)),...P.map(p=>a('Projects',p.name,p.line,'projects',p.id,[p.idea,p.problem,p.answer,p.inside,...p.details.flat(),...p.looks.flat(),...p.layers.flatMap(l=>l.facts.flat())].join(' '))),
    ...data.career.map(c=>a('Experience',c.place,`${c.role}, ${c.from_} to ${c.to}`,'career',c.id,c.head+' '+c.text)),...data.education.map((e,i)=>a('Education',e[0],`${e[1]} to ${e[2]}`,'career','edu'+i,'university school study degree')),
    ...data.skills.flatMap(g=>g[1].map(s=>a('Skills',s,g[0]+(uses(s).length?`, seen in ${uses(s).map(p=>p.name).join(', ')}`:''),'skills',s))),
    a('Documents','Resume','One page, built from the facts on this site','resume',null,'cv pdf download'),a('Documents','Certificates','None added yet','archives','Certificates','certifications'),...repos().map(r=>a('Documents',r.name,`Source code used in ${r.p.name}`,'laboratory','research','github repository')),
    a('Contact','Email',data.email,'contact',null,'mail message hire'),...data.links.map(([n,u])=>a('Contact',n,u.replace(/https:\/\/(www\.)?/,''),'contact')),
    ...stops.map(([id,n,t])=>({...a('Places',n,t,null),stop:id})),...P.flatMap(p=>p.layers.map(l=>a('Inside the projects',`${p.name}: ${l.name}`,l.text,'projects',p.id+'/inside',l.facts.flat().join(' ')))),...P.flatMap(p=>p.ask.map(q=>a('Questions',q[0],q[1],'projects',p.id+'/ask',p.name)))];
  list.forEach(x=>{x.t=x.title.toLowerCase();x.b=x.text.toLowerCase();x.m=(x.more+' '+x.kind).toLowerCase()});
  fuse=new Fuse([...new Set(list.flatMap(x=>`${x.t} ${x.b} ${x.m}`.split(/[^a-z0-9+]+/)).filter(w=>w.length>2))],{includeScore:true,threshold:.5});return list}
const apart=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(p[j]+1,n[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=n}return p[b.length]};
const at=(s,w)=>{const i=s.indexOf(w);return i<0?-1:i===0?0:/[^a-z0-9]/.test(s[i-1])?1:w.length>2?2:-1};
const rate=(x,w)=>{const a=at(x.t,w),b=at(x.b,w),c=at(x.m,w);return a>=0?[0,.05,.14][a]:b>=0?.24+b*.03:c>=0?.34+c*.03:1};
/* Whole words first. A word that appears nowhere is corrected to the closest one on the site, so “chrn” still finds churn. */
export function find(q,n=24){index();let ws=q.toLowerCase().split(/[^a-z0-9+/&]+/).filter(Boolean);if(!ws.length)return [];
  ws=ws.map(w=>{const has=v=>v.length>2&&list.some(x=>rate(x,v)<1);if(list.some(x=>rate(x,w)<1))return w;const s=w.replace(/(ing|ed|es|s)$/,'');if(s!==w&&has(s))return s;const c=fuse.search(w,{limit:12}).map(r=>r.item).filter(v=>v[0]===w[0]&&apart(v,w)<=(w.length>7?2:1));return c[0]||w});
  const all=list.map(item=>({item,words:ws,r:ws.map(w=>rate(item,w))})),pick=(a,f)=>a.filter(f).map(x=>({...x,score:x.r.reduce((s,v)=>s+v,0)/x.r.length+(x.item.kind==='Inside the projects'||x.item.kind==='Questions'?.02:0)})).sort((a,b)=>a.score-b.score);
  const every=pick(all,x=>x.r.every(v=>v<1));return (every.length?every:pick(all,x=>x.r.some(v=>v<.3))).slice(0,n)}
export const visit=x=>{if(!x)return;if(x.stop)tell('travel',x.stop);else tell('open',{id:x.app,arg:x.arg})};
/* light up the letters that matched */
const lit=(s,w)=>{if(!w?.length)return esc(s);const r=new RegExp('('+w.map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','ig');return s.split(r).map((x,i)=>i%2?`<mark>${esc(x)}</mark>`:esc(x)).join('')};
/* show the part of a long text where the match is */
const near=(s,w)=>{const i=w?.length?Math.min(...w.map(x=>s.toLowerCase().indexOf(x)).filter(i=>i>=0),1e9):1e9;return i<1e9&&i>60?'…'+s.slice(s.lastIndexOf(' ',i-24)+1):s};
let box,back;const ORDER=['Apps','Projects','Experience','Education','Skills','Documents','Contact','Places','Questions','Inside the projects'];
export const isOpen=()=>!!box;
export function closeSearch(){if(!box)return;const b=box;box=null;b.classList.add('off');setTimeout(()=>b.remove(),200);back?.isConnected&&back.focus({preventScroll:true})}
export function openSearch(start=''){if(box){$('input',box).focus();return}back=document.activeElement;const SR=own&&(window.SpeechRecognition||window.webkitSpeechRecognition);
  box=el(`<div class="find" role="dialog" aria-modal="true" aria-label="Search the laboratory"><div class="panel"><div class="ask">${icon.search}<input type="search" role="combobox" aria-expanded="true" aria-controls="hits" aria-autocomplete="list" placeholder="Search projects, skills, documents, places" autocomplete="off" spellcheck="false">${SR?`<button class="mic" aria-label="Search by voice">${icon.mic}</button>`:''}<button class="x" aria-label="Close search">${icon.close}</button></div><div id="hits" role="listbox" aria-label="Results"></div><p class="keys"><kbd>↑</kbd><kbd>↓</kbd> move <kbd>Enter</kbd> open <kbd>Esc</kbd> close</p></div></div>`);document.body.append(box);
  const i=$('input',box),h=$('#hits',box);let hits=[],cur=0;const row=(x,k,m)=>`<button role="option" id="hit${k}" data-k="${k}" tabindex="-1">${icon[x.app]||icon.eye}<span><strong>${lit(x.title,m)}</strong><small>${lit(near(x.text,m),m)}</small></span></button>`;
  const move=k=>{cur=(k+hits.length)%Math.max(1,hits.length);$$('[role=option]',h).forEach((b,n)=>{b.setAttribute('aria-selected',n===cur);if(n===cur){b.scrollIntoView({block:'nearest'});i.setAttribute('aria-activedescendant',b.id)}})};
  const draw=()=>{const q=i.value.trim();let g=[];if(q){const r=find(q);const m=new Map();r.forEach(x=>(m.get(x.item.kind)||m.set(x.item.kind,[]).get(x.item.kind)).push(x));g=[...m].map(([k,v])=>[k,v.slice(0,6),Math.min(...v.map(x=>x.score))]).sort((a,b)=>a[2]-b[2]||ORDER.indexOf(a[0])-ORDER.indexOf(b[0]))}
    else{const rec=keep.get('recent',[]).map(t=>index().find(x=>x.title===t)).filter(Boolean).map(item=>({item}));g=[...(rec.length?[['Recent',rec]]:[]),['Apps',index().filter(x=>x.kind==='Apps').map(item=>({item}))],['Places',index().filter(x=>x.kind==='Places').map(item=>({item}))]]}
    hits=g.flatMap(q=>q[1]);let k=0;h.innerHTML=hits.length?g.map(([t,v])=>`<div role="group" aria-label="${esc(t)}"><h3>${esc(t)}</h3>${v.map(x=>row(x.item,k++,x.words)).join('')}</div>`).join(''):`<p class="none">Nothing found for “${esc(q)}”. Try a project name, a skill or “resume”. <button data-ed>Ask E.D.I.T.H.</button></p>`;move(0)};
  const take=k=>{const x=hits[k]?.item;if(!x)return;keep.set('recent',[x.title,...keep.get('recent',[]).filter(t=>t!==x.title)].slice(0,5));back=null;closeSearch();visit(x)};
  i.addEventListener('input',draw);box.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();move(cur+(e.key==='ArrowDown'?1:-1))}else if(e.key==='Enter'&&e.target===i){e.preventDefault();take(cur)}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeSearch()}else if(e.key==='Tab'){const f=$$('input,button:not([tabindex="-1"])',box),a=f.indexOf(document.activeElement);e.preventDefault();f[(a+(e.shiftKey?-1:1)+f.length)%f.length].focus()}});
  box.addEventListener('click',e=>{if(e.target===box||e.target.closest('.x'))return closeSearch();const b=e.target.closest('[data-k]');if(b)take(+b.dataset.k);if(e.target.closest('[data-ed]')){const q=i.value;closeSearch();tell('open',{id:'edith',arg:q})}if(e.target.closest('.mic'))listen(SR,t=>{i.value=t;draw();i.focus()},$('.mic',box))});
  h.addEventListener('pointermove',e=>{const b=e.target.closest('[data-k]');if(b&&+b.dataset.k!==cur)move(+b.dataset.k)});i.value=start;draw();sound.open();i.focus()}
/* speech to text, only where the browser offers it and only after a press */
export function listen(SR,done,btn){const r=new SR();r.lang='en-US';r.interimResults=false;r.maxAlternatives=1;btn.classList.add('live');tell('core','listen');r.onresult=e=>done(e.results[0][0].transcript);r.onerror=e=>tell('note',{t:e.error==='not-allowed'?'The microphone is blocked for this page':e.error==='no-speech'?'No speech was heard':'Voice input isn’t available right now',k:'bad'});r.onend=()=>{btn.classList.remove('live');tell('core','idle')};try{r.start()}catch{btn.classList.remove('live');tell('core','idle')}return r}
