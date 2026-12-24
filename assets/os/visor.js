/* The view from inside a helmet. The faceplate comes down, its eyes light up, and through them the laboratory is seen with a thin label on everything that can be opened.
   Every label follows its object, tells how far away it is and works like a click on the object itself. */
import {$,el,esc,small,calm} from './core.js';
import {sound} from './sound.js';
const wait=ms=>new Promise(r=>setTimeout(r,ms)),SKIP=/^(key_|lab$|down$|papers$|archive$|status$|terminal$|chair$|core$)/,NAME={contact:'Contact',status:'Status'};
/* lab: the 3D view. pick: what a click on an object does. busy: a window is open in front */
export function visor({lab,pick,busy,named}){
  let on=false,moving=false,list=null,n=0,rem=16,front=null;
  const box=el(`<div id="visor" class="ui" hidden>
    <svg class="rim" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><path class="d" fill-rule="evenodd" d="M0 0H1600V900H0ZM150 26Q60 30 44 120Q18 300 22 470Q26 640 70 760Q96 846 190 862Q420 880 610 880L690 858H910L990 880Q1180 880 1410 862Q1504 846 1530 760Q1574 640 1578 470Q1582 300 1556 120Q1540 30 1450 26Q1130 12 800 12Q470 12 150 26Z"/><path class="l" d="M44 300V120Q60 30 150 26H420M1180 26H1450Q1540 30 1556 120V300M70 640V760Q96 846 190 862H420M1180 862H1410Q1504 846 1530 760V640"/></svg>
    <div class="marks" role="group" aria-label="What you see"></div><button class="btn off">Take off the helmet</button>
    <svg class="face" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="vf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0c0e"/><stop offset=".42" stop-color="#1b2024"/><stop offset=".6" stop-color="#14181b"/><stop offset="1" stop-color="#050607"/></linearGradient></defs>
      <path fill="url(#vf)" fill-rule="evenodd" d="M-400 -300H2000V1200H-400ZM400 382L742 422L800 450L858 422L1200 382L1168 486L862 520L800 504L738 520L432 486Z"/>
      <path class="g" d="M400 382L742 422L800 450L858 422L1200 382L1168 486L862 520L800 504L738 520L432 486Z"/><path class="s" d="M800 -300V450M800 504V1200M400 382L250 250V-300M1200 382L1350 250V-300M432 486L330 640L420 1200M1168 486L1270 640L1180 1200M600 700H1000M620 730H980M640 760H960"/></svg></div>`);
  document.body.append(box);const face=$('.face',box),marks=$('.marks',box);
  /* one label for every object worth a look */
  const make=()=>{list=lab().spots.filter(s=>!SKIP.test(s.id)&&s.act!=='none').map(s=>{const b=el(`<button hidden><i></i><b><span></span><strong>${esc(NAME[s.id]||s.label)}</strong><em></em></b></button>`);marks.append(b);const m={s,b,em:$('em',b),sp:$('span',b),at:s.top.clone(),rank:/^(suit_veloxa|ferrari|skills)$/.test(s.id)?0:/^suit_/.test(s.id)||s.ride||/^(career|identity|analytics|contact)$/.test(s.id)?1:2,w:0,seen:false,d:0};m.at.y-=s.size[1]*.10;b.addEventListener('click',()=>{sound.click();pick(s)});return m})};
  const layout=()=>{const L=lab(),W=innerWidth,H=innerHeight,max=small.matches?5:W>1040?16:10,put=[];let k=0,near=null,nd=170;
    /* the label nearest to the middle of the view also says what it is. It gets its place first, so no other label runs into it */
    for(const m of list){const p=L.project(m.at);m.x=p.x;m.y=p.y;m.d=L.cam.position.distanceTo(m.at);m.ok=p.front&&p.x>34&&p.x<W-34&&p.y>120&&p.y<H-130&&m.d<24&&m.d>1.1;const c=Math.hypot(p.x-W/2,p.y-H*.46)-(m===front?26:0);if(m.ok&&c<nd){nd=c;near=m}}
    if(front!==near){if(front){front.b.classList.remove('near');front.sp.textContent='';front.w=0}front=near}
    if(near){const t=small.matches?'':near.s.text||'';if(near.sp.textContent!==t){near.sp.textContent=t;near.w=0}near.b.classList.add('near')}
    for(const m of [...list].sort((a,b)=>!a.rank-!b.rank?!b.rank-!a.rank:(b===near)-(a===near)||a.rank-b.rank||(a.d-(a.seen?.8:0))-(b.d-(b.seen?.8:0)))){let v=m.ok&&k<max;if(v){if(!m.w){m.b.hidden=false;const q=$('b',m.b);if(!m.em.textContent)m.em.textContent='00.0 m';m.w=q.offsetWidth+10;m.h=q.offsetHeight}const r=[m.x-8,m.y-rem*1.45-m.h,m.x+m.w,m.y-rem*1.45+3];if(r[2]>W-8&&m.x-m.w>8){r[0]-=m.w;r[2]-=m.w;m.left=true}else m.left=false;v=!put.some(q=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]);if(v){put.push(r);k++}}
      if(m.seen!==v||m.b.hidden===v){m.seen=v;m.b.hidden=!v}if(v){m.b.classList.toggle('left',m.left);const t=m.d<10?m.d.toFixed(1):Math.round(m.d);m.em.textContent=t+' m'}}};
  const tick=()=>{if(!on||!list)return;const off=busy();marks.classList.toggle('off',off);if(off)return;if(!(n++%8))layout();const L=lab();for(const m of list)if(m.seen){const p=L.project(m.at);if(!p.front){m.b.hidden=true;m.seen=false;continue}m.b.style.transform=`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`}};
  const run=(a,b,ms,ease)=>face.animate([a,b],{duration:ms,easing:ease,fill:'forwards'}).finished,UP={transform:'translateY(-115%)'},SHUT={transform:'none',opacity:1},WIDE={transform:'scale(30)',opacity:0};
  const wear=async()=>{const L=lab();if(on||moving||!L)return;moving=true;list||make();box.hidden=false;box.classList.remove('lit');
    if(calm()){face.style.opacity=0;await L.go('visor',{instant:true});on=true}
    else{face.style.opacity='';await run(UP,SHUT,430,'cubic-bezier(.55,0,.85,.45)');sound.lock?.(3);L.go('visor',{instant:true});await wait(320);box.classList.add('lit');sound.power?.(1);await wait(620);on=true;run(SHUT,WIDE,820,'cubic-bezier(.7,0,.9,.6)')}
    L.worn=true;rem=parseFloat(getComputedStyle(document.documentElement).fontSize)||16;list.forEach(m=>m.w=0);document.body.classList.add('visor');named('Helmet view');n=0;moving=false;setTimeout(()=>on&&$('.off',box).focus({preventScroll:true}),calm()?0:700)};
  const off=async()=>{if(!on||moving)return;const L=lab();moving=true;on=false;L.worn=false;/* whoever did not walk away stands in front of the cabinet again */const back=()=>{if(L.place()==='visor'){L.go('helmets',{instant:true});named('Helmet display')}};document.body.classList.remove('visor');if(!calm()){box.classList.remove('lit');await run(WIDE,SHUT,380,'cubic-bezier(.1,.5,.3,1)');sound.lock?.(3);back();await wait(260);await run(SHUT,UP,420,'cubic-bezier(.4,0,.3,1)')}else back();box.hidden=true;moving=false};
  $('.off',box).addEventListener('click',off);
  return {wear,off,tick,get on(){return on}}}
