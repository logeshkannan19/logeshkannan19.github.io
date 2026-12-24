/* Names for the suit in parts: every skill has one piece of the hologram, with a thin line from the piece to its name. A click on either opens the skill. */
import {data,$,el,esc,small} from './core.js';
import {uses} from './apps.js';
import {sound} from './sound.js';
/* which piece carries which skill. Data: shoulders and upper arms. Machine learning: chest, helmet, face, back. Analytics: forearms and hands. Logistics: shins and boots. Strategy: waist, hips, thighs */
const SLOT=[[6,7,8,9],[2,1,0,3],[10,11,12,13],[16,17,18,19],[4,5,14,15]],SVG='http://www.w3.org/2000/svg';
export function callouts({lab,pick,busy}){
  const box=el(`<div id="parts" class="ui" hidden><svg aria-hidden="true"></svg><div role="group" aria-label="Skills, each one a part of the suit"></div><p aria-live="polite"></p></div>`),svg=$('svg',box),row=$('div',box),text=$('p',box),path=c=>{const p=document.createElementNS(SVG,'path');p.setAttribute('class',c);svg.append(p);return p},line=path('a'),dots=path('d'),bright=path('h');document.body.append(box);
  const list=data.skills.flatMap(([g,s],a)=>s.map((name,b)=>({i:SLOT[a][b],name,group:g,seen:uses(name).map(p=>p.name)}))).filter(m=>m.i!=null),of=[];let hot=-1,n=0,wide=0;
  const tell=()=>{const m=of[hot];text.innerHTML=m?`<strong>${esc(m.name)}</strong><span>${esc(m.group)}${m.seen.length?`, seen in ${esc(m.seen.length>3?m.seen.length+' projects':m.seen.join(', ').replace(/, ([^,]*)$/,' and $1'))}`:''}</span>`:'<strong>Skills</strong><span>Drag to spin the suit. Click a part to see where the skill is used</span>'};
  const point=i=>{if(i===hot)return;hot=i;lab().parts.point(i);for(const m of list)m.b.classList.toggle('on',m.i===i);tell()};
  for(const m of list){of[m.i]=m;m.b=el(`<button>${esc(m.name)}</button>`);row.append(m.b);/* only a mouse that really moves counts, not a name that slides under a resting one */m.b.addEventListener('pointerenter',e=>e.pointerType!=='touch'&&(e.movementX||e.movementY)&&point(m.i));m.b.addEventListener('pointerleave',()=>hot===m.i&&!m.b.matches(':focus-visible')&&point(-1));m.b.addEventListener('focus',()=>{if(m.b.matches(':focus-visible')){lab().parts.show(m.i);point(m.i)}});m.b.addEventListener('blur',()=>point(-1));m.b.addEventListener('click',()=>{sound.click();pick(m.name)})}
  tell();
  /* names stand in two columns, in the order of their pieces from top to bottom, and never touch each other */
  const layout=()=>{const L=lab(),H=L.parts,W=innerWidth,h=innerHeight,s=small.matches,c=H.centre(),m=L.project(c),e=L.project(c.clone().add(L.right().multiplyScalar(H.reach))),reach=Math.abs(e.x-m.x);if(!wide){for(const q of list)q.w=q.b.offsetWidth;wide=Math.max(...list.map(q=>q.w))}
    const gap=s?6:Math.min(90,W*.05),x=[Math.max(m.x-reach-gap,wide+(s?8:24)),Math.min(m.x+reach+gap,W-wide-(s?8:24))],top=s&&h>500?96:84,end=h-(s&&h>500?196:h<500?70:150);
    for(const q of list){const d=q.p.x-m.x;if(q.side==null||Math.abs(d)>10)q.side=d>0?1:0}
    /* never more than half and two on one side */for(const a of [0,1]){const g=list.filter(q=>q.side===a);if(g.length>12)g.sort((p,q)=>Math.abs(p.p.x-m.x)-Math.abs(q.p.x-m.x)).slice(0,g.length-12).forEach(q=>q.side=1-a)}
    for(const a of [0,1]){const g=list.filter(q=>q.side===a).sort((p,q)=>p.p.y-q.p.y),step=Math.min(s?27:33,(end-top)/Math.max(1,g.length-1));let y=-1e9;for(const q of g){y=q.ty=Math.max(q.p.y,y+step,top)}y=end+step;for(const q of [...g].reverse())y=q.ty=Math.min(q.ty,y-step);for(const q of g)q.tx=x[a]}};
  const tick=()=>{const L=lab(),H=L?.parts;if(!H)return;const show=H.on&&!busy()&&L.place()==='parts';if(box.hidden===show){box.hidden=!show;if(show){n=0;wide=0;for(const m of list){m.side=null;m.x=null}}else if(hot>=0)point(-1)}if(!show)return;
    for(const m of list)m.p=L.project(H.where(m.i));if(!(n++%4))layout();const k=H.out;box.style.setProperty('--o',k.toFixed(3));let a='',d='',b='';
    for(const m of list){if(m.x==null){m.x=m.tx;m.y=m.ty}m.x+=(m.tx-m.x)*.16;m.y+=(m.ty-m.y)*.16;m.b.style.transform=`translate(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px) translate(${m.side?0:-100}%,-50%)`;const l=`M${(m.x+(m.side?-5:5)).toFixed(1)} ${m.y.toFixed(1)}L${m.p.x.toFixed(1)} ${m.p.y.toFixed(1)}`,o=`M${m.p.x.toFixed(1)} ${m.p.y.toFixed(1)}h.01`;if(m.i===hot)b+=l;else a+=l;d+=o}
    line.setAttribute('d',a||'M0 0');dots.setAttribute('d',d);bright.setAttribute('d',b||'M0 0')};
  return {tick,point,open(i){if(of[i]){sound.click();pick(of[i].name)}}}}
