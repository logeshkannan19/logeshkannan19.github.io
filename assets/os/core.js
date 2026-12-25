/* Shared state, small helpers and the icon set. Settings are kept in this browser only. */
import data from '../data.js';
export {data};
/* the visitor's own clock and time zone, wherever the site is opened */
export const zone=()=>{const z=Intl.DateTimeFormat().resolvedOptions().timeZone||'';return /^(Etc|UTC|GMT)|^$/.test(z)?'':z.split('/').pop().replace(/_/g,' ').replace('Calcutta','Kolkata')};
export const clock=short=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',...(short?{}:{second:'2-digit'})}).format(new Date());
/* what JARVIS says first depends on the visitor's own time of day */
export const hello=()=>{const h=new Date().getHours();return h>=5&&h<12?'Good morning':h>=12&&h<17?'Good afternoon':'Good evening'};
export const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
export const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const el=(html)=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const project=id=>data.projects.find(p=>p.id===id);
/* every suit has a number, counted from left to right along the gallery */
/* the suits with a front that opens, see lab/step.js */
export const OPENS=['retainiq','personax','sovereign','veloxa'];
export const mark=id=>'MARK '+['I','II','III','IV','V','VI'][data.projects.length-1-data.projects.findIndex(p=>p.id===id)];
export const url=p=>new URL('../../'+p,import.meta.url).href;
/* true on the real site and on this computer, false inside previews that cannot save files */
export const own=/(^|\.)logeshkannan\.com$|\.github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
const first={tier:'auto',motion:matchMedia('(prefers-reduced-motion:reduce)').matches?'less':'full',contrast:matchMedia('(prefers-contrast:more)').matches,text:1,travel:true,hints:true,look:1,env:false,ui:false,song:true,volume:.6,seen:false};
let kept={};try{kept=JSON.parse(localStorage.getItem('lab.settings'))||{}}catch{}
const subs=new Set();
export const state={...first,...kept};
export function set(o){Object.assign(state,o);try{localStorage.setItem('lab.settings',JSON.stringify(state))}catch{}subs.forEach(f=>f(o))}
export const reset=()=>set({...first,seen:true});
export const watch=f=>(subs.add(f),()=>subs.delete(f));
export const keep={get(k,d){try{return JSON.parse(localStorage.getItem('lab.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('lab.'+k,JSON.stringify(v))}catch{}}};
export const small=matchMedia('(max-width:820px),(max-height:480px)'), touch=matchMedia('(pointer:coarse)');
export const calm=()=>state.motion==='less';
/* what the running laboratory reports about itself */
export const live={fps:0,mode:'',term:[],state:'Ready',started:performance.now()};
/* a tiny message line between modules */
const ears={};export const on=(k,f)=>((ears[k]??=new Set()).add(f),()=>ears[k].delete(f)),tell=(k,v)=>ears[k]?.forEach(f=>f(v));

const I=(d,x='')=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}${x}</svg>`;
export const icon={
  identity:I('<circle cx="12" cy="8.5" r="3.6"/><path d="M4.8 20c.7-3.9 3.6-6 7.2-6s6.500 2.100 7.200 6"/>'),career:I('<path d="M4 19V5M4 8h9M4 13h13M4 18h7"/><circle cx="16" cy="8" r="1.600"/><circle cx="20" cy="13" r="1.600"/>'),
  analytics:I('<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/>'),skills:I('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/>'),
  projects:I('<path d="M6 5.500c1.800-1.300 3.800-2 6-2s4.200.7 6 2l.5 7.500-2.500 6-2.500 1.500h-3L8 19l-2.500-6zM7.800 11l3 1.300M16.200 11l-3 1.300M10 17h4"/>'),
  laboratory:I('<path d="M9.500 3.500v5.700L4.600 18c-.8 1.500.1 2.500 1.700 2.500h11.400c1.600 0 2.500-1 1.700-2.500l-4.900-8.800V3.500M8 3.500h8M7.500 14.500h9"/>'),certificates:I('<rect x="3.500" y="4" width="17" height="12" rx="1.200"/><path d="M7 8h7M7 11h4"/><circle cx="16" cy="14" r="2.600"/><path d="M14.500 16.200V21l1.500-1.200 1.500 1.200v-4.800"/>'),archives:I('<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="3"/><path d="M12 3.500V9M12 15v5.500M3.500 12H9M15 12h5.500"/>'),
  resume:I('<path d="M6 3.500h8l4 4v13H6zM14 3.500v4h4M9 12h6M9 15.500h6"/>'),contact:I('<path d="M3.500 6h17v12h-17zM3.500 7l8.500 6 8.500-6"/>'),terminal:I('<path d="M3.500 5h17v14h-17zM7 9.500l3 2.500-3 2.500M12.500 15H17"/>'),
  settings:I('<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>'),jarvis:I('<circle cx="12" cy="12" r="2.500"/><path d="M12 5.500a6.500 6.500 0 0 1 6.500 6.500M12 18.500A6.500 6.500 0 0 1 5.500 12M12 2.500v0M21.500 12v0M2.500 12v0M12 21.500v0"/>'),
  search:I('<circle cx="11" cy="11" r="6"/><path d="M15.500 15.500L20 20"/>'),bell:I('<path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10.500 21h3"/>'),back:I('<path d="M14.500 6l-6 6 6 6"/>'),next:I('<path d="M9.500 6l6 6-6 6"/>'),home:I('<path d="M3.500 17.500a8.500 8.500 0 0 1 17 0M7.500 17.500a4.500 4.500 0 0 1 9 0"/>'),
  eye:I('<path d="M4 9.500l8-4.500 8 4.500-8 4.500zM4 14.500L12 19l8-4.500"/>'),sound:I('<path d="M4 9.500v5h3.500L12 18V6L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>'),mute:I('<path d="M4 9.500v5h3.500L12 18V6L7.500 9.500zM16 10l4 4M20 10l-4 4"/>'),
  help:I('<circle cx="12" cy="12" r="8.500"/><path d="M9.700 9.500a2.400 2.400 0 1 1 3.500 2.100c-.8.500-1.200 1-1.200 1.900M12 16.500v0"/>'),min:I('<path d="M6 16h12"/>'),max:I('<path d="M6 6h12v12H6z"/>'),close:I('<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>'),mic:I('<path d="M9.500 6a2.500 2.500 0 0 1 5 0v5a2.500 2.500 0 0 1-5 0zM6 11a6 6 0 0 0 12 0M12 17v3.500"/>'),
  out:I('<path d="M8 8h8v8M16 8L7 17"/>'),apps:I('<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4"/><path d="M12 3.500v2M12 18.500v2M3.500 12h2M18.500 12h2"/>'),person:I('<path d="M4 6h16v13H4zM9 6V4h6v2M4 12h16"/>'),play:I('<path d="M8 5.500l10 6.500-10 6.500z"/>'),copy:I('<path d="M8.500 8.500h11v11h-11zM5 15.500H4.500v-11h11V5"/>')};
/* links out are always marked and always open beside the laboratory */
export const link=(u,t,c='btn')=>`<a class="${c}" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}${icon.out}</a>`;
export async function copy(text){try{await navigator.clipboard.writeText(text);return true}catch{const t=el('<textarea style="position:fixed;opacity:0"></textarea>');t.value=text;document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch{}t.remove();return ok}}
