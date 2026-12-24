/* Starts everything: opening, camera and windows together, launcher, history, notifications, phone controls and recruiter mode. */
import {data,url,$,$$,el,esc,icon,state,set,watch,tell,on,live,small,touch,calm,project,clamp,clock,zone} from './os/core.js';
import {apps,placeOf} from './os/apps.js';
import {wins,setup,openWindow,closeWindow,minimise,restore,front,closeAll,nudge} from './os/windows.js';
import {openSearch,closeSearch,isOpen,stops,LAMP} from './os/find.js';
import {sound} from './os/sound.js';
import {visor} from './os/visor.js';
import {callouts} from './os/parts.js';
const gsap=window.gsap,root=document.documentElement,canvas=$('#lab'),hud=$('#hud'),intro=$('#intro'),plain=$('#plain');
let lab=null,loading=null,ready=false,tl=null;
/* no3d: the 3D view was tried and could not start. Choosing another quality in the settings tries again */const flat=()=>state.tier==='flat'||!has3D||root.classList.contains('no3d');
const has3D=(()=>{try{const c=document.createElement('canvas'),g=c.getContext('webgl2');g?.getExtension('WEBGL_lose_context')?.loseContext();return !!g}catch{return false}})();
/* ---------- look of the interface ---------- */
/* the still version shows a photograph of the room */const photo=()=>{const s=$('#still');if(!s.dataset.on){s.dataset.on=1;s.src=url('media/lab.jpg')}};
const dress=()=>{root.style.setProperty('--text',state.text);root.classList.toggle('contrast',state.contrast);root.classList.toggle('calm',calm());root.classList.toggle('flat',flat());if(flat())photo();$('#mute').innerHTML=(state.env||state.ui?icon.sound:icon.mute)+'<span class="ph">Sound</span>';$('#mute').setAttribute('aria-label',state.env||state.ui?'Turn sound off':'Turn sound on')};
/* ---------- notifications ---------- */
const notes=[];function note(t,k='ok',quiet){notes.unshift({t,k,at:new Date()});if(notes.length>30)notes.pop();if(quiet)return;const n=el(`<div class="note ${k}" role="status">${esc(t)}</div>`);$('#notes').append(n);setTimeout(()=>{n.classList.add('off');setTimeout(()=>n.remove(),350)},3600);$('#bell').classList.add('new');if(!$('#log').hidden)drawLog()}
const trail=[];let here=-1,moving=false;
function drawLog(){const f=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit'});$('#log').innerHTML=`<h2>Notifications</h2>${notes.length?`<ul>${notes.map(n=>`<li><time>${f.format(n.at)}</time>${esc(n.t)}</li>`).join('')}</ul>`:'<p>Nothing yet.</p>'}<h2>Recently visited</h2>${trail.length?`<div class="hist">${trail.map((h,i)=>[h,i]).slice(-8).reverse().map(([h,i])=>`<button data-h="${i}" ${i===here?'aria-current="true"':''}>${esc(h.name)}</button>`).join('')}</div>`:'<p>Nothing yet.</p>'}`}
/* ---------- history ---------- */
function remember(h){if(moving)return;trail.splice(here+1);if(trail.at(-1)?.key!==h.key)trail.push(h);if(trail.length>40)trail.shift();here=trail.length-1;arrows()}
const arrows=()=>{$('#back').disabled=here<=0&&!wins.size;$('#next').disabled=here>=trail.length-1};
function step(d){const h=trail[here+d];if(!h)return d<0&&travel('home');here+=d;moving=true;h.run();moving=false;arrows()}
/* the visitor's local time, from their own device */
const tick=()=>{const t=`<strong>${clock(true)}</strong><span>${esc(zone())}</span>`,c=$('#clock');if(tick.t!==t)c.innerHTML=tick.t=t};tick();setInterval(tick,1000);
/* ---------- moving and opening ---------- */
const wait=ms=>new Promise(r=>setTimeout(r,ms));let turn=0;
/* the hologram table is wide, so it moves further aside than a suit does */
const room=p=>p==='projects'?.29:p==='parts'?.24:.19,bias=(side,p)=>{if(!lab)return;const s=side&&innerWidth>1040&&!small.matches;lab.setBias(s?room(p):0,small.matches&&innerHeight>innerWidth?.085:0)};
const fly=(id,o)=>lab&&!flat()?lab.go(id,{instant:!state.travel,...o}):Object.assign(Promise.resolve(),{time:0});
const place=n=>{$('#where').textContent=n;$$('#strip [data-s]').forEach(b=>b.setAttribute('aria-current',b.dataset.s===n))};
async function open(id,arg,{keep,at}={}){const app=apps[id];if(!app)return;hideMenus();if(document.body.dataset.mode==='plain')await recruiter(false);if(!ready)await boot();const me=++turn,p=at||placeOf(id,arg),was=wins.get(id),aside=app.side||!!at;
  remember({key:id+(arg||''),name:project(String(arg||'').split('/')[0])?.name||app.name,run:()=>open(id,arg)});hash(project(String(arg||'').split('/')[0])?.id||id);
  if(small.matches){for(const w of [...wins.values()])if(w.id!==id&&w.id!==keep)closeWindow(w.id,{silent:true})}else for(const w of [...wins.values()])if(w.id!==id&&w.id!==keep&&!w.min&&w.id!=='jarvis'&&w.id!=='terminal')minimise(w);
  if(keep&&!small.matches)nudge(keep,24);bias(aside,p);const there=lab?.place()===p&&!calm();if(there&&!small.matches)lab.shift(aside&&innerWidth>1040?room(p):0,0);const f=there?null:fly(p);place(project(String(arg||'').split('/')[0])?.name||app.name);if(f?.time){sound.move();await Promise.race([f,wait(f.time*620)]);if(me!==turn)return}
  const w=openWindow(id,arg,{side:aside});if(was&&arg!=null)w.arg=arg;lab?.block(small.matches);still()}
/* a click on a suit: first the robot arms fit its armor, then its project opens */
async function armor(id){if(calm()||!lab||flat()||document.body.dataset.mode!=='lab'||lab.dressing)return open('projects',id);hideMenus();const me=++turn;for(const w of [...wins.values()])if(!w.min)minimise(w);bias(false);place(project(id).name);sound.move();if(lab.place()!=='suit_'+id)fly('suit_'+id);else lab.shift(0,0);if(!armor.told){armor.told=true;note('Click again to skip')}await lab.suitUp(id);if(me===turn)open('projects',id)}
async function travel(id){if(id==='drive')return tell('drive');if(id==='takeoff')return tell('fly');hideMenus();if(document.body.dataset.mode==='plain')await recruiter(false);if(!ready)await boot();++turn;const s=stops.find(x=>x[0]===id),n=s?.[1]||lab?.places[id]?.name||'Command centre';remember({key:'@'+id,name:n,run:()=>travel(id)});hash('');for(const w of [...wins.values()])if(!w.min&&(small.matches||!['jarvis','terminal'].includes(w.id)))minimise(w);const left=[...wins.values()].some(w=>!w.min&&w.side);bias(left);place(n);sound.move();fly(id);if(id==='awake'&&!flat())lab?.wakeAll();lab?.block(false);still();if(small.matches){const i=tour.findIndex(q=>q[0]==='@'+id||q[0]===id);const v=i<0&&data.vehicles.find(v=>v.place===id);ride=v?{place:v.place,name:v.name,text:v.text}:null;if(i>=0)stop=i;drawStop()}}
/* the name of the car or motorcycle in front of the visitor */
const plate=id=>{const v=data.vehicles.find(q=>q.place===id),b=$('#plate');b.classList.toggle('on',!!v);if(v)b.innerHTML=`<strong>${esc(v.name)}</strong><span>${esc(v.there||v.text)}</span>`};
const hash=h=>{try{history.replaceState(null,'',h?'#'+(h==='settings'?'options':h):location.pathname+location.search)}catch{}};
/* the 3D view rests while a phone shows a full window */
/* the engine is heard only while its car or motorcycle is in view */
const engine=()=>sound.engine(lab&&!flat()&&document.body.dataset.mode==='lab'&&!(small.matches&&[...wins.values()].some(w=>!w.min))?lab.engine:null);
const still=()=>{if(!lab)return;engine();const full=small.matches&&[...wins.values()].some(w=>!w.min);clearTimeout(still.t);if(full)still.t=setTimeout(()=>small.matches&&front()&&lab.stop(),900);else if(document.body.dataset.mode!=='plain'&&!flat())lab.start()};
on('open',o=>open(o.id,o.arg,{keep:o.keep}));on('travel',travel);on('note',o=>note(o.t,o.k));on('recruiter',v=>recruiter(v));on('intro',()=>{closeAll();play(true)});on('shut',id=>closeWindow(id));on('lights',v=>lights(v));
/* the reactor switches the lamps of the laboratory. Holograms and monitors stay on */
const lights=(v=!lab?.lit)=>{if(!lab||flat())return note('The lights need the 3D view. Turn it on under Graphics in the settings.');if(v!==lab.lit){lab.lights(v);sound.light();note(v?'Lights on':'Lights off');if(small.matches)drawStop()}if(spot?.act==='lights')hover(spot)};
/* one group of lamps, from its switch under the TV or asked for in words */
const flick=(k,v)=>{if(!lab||flat())return note('The lights need the 3D view. Turn it on under Graphics in the settings.');const was=lab.lamp(k),now=lab.flip(k,v);if(now!==was)sound.flick(now);if(small.matches)drawStop();return now};
on('lamp',([k,v])=>{const now=flick(k,v);if(now!==undefined)note(`${LAMP[k]} ${now?'on':'off'}`)});
on('core',m=>{lab?.heart.set(m);live.state={idle:'Ready',listen:'Listening',think:'Thinking',speak:'Answering'}[m]});
on('project',id=>{if(!wins.get('projects')||!ready)return;const p=id?'suit_'+id:'projects';hash(id||'projects');if(lab&&lab.place()!==p&&!small.matches){bias(true);place(project(id)?.name||'Projects');fly(p)}});
const level=()=>{if(small.matches)bias(false);else lab?.shift(0,0)};
on('closed',()=>{arrows();if(!front()){level();lab?.block(false);hash('')}still()});on('settled',()=>{if(!front()){level();lab?.block(false)}still()});
const seat=w=>{const p=placeOf(w.id,w.arg);return p.startsWith('s_')?p.slice(2):null},out=new Set();
function lend(){const now=new Set([...wins.values()].filter(w=>!w.min&&!w.gone).map(seat).filter(Boolean));for(const s of out)if(!now.has(s)){lab?.lent(s,false);out.delete(s)}for(const s of now)if(!out.has(s)){lab?.lent(s,true);out.add(s)}}
on('windows',()=>{lend();$('#chips').innerHTML=[...wins.values()].filter(w=>!w.gone).map(w=>`<button data-chip="${w.id}" class="${w.min?'min':''}" aria-label="${w.min?'Restore':'Show'} ${esc(w.app.name)}">${icon[w.id]}<span>${esc(w.app.name)}</span></button>`).join('')});
/* ---------- launcher ---------- */
const menu=$('#menu');
/* the apps stand on an arc. Steps are measured by the room a button needs, so none covers the name of the next */
function layout(){const b=$$('button',menu);if(small.matches||innerWidth<1200){b.forEach(q=>q.style.cssText='');return}const n=b.length,R=Math.min(660,innerWidth*.44),V=Math.min(R*.78,innerHeight*.58),K=400,E=82*Math.PI/180,at=k=>{const a=-E+2*E*k/K;return [Math.sin(a)*R,-Math.cos(a)*V-30]},way=[0];
  for(let k=1;k<=K;k++){const [x,y]=at(k),[u,v]=at(k-1);way.push(way[k-1]+Math.hypot((x-u)/94,(y-v)/108,0))}
  let k=0;b.forEach((q,i)=>{const w=way[K]*i/(n-1);while(k<K&&way[k]<w)k++;const [x,y]=at(k);q.style.setProperty('--x',x.toFixed(1)+'px');q.style.setProperty('--y',y.toFixed(1)+'px');q.style.setProperty('--d',Math.abs(i-(n-1)/2)*22+'ms')})}
function showMenu(v=menu.hidden){if(v===!menu.hidden)return;if(v){layout();menu.hidden=false;requestAnimationFrame(()=>menu.classList.add('on'));setTimeout(()=>menu.classList.contains('on')&&menu.classList.add('live'),380);$('button',menu).focus({preventScroll:true})}else{menu.classList.remove('on','live');setTimeout(()=>{if(!menu.classList.contains('on'))menu.hidden=true},260)}$('#launch').setAttribute('aria-expanded',v);sound[v?'open':'close']()}
const hideMenus=()=>{hint();if(!menu.hidden)showMenu(false);$('#log').hidden=true;$('#tips').hidden=true;strip(false);closeSearch()};
function strip(v=$('#strip').hidden){$('#strip').hidden=!v;$('#where').setAttribute('aria-expanded',v);if(v)$('#strip button').focus({preventScroll:true})}
menu.innerHTML=Object.values(apps).map(a=>`<button data-go="${a.id}">${icon[a.id]}<span>${esc(a.name)}</span></button>`).join('');
menu.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();const b=$$('button',menu);b[(b.indexOf(document.activeElement)+d+b.length)%b.length].focus()});
/* ---------- phone: one stop after another ---------- */
const tour=[['home',null],['@chair'],['identity'],['career'],['skills'],['analytics'],['projects'],['@parts'],...data.projects.map(p=>['projects',p.id]),['@awake'],['@garage'],['@ferrari'],['laboratory','experiments'],['laboratory','research'],['archives'],['certificates'],['@tv'],['@helmets'],['@glasses'],['@printer'],['@servers'],['@stairs'],['@walkway'],['@reactor'],['@switches'],['contact'],['jarvis']];let stop=0;
let ride=null;/* a vehicle that was tapped on a phone stands in the card until the tour goes on */
const stopInfo=([id,arg])=>id[0]==='@'?(s=>({place:s[0],name:s[1],text:s[2]}))(stops.find(s=>s[0]===id.slice(1))):id==='home'?{place:'home',name:data.name,text:data.role}:{place:placeOf(id,arg),name:arg==='research'?'Research bench':arg==='experiments'?'Motorcycle station':project(arg)?.name||apps[id].name,text:arg==='research'?'Code behind the projects':arg==='experiments'?'Experiments and creative work':project(arg)?.line||apps[id].hint,id,arg};
function goStop(i){ride=null;stop=(i+tour.length)%tour.length;const s=stopInfo(tour[stop]);++turn;bias(false);fly(s.place);if(s.place==='awake'&&!flat())lab?.wakeAll();drawStop();sound.move()}
function drawStop(){const s=ride||stopInfo(tour[stop]);$('#stop').innerHTML=`<div aria-live="polite"><strong>${esc(s.name)}</strong><span>${esc(s.text)}</span></div><div class="row"><button class="btn" data-step="-1" aria-label="Previous stop">${icon.back}</button>${s.id?`<button class="btn main" data-open>Open</button>`:s.place==='home'?`<button class="btn main" data-step="1">Start the tour</button>`:s.place==='reactor'&&lab&&!flat()?`<button class="btn main" data-lights>${lab?.lit===false?'Lights on':'Lights off'}</button>`:''}<button class="btn" data-step="1" aria-label="Next stop">${icon.next}</button></div>`}
$('#stop').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('lights' in b.dataset){sound.click();lights()}else if(b.dataset.step)goStop(stop+ +b.dataset.step);else{const [id,arg]=tour[stop];open(id,arg)}});
/* ---------- labels on objects ---------- */
const tag=$('#tag');let spot=null,tall=96,half=130;const hover=(s,quiet)=>{spot=s;if(!s||helm.on||!state.hints||small.matches||s.ride&&lab.place()===s.place){tag.classList.remove('on');return}if(quiet!==true)sound.hover();tag.innerHTML=`<div><strong>${esc(s.label)}</strong><span>${esc(s.text)}</span></div>`;const b=tag.firstElementChild;tall=b.offsetHeight+12;half=b.offsetWidth/2+12;tag.classList.add('on')};
const follow=()=>{if(!spot||!tag.classList.contains('on'))return;const p=lab.project(spot.top);tag.style.transform=`translate(${clamp(p.x,half,innerWidth-half).toFixed(1)}px,${clamp(p.y-14,tall,innerHeight-40).toFixed(1)}px)`};
/* ---------- starting the 3D view ---------- */
/* the ride in again, from the tunnel, the search or JARVIS */
on('drive',()=>{if(flat())return note('The ride needs the 3D view. You can turn it on under Graphics in the settings.');if(calm())return note('The ride moves a lot, so it is off while Less motion is on.');tell('intro')});
/* the runway: mask on, out through the tunnel, and the contact page opens. With less motion, or without the 3D view, the page opens at once */
let sky=0;on('fly',async()=>{hideMenus();if(document.body.dataset.mode==='plain')await recruiter(false);if(!ready)await boot();if(flat()||calm()||!lab)return open('contact');if(helm.flying||sky)return;const me=++turn;sky=1;hover(null);for(const w of [...wins.values()])if(!w.min)minimise(w);bias(false);hash('');lab.block(true);lab.start();hud.inert=true;place('Runway');if(small.matches){ride={place:'takeoff',name:'Runway',text:'Mask on, out to Contact'};drawStop()}
  let whole=false;try{if(await helm.launch()===true&&me===turn){sound.thrust();whole=await lab.takeoff()}
    if(me===turn){await helm.cloud(true);helm.land();ride=null;hud.inert=false;await lab.go('s_contact',{instant:true});lab.block(false);if(me===turn)open('contact');helm.cloud(false)}}
  finally{if(helm.flying)helm.land();lab.flight.clear();hud.inert=false;ride=ride?.place==='takeoff'?null:ride;helm.cloud(false);if(me!==turn){lab.block(small.matches&&!!front())}sky=0}});
const pick=s=>{if(s.act==='fly')return tell('fly');if(s.act==='drive')return tell('drive');if(s.act==='lights')return lights();if(s.act==='show'){sound.pick();lab.show(s.arg);return hover(s,true)}hover(null);if(s.act==='wear')return helm.on?helm.off():helm.wear();if(s.act==='switch'){flick(s.arg);return hover(s)}if(s.act==='awake')return tell('awake',!lab.allAwake);s.place.startsWith('suit_')?armor(s.arg):s.app?open(s.app,s.arg):travel(s.place)};
const helm=visor({skip:()=>lab.flight.stop(false),lab:()=>lab,pick,busy:()=>!!front()||!menu.hidden||isOpen(),named:n=>{place(n);if(small.matches){ride=n==='Helmet view'?{place:'visor',name:n,text:'Tap a label to open it'}:null;drawStop()}}});
/* the suit in parts: a click on a piece opens its skill beside it */
const names=callouts({lab:()=>lab,pick:s=>open('skills',s,{at:'parts'}),busy:()=>!!front()||!menu.hidden||isOpen()});
/* all six suits at once. Asked again, they go back to sleep */
on('awake',async(v=true)=>{if(flat()){note('The suits need the 3D view. You can turn it on under Graphics in the settings.');return}if(!v){lab.sleepAll();return}lab.place()==='awake'?lab.wakeAll():travel('awake')});
/* asked for in words: walk to the cabinet, then put it on */
on('wear',async()=>{if(flat()){note('The helmet view needs the 3D view. You can turn it on under Graphics in the settings.');return}if(helm.on)return;await travel('helmets');const me=turn;if(lab.place()==='helmets')await fly('helmets');if(me===turn)helm.wear()});
/* a browser can still hold the page of the last version for some minutes: then there are no start pictures and no counter of its own */const dawnBox=()=>$('#dawn')??document.createElement('div'),shown=v=>{if(window.early?.show)return window.early.show(v);$('#bar').style.setProperty('--v',v);$('#pct').textContent=Math.round(v*100)+'%'};
/* the pictures of the start go once the room itself is there */const day=()=>{const b=dawnBox();if(!b.firstChild)return false;b.classList.add('out');setTimeout(()=>b.replaceChildren(),1250);return true};
async function load(){if(lab||flat())return;window.dawn?.();loading??=(async()=>{const {createLab}=await import('./lab/view.js');lab=await createLab(canvas,{tier:state.tier,reduced:calm(),mobile:small.matches,progress:shown,on:{hover,door:sound.door,step:sound.step,pick:s=>{/* an object on the cabinet has its own soft click */if(s.act!=='show')sound.click();pick(s)},empty:()=>{if(!$('#log').hidden||!menu.hidden)hideMenus()},move:(id,n)=>{if(id==='walk')place('Walking');plate(id)},engine,cloth:sound.cloth,lock:sound.lock,storm:sound.thunder,power:(id,n)=>id==='one'?sound.rise(n):id==='all'?sound.all():sound.power(!!id),awake:()=>note('All six suits are awake. They follow you as you move'),frame:()=>{follow();helm.tick();names.tick()},part:(i,go)=>go?names.open(i):names.point(i),touch:()=>{$('#tips').hidden=true;hint()},tier:(t,a)=>{if(ready&&a&&load.t&&load.t!==t)note('Graphics lowered to keep things smooth');load.t=t},fps(){}}});lab.look=state.look;window.lab=lab})();
  try{await loading}catch(e){console.error(e);loading=null;lab=null;dawnBox().replaceChildren();root.classList.add('flat','no3d');photo();note('The 3D view could not start here, so this is the still version. Every window works.','bad')}}
const DARK=()=>{for(const k in lab.P)lab.P[k]=0};
const lines=['IDENTITY ARCHIVE CONNECTED','INTELLIGENCE MODULES ONLINE','WELCOME TO LOGESH’S LABORATORY'];
const line=(t,big)=>{const p=$('#lines');p.innerHTML=`<p class="${big?'big':''}">${esc(t)}</p>`};
/* The opening: a ride in through the tunnel as a passenger. The hall comes on zone by zone while the car takes the bend, it stops at the entrance line, and the visitor goes on to the desk */
function play(again){return new Promise(async ok=>{if(again){turn++;hideMenus();lab?.lights(true,{instant:true})}ready=false;hud.inert=true;document.body.dataset.mode='intro';intro.hidden=false;intro.classList.remove('out');
  const end=()=>{tl=null;lab?.rideEnd();for(const k in lab?.P||{})lab.P[k]=1;if(lab){lab.block(small.matches&&!!front());bias(false);lab.go('home',{instant:true})}ready=true;set({seen:true});document.body.dataset.mode='lab';hud.inert=false;intro.classList.add('out');setTimeout(()=>intro.classList.contains('out')&&(intro.hidden=true),700);place('Command centre');ok()};
  if(!lab||flat()){day();line(lines[2],1);await wait(calm()?100:900);return end()}
  if(!again)DARK();lab.block(true);lab.start();const P=lab.P,quick=(state.seen&&!again)||calm();$('#load').hidden=true;
  if(quick){bias(false);await lab.go('home',{instant:true});/* the first pictures take longest: the lamps wait for them, then rise softly */for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);/* the lamps are on in the picture already, so the room takes over with all of them */if(dawnBox().firstChild){for(const k in P)P[k]=1;for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);day();line(lines[2],1);tl=gsap.timeline({onComplete:end}).to({},{duration:calm()?.6:1.1});return}
    tl=gsap.timeline({onComplete:end});const all=Object.keys(P),scr=all.filter(k=>k.startsWith('s_')),t=calm()?.7:1.6;tl.to(P,Object.fromEntries([...all.filter(k=>!scr.includes(k)).map(k=>[k,1]),['duration',t],['ease','sine.inOut']]),0);scr.forEach((k,i)=>tl.to(P,{[k]:1,duration:t*.6,ease:'sine.inOut'},t*.08*i));line(lines[2],1);return}
  if(again){$('#lines').innerHTML='';await lab.dim(0)}DARK();lab.setBias(0,0);await lab.go('home',{instant:true});day();tl=gsap.timeline({onComplete:end});const m=lab.rideIn(tl),h=m.hall,S=(k,t,d=1.1)=>tl.to(P,{['s_'+k]:1,duration:d,ease:'power1.out',onStart:sound.screen},t);
  tl.to(P,{tun:1,run:1,duration:1.8,ease:'sine.inOut'},.3).to(P,{win:.6,duration:1.5},2).call(()=>line(lines[0]),null,m.gate+.6).to(P,{ceil:1,env:.55,duration:1.6,ease:'power2.out',onStart:sound.light},h).to(P,{key:1,env:1,duration:1.8,ease:'power2.out',onStart:sound.light},h+1.0);data.projects.forEach((p,i)=>tl.to(P,{['bay'+i]:1,duration:.9,ease:'power2.out'},h+.7+(5-i)*.24));
  tl.to(P,{shop:1,bench:1,duration:1.4},h+1.4).to(P,{win:1,wall:1,cars:1,duration:1.8},h+1.7).call(()=>line(lines[1]),null,h+1.6).to(P,{holo:1,grid:1,dust:1,duration:1.9,ease:'power2.out',onStart:sound.move},h+2.1);['status','terminal','identity','career','analytics','skills','contact','archive'].forEach((k,i)=>S(k,h+2.0+i*.32));
  tl.to(P,{core:1,duration:1.4,ease:'power2.out',onStart:sound.ready},m.out+.6).call(()=>{line(lines[2],1);bias(false)},null,m.out+.2).to({},{duration:.3},m.end)})}
/* the welcome: one written line, shown a single time to every visitor. JARVIS makes no sound */
const HELLO='Hello, JARVIS here. Anything I can help you with?',greet=()=>{if(!state.welcome)return;set({welcome:false});note(HELLO)};
async function boot(){if(boot.p)return boot.p;boot.p=(async()=>{document.body.dataset.mode='intro';await load();await play();if(!boot.said){boot.said=true;note('JARVIS is online','ok',true);if(!keepTips()&&!small.matches){$('#hint').hidden=false;$('#hint').classList.remove('off');setTimeout(hint,14000)}greet()}arrows();remember({key:'@home',name:'Command centre',run:()=>travel('home')})})();return boot.p}
const hint=()=>$('#hint').classList.add('off');
const keepTips=()=>{try{const k=localStorage.getItem('lab.tips');localStorage.setItem('lab.tips','1');return !!k}catch{return false}};
/* ---------- recruiter mode ---------- */
async function recruiter(v){if(v){helm.off();hideMenus();closeAll();tl?.progress(1);lab?.stop();document.body.dataset.mode='plain';engine();hash('recruiter');scrollTo(0,0);$('#plain h1').focus({preventScroll:true})}else{document.body.dataset.mode=ready?'lab':'intro';hash('');scrollTo(0,0);if(ready){if(!flat())lab?.start();still()}else await boot()}}
/* ---------- buttons and keys ---------- */
document.addEventListener('click',e=>{const v=e.target.closest('[data-travel]');if(v){sound.click();travel(v.dataset.travel)}if(!e.target.closest('#where,#strip'))strip(false);const g=e.target.closest('[data-go]');if(g){e.preventDefault();open(g.dataset.go,g.dataset.arg)}const c=e.target.closest('#chips [data-chip]');if(c){const w=wins.get(c.dataset.chip);if(w)(w===front()?minimise(w):open(w.id,w.arg))}const h=e.target.closest('[data-h]');if(h){step(+h.dataset.h-here);drawLog()}
  if(!e.target.closest('#log,#bell'))$('#log').hidden=true;if(!menu.hidden&&!e.target.closest('#menu,#launch'))showMenu(false)});
const click=(id,f)=>$(id).addEventListener('click',()=>{sound.click();f()});
click('#launch',()=>showMenu());click('#find',()=>openSearch());click('#ask',()=>open('jarvis'));click('#back',()=>step(-1));click('#next',()=>step(1));click('#desk',()=>travel('home'));click('#over',()=>travel('overview'));click('#bell',()=>{const l=$('#log');l.hidden=!l.hidden;$('#bell').classList.remove('new');drawLog()});click('#mute',()=>{const v=!(state.env||state.ui);set({env:v,ui:v});if(v){sound.start();sound.ready()}});click('#where',()=>strip());click('#plainon',()=>recruiter(true));click('#help',()=>$('#tips').hidden=!$('#tips').hidden);click('#tips .x',()=>$('#tips').hidden=true);click('#skip',()=>tl?tl.progress(1):0);
$$('[data-plain]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();recruiter(b.dataset.plain==='on')}));
addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(document.body.dataset.mode==='plain')recruiter(false);isOpen()?closeSearch():openSearch();return}if(document.body.dataset.mode!=='lab'){if(e.key==='Escape'&&tl)tl.progress(1);return}const typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
  if(e.key==='Escape'&&!isOpen()){if((helm.on||helm.flying)&&!front()&&menu.hidden)helm.off();else if(!menu.hidden){showMenu(false);$('#launch').focus()}else if(!$('#log').hidden)$('#log').hidden=true;else if(front())closeWindow(front().id);else if(lab&&lab.place()!=='home')travel('home')}else if(e.key==='/'&&!typing){e.preventDefault();openSearch()}});
/* the machine only turns sound on after a real press, as browsers require */
addEventListener('pointerdown',()=>{if(state.env)sound.start()},{once:true});
watch(o=>{if('tier' in o)root.classList.remove('no3d');dress();if(lab){lab.look=state.look;lab.setReduced(calm())}if('tier' in o&&ready){engine();if(flat())lab?.stop();else if(lab){lab.tier(state.tier);load.t=lab.level;lab.start()}else{note('Starting the 3D view');load().then(()=>{if(lab){for(const k in lab.P)lab.P[k]=1;lab.go('home',{instant:true});lab.start()}})}}});
addEventListener('hashchange',()=>route(location.hash.slice(1)));small.addEventListener('change',()=>{layout();drawStop();still()});addEventListener('resize',()=>!menu.hidden&&layout());
const mac=/Mac|iPhone|iPad/.test(navigator.platform);$('#find kbd').textContent=mac?'⌘K':'Ctrl K';$('#tips .kk').textContent=mac?'⌘ K':'Ctrl K';
function route(h){if(/^p-/.test(h)){if(document.body.dataset.mode!=='plain')recruiter(true).then(()=>$('#'+h)?.scrollIntoView());return}if(h==='recruiter')return recruiter(true);const p=project(h);if(p)return open('projects',h);if(h==='options')h='settings';/* links saved before the assistant was renamed */if(h==='edith')h='jarvis';if(apps[h])return open(h);if(!ready)return boot()}
setup($('#wins'),{apps,source:(app,arg)=>{if(!lab||flat()||small.matches)return null;const p=placeOf(app.id,arg);if(p.startsWith('s_'))return lab.corners(p.slice(2));const s=lab.point(p);if(!s)return null;const q=lab.project(s.mesh.position);if(!q.front)return null;const x=clamp(q.x,80,innerWidth-80),y=clamp(q.y,60,innerHeight-60);return [[x-70,y-3],[x+70,y-3],[x+70,y+3],[x-70,y+3]]}});
dress();drawStop();layout();root.classList.add('on');route(location.hash.slice(1));
