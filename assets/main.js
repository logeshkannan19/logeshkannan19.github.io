/* Starts everything: opening, camera and windows together, launcher, history, notifications, phone controls and recruiter mode. */
import {data,url,$,$$,el,esc,icon,state,set,watch,tell,on,live,small,touch,calm,project,clamp} from './os/core.js';
import {apps,placeOf} from './os/apps.js';
import {wins,setup,openWindow,closeWindow,minimise,restore,front,closeAll,nudge} from './os/windows.js';
import {openSearch,closeSearch,isOpen,stops} from './os/find.js';
import {sound,say} from './os/sound.js';
const gsap=window.gsap,root=document.documentElement,canvas=$('#lab'),hud=$('#hud'),intro=$('#intro'),plain=$('#plain');
let lab=null,loading=null,ready=false,tl=null;
const flat=()=>state.tier==='flat'||!has3D;
const has3D=(()=>{try{const c=document.createElement('canvas'),g=c.getContext('webgl2');g?.getExtension('WEBGL_lose_context')?.loseContext();return !!g}catch{return false}})();
/* ---------- look of the interface ---------- */
const dress=()=>{root.style.setProperty('--text',state.text);root.classList.toggle('contrast',state.contrast);root.classList.toggle('calm',calm());root.classList.toggle('flat',flat());if(flat()&&!$('#still').dataset.on){$('#still').dataset.on=1;$('#still').src=url('media/lab.jpg')}$('#mute').innerHTML=(state.env||state.ui||state.voice?icon.sound:icon.mute)+'<span class="ph">Sound</span>';$('#mute').setAttribute('aria-label',state.env||state.ui||state.voice?'Turn sound off':'Turn sound on')};
/* ---------- notifications ---------- */
const notes=[];function note(t,k='ok',quiet){notes.unshift({t,k,at:new Date()});if(notes.length>30)notes.pop();if(quiet)return;const n=el(`<div class="note ${k}" role="status">${esc(t)}</div>`);$('#notes').append(n);setTimeout(()=>{n.classList.add('off');setTimeout(()=>n.remove(),350)},3600);$('#bell').classList.add('new');if(!$('#log').hidden)drawLog()}
const trail=[];let here=-1,moving=false;
function drawLog(){const f=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit'});$('#log').innerHTML=`<h2>Notifications</h2>${notes.length?`<ul>${notes.map(n=>`<li><time>${f.format(n.at)}</time>${esc(n.t)}</li>`).join('')}</ul>`:'<p>Nothing yet.</p>'}<h2>Recently visited</h2>${trail.length?`<div class="hist">${trail.map((h,i)=>[h,i]).slice(-8).reverse().map(([h,i])=>`<button data-h="${i}" ${i===here?'aria-current="true"':''}>${esc(h.name)}</button>`).join('')}</div>`:'<p>Nothing yet.</p>'}`}
/* ---------- history ---------- */
function remember(h){if(moving)return;trail.splice(here+1);if(trail.at(-1)?.key!==h.key)trail.push(h);if(trail.length>40)trail.shift();here=trail.length-1;arrows()}
const arrows=()=>{$('#back').disabled=here<=0&&!wins.size;$('#next').disabled=here>=trail.length-1};
function step(d){const h=trail[here+d];if(!h)return d<0&&travel('home');here+=d;moving=true;h.run();moving=false;arrows()}
/* ---------- moving and opening ---------- */
const wait=ms=>new Promise(r=>setTimeout(r,ms));let turn=0;
const bias=side=>{if(!lab)return;const s=side&&innerWidth>1040&&!small.matches;lab.setBias(s?.19:0,small.matches&&innerHeight>innerWidth?.085:0)};
const fly=(id,o)=>lab&&!flat()?lab.go(id,{instant:!state.travel,...o}):Object.assign(Promise.resolve(),{time:0});
const place=n=>{$('#where').textContent=n;$$('#strip [data-s]').forEach(b=>b.setAttribute('aria-current',b.dataset.s===n))};
async function open(id,arg,{keep}={}){const app=apps[id];if(!app)return;hideMenus();if(document.body.dataset.mode==='plain')await recruiter(false);if(!ready)await boot();const me=++turn,p=placeOf(id,arg),was=wins.get(id);
  remember({key:id+(arg||''),name:project(String(arg||'').split('/')[0])?.name||app.name,run:()=>open(id,arg)});hash(project(String(arg||'').split('/')[0])?.id||id);
  if(small.matches){for(const w of [...wins.values()])if(w.id!==id&&w.id!==keep)closeWindow(w.id,{silent:true})}else for(const w of [...wins.values()])if(w.id!==id&&w.id!==keep&&!w.min&&w.id!=='edith'&&w.id!=='terminal')minimise(w);
  if(keep&&!small.matches)nudge(keep,24);bias(app.side);const there=lab?.place()===p&&!calm();if(there&&!small.matches)lab.shift(app.side&&innerWidth>1040?.19:0,0);const f=there?null:fly(p);place(project(String(arg||'').split('/')[0])?.name||app.name);if(f?.time){sound.move();await Promise.race([f,wait(f.time*620)]);if(me!==turn)return}
  const w=openWindow(id,arg,{side:app.side});if(was&&arg!=null)w.arg=arg;lab?.block(small.matches);still()}
async function travel(id){hideMenus();if(document.body.dataset.mode==='plain')await recruiter(false);if(!ready)await boot();++turn;const s=stops.find(x=>x[0]===id),n=s?.[1]||lab?.places[id]?.name||'Command centre';remember({key:'@'+id,name:n,run:()=>travel(id)});hash('');for(const w of [...wins.values()])if(!w.min&&(small.matches||!['edith','terminal'].includes(w.id)))minimise(w);const left=[...wins.values()].some(w=>!w.min&&w.side);bias(left);place(n);sound.move();fly(id);lab?.block(false);still()}
const hash=h=>{try{history.replaceState(null,'',h?'#'+(h==='settings'?'options':h):location.pathname+location.search)}catch{}};
/* the 3D view rests while a phone shows a full window */
const still=()=>{if(!lab)return;const full=small.matches&&[...wins.values()].some(w=>!w.min);clearTimeout(still.t);if(full)still.t=setTimeout(()=>small.matches&&front()&&lab.stop(),900);else if(document.body.dataset.mode!=='plain'&&!flat())lab.start()};
on('open',o=>open(o.id,o.arg,{keep:o.keep}));on('travel',travel);on('note',o=>note(o.t,o.k));on('recruiter',v=>recruiter(v));on('intro',()=>{closeAll();play(true)});on('shut',id=>closeWindow(id));
on('core',m=>{lab?.heart.set(m);live.state={idle:'Ready',listen:'Listening',think:'Thinking',speak:'Speaking'}[m]});
on('project',id=>{if(!wins.get('projects')||!ready)return;const p=id?'suit_'+id:'projects';hash(id||'projects');if(lab&&lab.place()!==p&&!small.matches){bias(true);place(project(id)?.name||'Projects');fly(p)}});
const level=()=>{if(small.matches)bias(false);else lab?.shift(0,0)};
on('closed',()=>{arrows();if(!front()){level();lab?.block(false);hash('')}still()});on('settled',()=>{if(!front()){level();lab?.block(false)}still()});
const seat=w=>{const p=placeOf(w.id,w.arg);return p.startsWith('s_')?p.slice(2):null},out=new Set();
function lend(){const now=new Set([...wins.values()].filter(w=>!w.min&&!w.gone).map(seat).filter(Boolean));for(const s of out)if(!now.has(s)){lab?.lent(s,false);out.delete(s)}for(const s of now)if(!out.has(s)){lab?.lent(s,true);out.add(s)}}
on('windows',()=>{lend();$('#chips').innerHTML=[...wins.values()].filter(w=>!w.gone).map(w=>`<button data-chip="${w.id}" class="${w.min?'min':''}" aria-label="${w.min?'Restore':'Show'} ${esc(w.app.name)}">${icon[w.id]}<span>${esc(w.app.name)}</span></button>`).join('')});
/* ---------- launcher ---------- */
const menu=$('#menu');
function layout(){const b=$$('button',menu);if(small.matches||innerWidth<980){b.forEach(q=>q.style.cssText='');return}const n=b.length,R=Math.min(640,innerWidth*.4),S=164;b.forEach((q,i)=>{const a=(-S/2+S*i/(n-1))*Math.PI/180;q.style.setProperty('--x',(Math.sin(a)*R).toFixed(1)+'px');q.style.setProperty('--y',(-Math.cos(a)*Math.min(R*.66,innerHeight*.48)-30).toFixed(1)+'px');q.style.setProperty('--d',Math.abs(i-(n-1)/2)*22+'ms')})}
function showMenu(v=menu.hidden){if(v===!menu.hidden)return;if(v){layout();menu.hidden=false;requestAnimationFrame(()=>menu.classList.add('on'));setTimeout(()=>menu.classList.contains('on')&&menu.classList.add('live'),380);$('button',menu).focus({preventScroll:true})}else{menu.classList.remove('on','live');setTimeout(()=>{if(!menu.classList.contains('on'))menu.hidden=true},260)}$('#launch').setAttribute('aria-expanded',v);sound[v?'open':'close']()}
const hideMenus=()=>{hint();if(!menu.hidden)showMenu(false);$('#log').hidden=true;$('#tips').hidden=true;strip(false);closeSearch()};
function strip(v=$('#strip').hidden){$('#strip').hidden=!v;$('#where').setAttribute('aria-expanded',v);if(v)$('#strip button').focus({preventScroll:true})}
menu.innerHTML=Object.values(apps).map(a=>`<button data-go="${a.id}">${icon[a.id]}<span>${esc(a.name)}</span></button>`).join('');
menu.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();const b=$$('button',menu);b[(b.indexOf(document.activeElement)+d+b.length)%b.length].focus()});
/* ---------- phone: one stop after another ---------- */
const tour=[['home',null],['identity'],['career'],['skills'],['analytics'],['projects'],...data.projects.map(p=>['projects',p.id]),['laboratory','experiments'],['laboratory','research'],['archives'],['contact'],['edith']];let stop=0;
const stopInfo=([id,arg])=>id==='home'?{place:'home',name:data.name,text:data.role}:{place:placeOf(id,arg),name:arg==='research'?'Research bench':arg==='experiments'?'Motorcycle station':project(arg)?.name||apps[id].name,text:arg==='research'?'Code behind the projects':arg==='experiments'?'Experiments and creative work':project(arg)?.line||apps[id].hint,id,arg};
function goStop(i){stop=(i+tour.length)%tour.length;const s=stopInfo(tour[stop]);++turn;bias(false);fly(s.place);drawStop();sound.move()}
function drawStop(){const s=stopInfo(tour[stop]);$('#stop').innerHTML=`<div aria-live="polite"><strong>${esc(s.name)}</strong><span>${esc(s.text)}</span></div><div class="row"><button class="btn" data-step="-1" aria-label="Previous stop">${icon.back}</button>${s.id?`<button class="btn main" data-open>Open</button>`:`<button class="btn main" data-step="1">Start the tour</button>`}<button class="btn" data-step="1" aria-label="Next stop">${icon.next}</button></div>`}
$('#stop').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.step)goStop(stop+ +b.dataset.step);else{const [id,arg]=tour[stop];open(id,arg)}});
/* ---------- labels on objects ---------- */
const tag=$('#tag');let spot=null,tall=96,half=130;const hover=s=>{spot=s;if(!s||!state.hints||small.matches){tag.classList.remove('on');return}sound.hover();tag.innerHTML=`<div><strong>${esc(s.label)}</strong><span>${esc(s.text)}</span></div>`;const b=tag.firstElementChild;tall=b.offsetHeight+12;half=b.offsetWidth/2+12;tag.classList.add('on')};
const follow=()=>{if(!spot||!tag.classList.contains('on'))return;const p=lab.project(spot.top);tag.style.transform=`translate(${clamp(p.x,half,innerWidth-half).toFixed(1)}px,${clamp(p.y-14,tall,innerHeight-40).toFixed(1)}px)`};
/* ---------- starting the 3D view ---------- */
async function load(){if(lab||flat())return;loading??=(async()=>{const bar=$('#bar'),{createLab}=await import('./lab/view.js');lab=await createLab(canvas,{tier:state.tier,reduced:calm(),mobile:small.matches,progress:v=>{bar.style.setProperty('--v',v);$('#pct').textContent=Math.round(v*100)+'%'},on:{hover,pick:s=>{sound.click();hover(null);open(s.app,s.arg)},empty:()=>{if(!$('#log').hidden||!menu.hidden)hideMenus()},move:(id,n)=>{if(id==='walk')place('Walking')},frame:follow,touch:()=>{$('#tips').hidden=true;hint()},tier:(t,a)=>{if(ready&&a&&load.t&&load.t!==t)note('Graphics lowered to keep things smooth');load.t=t},fps(){}}});lab.look=state.look;window.lab=lab})();
  try{await loading}catch(e){console.error(e);loading=null;lab=null;root.classList.add('flat','no3d');note('The 3D view could not start here, so this is the still version. Every window works.','bad')}}
const DARK=()=>{for(const k in lab.P)lab.P[k]=0};
const lines=['IDENTITY ARCHIVE CONNECTED','INTELLIGENCE MODULES ONLINE','WELCOME TO LOGESH’S LABORATORY'];
const line=(t,big)=>{const p=$('#lines');p.innerHTML=`<p class="${big?'big':''}">${esc(t)}</p>`};
/* The opening: tunnel, ceiling, monitors one after another, light behind the glass, holograms, then the assistant */
function play(again){return new Promise(async ok=>{if(again){turn++;hideMenus()}ready=false;hud.inert=true;document.body.dataset.mode='intro';intro.hidden=false;intro.classList.remove('out');
  const end=()=>{tl=null;for(const k in lab?.P||{})lab.P[k]=1;if(lab){lab.block(small.matches&&!!front());bias(false);lab.go('home',{instant:true})}ready=true;set({seen:true});document.body.dataset.mode='lab';hud.inert=false;intro.classList.add('out');setTimeout(()=>intro.classList.contains('out')&&(intro.hidden=true),700);place('Command centre');ok()};
  if(!lab||flat()){line(lines[2],1);await wait(calm()?100:900);return end()}
  DARK();lab.block(true);lab.start();const P=lab.P,r=lab.rig,quick=(state.seen&&!again)||calm();$('#load').hidden=true;
  if(quick){bias(false);await lab.go('home',{instant:true});tl=gsap.timeline({onComplete:end});const all=Object.keys(P),scr=all.filter(k=>k.startsWith('s_')),t=calm()?.01:1.4;tl.to(P,Object.fromEntries([...all.filter(k=>!scr.includes(k)).map(k=>[k,1]),['duration',t],['ease','power2.out']]),0);scr.forEach((k,i)=>tl.to(P,{[k]:1,duration:t*.6,ease:'power1.out'},t*.08*i));line(lines[2],1);return}
  lab.setBias(0,0);await lab.go('home',{instant:true});Object.assign(r,{fov:34});r.pos.set(-4.3,1.3,3.3);r.look.set(-1.9,1.12,-.1);const S=(k,t,d=1.1)=>tl.to(P,{['s_'+k]:1,duration:d,ease:'power1.out',onStart:sound.screen},t);
  tl=gsap.timeline({onComplete:end});tl.to(P,{tun:1,duration:1.6,ease:'power2.out'},.2).to(P,{run:1,duration:1.4},.8).to(P,{ceil:1,env:.55,duration:1.5,ease:'power2.out',onStart:sound.light},1.1);S('status',1.9);S('terminal',2.1);S('identity',2.2);S('career',2.9);S('analytics',3.5);S('skills',4.1);S('contact',4.5);S('archive',4.7);
  tl.call(()=>line(lines[0]),null,2.5).to(P,{key:1,env:1,duration:1.8,ease:'power2.out',onStart:sound.light},3.4);data.projects.forEach((p,i)=>tl.to(P,{['bay'+i]:1,duration:.9,ease:'power2.out'},4.4+(5-i)*.24));tl.to(P,{shop:1,duration:1.4},4.6).to(P,{win:1,cars:1,duration:1.8},5.0).call(()=>line(lines[1]),null,5.2).to(P,{holo:1,grid:1,dust:1,duration:1.9,ease:'power2.out',onStart:sound.move},5.5).to(P,{core:1,duration:1.4,ease:'power2.out',onStart:sound.ready},7.3).call(()=>{line(lines[2],1);say('Welcome to the laboratory. All systems are operational.')},null,7.5);
  tl.to(r.pos,{x:-1.4,y:1.28,z:2.9,duration:2.9,ease:'sine.inOut'},0).to(r.look,{x:-.6,y:1.2,z:-.9,duration:2.9,ease:'sine.inOut'},0).to(r.pos,{x:1.5,y:1.3,z:2.9,duration:2.6,ease:'sine.inOut'},2.7).to(r.look,{x:.9,y:1.2,z:-1.2,duration:2.6,ease:'sine.inOut'},2.7).to(r.pos,{x:0,y:2.12,z:4.5,duration:3.5,ease:'power2.inOut'},5.1).to(r.look,{x:0,y:1.32,z:-2.2,duration:3.5,ease:'power2.inOut'},5.1).to(r,{fov:43,duration:3.5,ease:'power2.inOut'},5.1).to({},{duration:.7},8.9)})}
async function boot(){if(boot.p)return boot.p;boot.p=(async()=>{document.body.dataset.mode='intro';await load();await play();if(!boot.said){boot.said=true;note('E.D.I.T.H. is online','ok',small.matches);if(!keepTips()&&!small.matches){$('#hint').hidden=false;$('#hint').classList.remove('off');setTimeout(hint,14000)}}arrows();remember({key:'@home',name:'Command centre',run:()=>travel('home')})})();return boot.p}
const hint=()=>$('#hint').classList.add('off');
const keepTips=()=>{try{const k=localStorage.getItem('lab.tips');localStorage.setItem('lab.tips','1');return !!k}catch{return false}};
/* ---------- recruiter mode ---------- */
async function recruiter(v){if(v){hideMenus();closeAll();tl?.progress(1);lab?.stop();document.body.dataset.mode='plain';hash('recruiter');scrollTo(0,0);$('#plain h1').focus({preventScroll:true})}else{document.body.dataset.mode=ready?'lab':'intro';hash('');scrollTo(0,0);if(ready){if(!flat())lab?.start();still()}else await boot()}}
/* ---------- buttons and keys ---------- */
document.addEventListener('click',e=>{const v=e.target.closest('[data-travel]');if(v){sound.click();travel(v.dataset.travel)}if(!e.target.closest('#where,#strip'))strip(false);const g=e.target.closest('[data-go]');if(g){e.preventDefault();open(g.dataset.go,g.dataset.arg)}const c=e.target.closest('#chips [data-chip]');if(c){const w=wins.get(c.dataset.chip);if(w)(w===front()?minimise(w):open(w.id,w.arg))}const h=e.target.closest('[data-h]');if(h){step(+h.dataset.h-here);drawLog()}
  if(!e.target.closest('#log,#bell'))$('#log').hidden=true;if(!menu.hidden&&!e.target.closest('#menu,#launch'))showMenu(false)});
const click=(id,f)=>$(id).addEventListener('click',()=>{sound.click();f()});
click('#launch',()=>showMenu());click('#find',()=>openSearch());click('#ask',()=>open('edith'));click('#back',()=>step(-1));click('#next',()=>step(1));click('#desk',()=>travel('home'));click('#over',()=>travel('overview'));click('#bell',()=>{const l=$('#log');l.hidden=!l.hidden;$('#bell').classList.remove('new');drawLog()});click('#mute',()=>{const v=!(state.env||state.ui||state.voice);set(v?{env:true,ui:true}:{env:false,ui:false,voice:false});if(v){sound.start();sound.ready()}});click('#where',()=>strip());click('#plainon',()=>recruiter(true));click('#help',()=>$('#tips').hidden=!$('#tips').hidden);click('#tips .x',()=>$('#tips').hidden=true);click('#skip',()=>tl?tl.progress(1):0);
$$('[data-plain]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();recruiter(b.dataset.plain==='on')}));
addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(document.body.dataset.mode==='plain')recruiter(false);isOpen()?closeSearch():openSearch();return}if(document.body.dataset.mode!=='lab'){if(e.key==='Escape'&&tl)tl.progress(1);return}const typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
  if(e.key==='Escape'&&!isOpen()){if(!menu.hidden){showMenu(false);$('#launch').focus()}else if(!$('#log').hidden)$('#log').hidden=true;else if(front())closeWindow(front().id);else if(lab&&lab.place()!=='home')travel('home')}else if(e.key==='/'&&!typing){e.preventDefault();openSearch()}});
/* the machine only turns sound on after a real press, as browsers require */
addEventListener('pointerdown',()=>{if(state.env)sound.start()},{once:true});
watch(o=>{dress();if(lab){lab.look=state.look;lab.setReduced(calm())}if('tier' in o&&ready){if(flat())lab?.stop();else if(lab){lab.tier(state.tier);load.t=lab.level;lab.start()}else{note('Starting the 3D view');load().then(()=>{if(lab){for(const k in lab.P)lab.P[k]=1;lab.go('home',{instant:true});lab.start()}})}}});
addEventListener('hashchange',()=>route(location.hash.slice(1)));small.addEventListener('change',()=>{layout();drawStop();still()});addEventListener('resize',()=>!menu.hidden&&layout());
const mac=/Mac|iPhone|iPad/.test(navigator.platform);$('#find kbd').textContent=mac?'⌘K':'Ctrl K';$('#tips .kk').textContent=mac?'⌘ K':'Ctrl K';
function route(h){if(/^p-/.test(h)){if(document.body.dataset.mode!=='plain')recruiter(true).then(()=>$('#'+h)?.scrollIntoView());return}if(h==='recruiter')return recruiter(true);const p=project(h);if(p)return open('projects',h);if(h==='options')h='settings';if(apps[h])return open(h);if(!ready)return boot()}
setup($('#wins'),{apps,source:(app,arg)=>{if(!lab||flat()||small.matches)return null;const p=placeOf(app.id,arg);if(p.startsWith('s_'))return lab.corners(p.slice(2));const s=lab.point(p);if(!s)return null;const q=lab.project(s.mesh.position);if(!q.front)return null;const x=clamp(q.x,80,innerWidth-80),y=clamp(q.y,60,innerHeight-60);return [[x-70,y-3],[x+70,y-3],[x+70,y+3],[x-70,y+3]]}});
dress();drawStop();layout();root.classList.add('on');route(location.hash.slice(1));
