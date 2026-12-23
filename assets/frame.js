/* The frame around every page: page changes, text that rolls into place, pictures that arrive in squares, and the stage on the left. */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement, moving=root.classList.contains('motion');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), noise=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const keep={get:k=>{try{return sessionStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch{}}};

/* ---------- Page change: small squares fill the screen from the middle, then clear the same way ---------- */
const Wipe=(()=>{
  let cv,x,img,c=0,r=0,order,ink,raf=0,at=0,goal=0,then=null,from=0,t0=0,span=1; const S=8;
  const size=()=>{
    if(!cv){cv=document.createElement('canvas');cv.className='wipe';cv.setAttribute('aria-hidden','true');document.body.append(cv);x=cv.getContext('2d')}
    const C=Math.ceil(innerWidth/S),R=Math.ceil(innerHeight/S); if(C!==c||R!==r){
      c=cv.width=C; r=cv.height=R; cv.style.width=C*S+'px'; cv.style.height=R*S+'px'; img=x.createImageData(C,R); order=new Float32Array(C*R); const far=Math.hypot(C,R)/2;
      for(let i=0;i<C*R;i++) order[i]=Math.hypot(i%C-C/2,(i/C|0)-R/2)/far*.62+noise(i)*.38;
    }
    ink=getComputedStyle(cv).color.match(/[\d.]+/g).map(Number);
  };
  const paint=()=>{                                              // 0..1 fills, 1..2 clears
    const d=img.data, fill=at<=1, e=fill?at:at-1;
    for(let i=0;i<order.length;i++){const k=i*4,on=(order[i]<e)===fill,lift=(i%c+(i/c|0))%2*16;d[k]=ink[0]+lift;d[k+1]=ink[1]+lift;d[k+2]=ink[2]+lift;d[k+3]=on?255:0}
    x.putImageData(img,0,0);
  };
  const frame=t=>{
    raf=0; const p=clamp((t-t0)/span); at=from+(goal-from)*p; paint(); if(p<1){raf=requestAnimationFrame(frame);return}
    if(goal===2){cv.style.display='none';at=0} const f=then; then=null; f&&f();
  };
  const go=(a,b,ms)=>new Promise(done=>{size();cv.style.display='block';from=a;goal=b;span=ms;const was=then;then=done;was&&was();t0=performance.now();at=a;paint();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)});
  return {cover:()=>go(at>1?2-at:at,1,380),clear:()=>go(1,2,560),drop(){if(cv){cancelAnimationFrame(raf);cv.style.display='none'}at=0;root.classList.remove('wiped')}};
})();
/* From one page to another: this page fills up, the next one starts filled and clears */
if(moving){
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]'); if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target) return;
    const u=new URL(a.href,location.href); if(u.origin!==location.origin||!/^https?:$/.test(u.protocol)||u.pathname===location.pathname||/\/sites\//.test(u.pathname)) return;
    e.preventDefault(); Wipe.cover().then(()=>{keep.set('wipe','1');location.href=u.href;setTimeout(()=>Wipe.drop(),4000)});
  });
  addEventListener('pageshow',e=>{if(e.persisted) Wipe.drop()});
}
const arriving=root.classList.contains('wiped');
function arrive(){if(!arriving) return; const w=Wipe.clear(); root.classList.remove('wiped'); return w}

/* ---------- Words that roll into place ---------- */
const odd='#%&*+=/<>0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
function scramble(el,ms=420){
  if(!moving) return; const say=el.dataset.say||(el.dataset.say=el.textContent), t0=performance.now(); clearInterval(el.roll);
  el.roll=setInterval(()=>{
    const p=(performance.now()-t0)/ms; if(p>=1){clearInterval(el.roll);el.textContent=say;return}
    el.textContent=[...say].map((ch,i)=>ch===' '||i/say.length<p*1.15-.15?ch:odd[Math.random()*odd.length|0]).join('');
  },36);
}
/* The words on screen roll. A copy that never changes is there for screen readers. */
$$('[data-roll]').forEach(el=>{
  const s=document.createElement('span'), r=document.createElement('span'); s.textContent=r.textContent=el.textContent.trim(); s.setAttribute('aria-hidden','true'); s.className='roll'; r.className='read'; el.replaceChildren(s,r);
  const host=el.closest('a,button')||el; host.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse') scramble(s)}); host.addEventListener('focus',()=>{if(host.matches(':focus-visible')) scramble(s)});
});

/* ---------- Pictures arrive in squares ---------- */
function dissolve(el){
  const w=el.clientWidth,h=el.clientHeight; if(!w||el.dataset.in) return; el.dataset.in='1';
  const S=Math.max(10,Math.round(w/54)), c=Math.ceil(w/S), r=Math.ceil(h/S), cv=document.createElement('canvas'); cv.className='veil'; cv.width=c; cv.height=r; cv.style.width=c*S+'px'; cv.style.height=r*S+'px';
  const x=cv.getContext('2d'); el.append(cv); x.fillStyle=getComputedStyle(cv).color; x.fillRect(0,0,c,r); el.classList.add('in');
  const list=Array.from({length:c*r},(_,i)=>[i,(1-(i/c|0)/r)*.45+noise(i*1.7)*.55]).sort((a,b)=>a[1]-b[1]); let n=0; const t0=performance.now();
  requestAnimationFrame(function f(t){const p=clamp((t-t0)/820);while(n<list.length&&list[n][1]<=p){const i=list[n++][0];x.clearRect(i%c,i/c|0,1,1)}p<1?requestAnimationFrame(f):cv.remove()});
}
const once=(f,low)=>{const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){o.unobserve(e.target);f(e.target)}}),{rootMargin:`0px 0px -${low}% 0px`});return o};
if(moving){
  const pics=once(dissolve,12); $$('[data-veil]').forEach(el=>pics.observe(el));
  /* Headings slide up from behind their own line */
  const heads=once(el=>el.classList.add('in'),8);
  $$('[data-rise]').forEach(el=>{
    const words=el.textContent.trim().split(/\s+/); el.replaceChildren(...words.flatMap((w,i)=>{const o=document.createElement('span'),s=document.createElement('span');o.className='w';s.textContent=w;s.style.setProperty('--i',Math.min(i,16));o.append(s);return i?[' ',o]:[o]})); heads.observe(el);
  });
}

/* ---------- The square that follows the mouse ---------- */
if(moving&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  const q=document.createElement('i'); q.className='follow'; q.setAttribute('aria-hidden','true'); document.body.append(q); let x=0,y=0,X=0,Y=0,raf=0,on=false;
  const f=()=>{raf=0;x+=(X-x)*.24;y+=(Y-y)*.24;q.style.transform=`translate(${x}px,${y}px)`;if(Math.abs(X-x)+Math.abs(Y-y)>.2) raf=requestAnimationFrame(f)};
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse') return;X=e.clientX;Y=e.clientY;if(!on){on=true;x=X;y=Y;q.classList.add('on')}q.classList.toggle('big',!!e.target.closest?.('a,button,label,summary'));if(!raf) raf=requestAnimationFrame(f)},{passive:true});
  root.addEventListener('pointerleave',()=>{on=false;q.classList.remove('on')});
}

/* ---------- The stage ---------- */
const holder=$('.stage'), corner=$('.stage .corner');
const stage=new Stage($('.stage canvas'),{still:!moving,onbox:c=>{const [x,y]=c[0],[X,Y]=c[1];corner.style.transform=`translate(${x}px,${y}px) rotate(${Math.atan2(Y-y,X-x)}rad) translateY(-100%)`}});
if(!stage.gl) root.classList.add('no-gl');
let atX=null, atY=0; addEventListener('pointerdown',e=>{atX=e.clientX;atY=e.clientY},{passive:true});
addEventListener('pointermove',e=>{
  const far=atX==null?0:Math.hypot(e.clientX-atX,e.clientY-atY); atX=e.clientX; atY=e.clientY;
  const r=holder.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top, near=x>=0&&y>=0&&x<=r.width&&y<=r.height&&!e.target.closest?.('.panel');
  if(e.pointerType==='mouse'||near) stage.point(x,y,near?Math.min(1,far/26)*.5:0,near);
},{passive:true});
root.addEventListener('pointerleave',()=>stage.leave());
let lastY=scrollY; addEventListener('scroll',()=>{const d=scrollY-lastY;lastY=scrollY;stage.speed(clamp(d/innerHeight,-.4,.4)*2.2)},{passive:true});
Look.on(()=>stage.paint());
/* What is being read decides what the squares stand as */
const marks=new Map(); let reading=null;
function name(say){if(say==null||corner.dataset.say===say) return;corner.dataset.say=say;corner.hidden=!say;moving?scramble(corner):corner.textContent=say}
function read(el){
  if(!el||el===reading) return; reading=el; stage.show(el.dataset.show); name(el.dataset.cap);
  $$('.reading').forEach(e=>e.classList.remove('reading')); el.classList.add('reading'); document.dispatchEvent(new CustomEvent('reading',{detail:el}));
}
const pick=()=>{                                                    // the part on the middle line, or the last one at the very end
  const all=$$('[data-show]').filter(e=>e.offsetParent), end=scrollY>40&&scrollY+innerHeight>=root.scrollHeight-6; read(end?all[all.length-1]:all.filter(e=>marks.get(e)).pop());
};
const eye=new IntersectionObserver(es=>{es.forEach(e=>marks.set(e.target,e.isIntersecting));pick()},{rootMargin:'-46% 0px -53% 0px'});
$$('[data-show]').forEach(el=>eye.observe(el)); let ended=false;
addEventListener('scroll',()=>{const end=scrollY+innerHeight>=root.scrollHeight-6;if(end!==ended){ended=end;pick()}},{passive:true});

/* ---------- Flat or 3D ---------- */
const depth=$('.depth'); if(depth){
  const set=flat=>{depth.setAttribute('aria-checked',!flat);stage.mode(flat)}; set(keep.get('flat')==='1');
  depth.addEventListener('click',()=>{const flat=depth.getAttribute('aria-checked')==='true';keep.set('flat',flat?'1':null);set(flat)});
}
/* Keep the squares in the right place on every screen */
let fitting=0; const fits=[], refit=()=>{cancelAnimationFrame(fitting);fitting=requestAnimationFrame(()=>{stage.resize();fits.forEach(f=>f())})};
addEventListener('resize',refit); new ResizeObserver(refit).observe(holder);
const fonts=Promise.race([Promise.all([document.fonts.load('500 100px "Inter Tight"'),document.fonts.load('400 14px "IBM Plex Mono"')]).catch(()=>{}),new Promise(r=>setTimeout(r,2200))]);
