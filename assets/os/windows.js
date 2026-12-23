/* The window system. A window grows out of the monitor or object it belongs to, by bending its four corners from there to its place on screen. */
import {$,$$,el,esc,icon,small,calm,tell,on,clamp} from './core.js';
import {sound} from './sound.js';
const gsap=window.gsap;
/* 3D matrix that lays a w×h box onto four screen points */
function onto(w,h,[a,b,c,d]){
  const adj=m=>[m[4]*m[8]-m[5]*m[7],m[2]*m[7]-m[1]*m[8],m[1]*m[5]-m[2]*m[4],m[5]*m[6]-m[3]*m[8],m[0]*m[8]-m[2]*m[6],m[2]*m[3]-m[0]*m[5],m[3]*m[7]-m[4]*m[6],m[1]*m[6]-m[0]*m[7],m[0]*m[4]-m[1]*m[3]],mul=(p,q)=>{const r=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)r.push(p[i*3]*q[j]+p[i*3+1]*q[3+j]+p[i*3+2]*q[6+j]);return r},mv=(m,v)=>[0,1,2].map(i=>m[i*3]*v[0]+m[i*3+1]*v[1]+m[i*3+2]*v[2]);
  const base=(p,q,r,s)=>{const m=[p[0],q[0],r[0],p[1],q[1],r[1],1,1,1],v=mv(adj(m),[s[0],s[1],1]);return mul(m,[v[0],0,0,0,v[1],0,0,0,v[2]])};
  const t=mul(base(a,b,d,c),adj(base([0,0],[w,0],[0,h],[w,h]))),k=t[8]||1;return `matrix3d(${[t[0],t[3],0,t[6],t[1],t[4],0,t[7],0,0,1,0,t[2],t[5],0,t[8]].map(x=>(x/k).toFixed(7)).join()})`}
const rect=w=>{const {x,y,w:a,h:b}=w.box;return [[x,y],[x+a,y],[x+a,y+b],[x,y+b]]};
export const wins=new Map();let top=20,layer,source=()=>null,apps={};
export function setup(root,o){layer=root;apps=o.apps;source=o.source;addEventListener('resize',()=>wins.forEach(w=>{place(w);put(w)}))}
const area=()=>({w:innerWidth,h:innerHeight,t:small.matches?0:68,b:small.matches?0:84});
function place(w){const a=area();if(small.matches){w.box={x:0,y:0,w:a.w,h:a.h};return}
  if(w.max){w.box={x:16,y:a.t,w:a.w-32,h:a.h-a.t-a.b};return}
  const [W,H]=w.app.size||[880,620],ww=Math.min(w.user?.w||(w.side&&a.w>1040?Math.min(W,a.w*.6):W),a.w-32),hh=Math.min(w.user?.h||H,a.h-a.t-a.b);let x,y;
  if(w.user?.x!=null){x=clamp(w.user.x,8-ww+120,a.w-120);y=clamp(w.user.y,8,a.h-60)}else{const n=[...wins.values()].filter(q=>q!==w&&!q.min&&q.side===w.side).length%4,side=w.side&&a.w>1040;x=(side?a.w-ww-Math.max(24,a.w*.035):(a.w-ww)/2)-n*26;y=a.t+(a.h-a.t-a.b-hh)/2+n*24;y=Math.min(y,a.h-a.b-hh+20)}
  w.box={x:Math.round(x),y:Math.round(y),w:Math.round(ww),h:Math.round(hh)}}
const put=w=>{Object.assign(w.el.style,{left:w.box.x+'px',top:w.box.y+'px',width:w.box.w+'px',height:w.box.h+'px'});w.el.classList.toggle('max',!!w.max)};
function morph(w,from,dir){return new Promise(ok=>{const e=w.el;w.tl?.kill();if(calm()||!from){gsap.fromTo(e,{opacity:dir>0?0:1},{opacity:dir>0?1:0,duration:calm()?.12:.3,onComplete:ok});return}
  const {x,y,w:a,h:b}=w.box,to=rect(w),k={v:dir>0?0:1},loc=q=>q.map(([p,r])=>[p-x,r-y]);e.style.transformOrigin='0 0';e.classList.add('morph');
  const f=()=>{const t=k.v,pts=loc(from).map((p,i)=>{const s=clamp(t*1.25-(i===0||i===1?.0:.25)*(1-t)),g=[to[i][0]-x,to[i][1]-y];return [p[0]+(g[0]-p[0])*s,p[1]+(g[1]-p[1])*s]});e.style.transform=onto(a,b,pts);e.style.opacity=clamp(t*3+.12);e.style.setProperty('--boot',1-t)};f();
  w.tl=gsap.to(k,{v:dir>0?1:0,duration:dir>0?.72:.42,ease:dir>0?'expo.out':'power2.in',onUpdate:f,onComplete(){e.style.transform='';e.style.opacity=dir>0?'':0;e.classList.remove('morph');ok()}})})}
export function focus(w){if(!w)return;w.el.style.zIndex=++top;wins.forEach(q=>q.el.classList.toggle('front',q===w));tell('front',w.id);tell('windows')}
export const front=()=>[...wins.values()].filter(w=>!w.min).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex)[0];
export function openWindow(id,arg,{side=false,from,quick=false}={}){
  const app=apps[id];let w=wins.get(id);
  if(w){w.arg=arg??w.arg;w.side=side;if(w.min)restore(w);if(arg!=null)w.show?.(arg);focus(w);w.el.focus({preventScroll:true});return w}
  const e=el(`<section class="win" role="dialog" tabindex="-1" aria-label="${esc(app.name)}" data-app="${id}"><header><span class="ico">${icon[id]}</span><h2>${esc(app.name)}</h2><span class="file">${app.file}</span><div class="ctl"><button data-w="min" aria-label="Minimise ${esc(app.name)}">${icon.min}</button><button data-w="max" aria-label="Maximise ${esc(app.name)}">${icon.max}</button><button data-w="close" aria-label="Close ${esc(app.name)}">${icon.close}</button></div></header><div class="body"></div><i class="grip" aria-hidden="true"></i></section>`);
  w={id,app,el:e,arg,side,back:document.activeElement,off:[]};wins.set(id,w);layer.append(e);place(w);put(w);
  const body=$('.body',e);w.body=body;w.show=app.render(body,{arg,win:w,clean:f=>w.off.push(f)})||null;
  e.addEventListener('pointerdown',()=>front()!==w&&focus(w),true);
  $('.ctl',e).addEventListener('click',q=>{const b=q.target.closest('button');if(b)({min:()=>minimise(w),max:()=>maximise(w),close:()=>closeWindow(id)})[b.dataset.w]()});
  $('header',e).addEventListener('dblclick',q=>!q.target.closest('button')&&maximise(w));drag(w);
  focus(w);sound.open();const q=from||source(app,arg);morph(w,q,1).then(()=>{tell('opened',id)});e.focus({preventScroll:true});return w}
function drag(w){const h=$('header',w.el),g=$('.grip',w.el);let s=null;
  const down=mode=>e=>{if(small.matches||e.target.closest('button')||e.button)return;if(w.max&&mode==='move')return;s={mode,x:e.clientX,y:e.clientY,b:{...w.box}};e.currentTarget.setPointerCapture(e.pointerId);w.el.classList.add('held');e.preventDefault();front()!==w&&focus(w)},
    move=e=>{if(!s)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(s.mode==='move')w.user={...w.user,x:s.b.x+dx,y:s.b.y+dy,w:s.b.w,h:s.b.h};else{w.user={x:s.b.x,y:s.b.y,w:clamp(s.b.w+dx,360,innerWidth-s.b.x-8),h:clamp(s.b.h+dy,260,innerHeight-s.b.y-8)}}place(w);put(w);tell('resized',w.id)},up=()=>{s=null;w.el.classList.remove('held')};
  for(const [n,m] of [[h,'move'],[g,'size']]){n.addEventListener('pointerdown',down(m));n.addEventListener('pointermove',move);n.addEventListener('pointerup',up);n.addEventListener('pointercancel',up)}}
export function maximise(w){if(small.matches)return;w.max=!w.max;const a={...w.box};place(w);const b=w.box;$('[data-w=max]',w.el).setAttribute('aria-label',(w.max?'Restore ':'Maximise ')+w.app.name);focus(w);if(calm()){put(w);return}gsap.fromTo(w.el,{left:a.x,top:a.y,width:a.w,height:a.h},{left:b.x,top:b.y,width:b.w,height:b.h,duration:.42,ease:'power3.out',onComplete(){put(w);tell('resized',w.id)}})}
const chip=w=>{const c=$(`[data-chip="${w.id}"]`);if(!c)return null;const r=c.getBoundingClientRect();return [[r.left,r.top],[r.right,r.top],[r.right,r.bottom],[r.left,r.bottom]]};
export async function minimise(w){w.min=true;tell('windows');sound.close();await morph(w,chip(w)||[[innerWidth/2-40,innerHeight],[innerWidth/2+40,innerHeight],[innerWidth/2+40,innerHeight],[innerWidth/2-40,innerHeight]],-1);w.el.hidden=true;$(`[data-chip="${w.id}"]`)?.focus();tell('settled')}
export function restore(w){if(!w.min)return focus(w);w.min=false;w.el.hidden=false;place(w);put(w);sound.open();morph(w,chip(w),1);focus(w);w.el.focus({preventScroll:true})}
export async function closeWindow(id,{silent}={}){const w=wins.get(id);if(!w||w.gone)return;w.gone=true;if(!silent)sound.close();w.el.inert=true;tell('windows');if(!w.min)await morph(w,source(w.app,w.arg),-1);w.off.forEach(f=>f());w.el.remove();wins.delete(id);tell('windows');tell('closed',id);const n=front();if(n){focus(n);n.el.focus({preventScroll:true})}else(w.back?.offsetWidth&&w.back!==document.body?w.back:$('#lab')).focus({preventScroll:true})}
/* slide a window aside so the next one can be read beside it */
export function nudge(id,x){const w=wins.get(id);if(!w||small.matches||w.max)return;w.user={x,y:w.box.y,w:w.box.w,h:w.box.h};place(w);if(calm())return put(w);gsap.to(w.el,{left:w.box.x,top:w.box.y,duration:.6,ease:'power3.out',onComplete:()=>put(w)})}
export const closeAll=()=>[...wins.keys()].forEach(k=>closeWindow(k,{silent:true}));
