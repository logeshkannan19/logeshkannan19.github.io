/* The home page is four views in one document. The address (#projects, #about, #contact) decides which one is open. */
const SEND_TO='';                                                // a form address, if the letter should ever be sent from the page itself
const MY_EMAIL='logeshkannan19@gmail.com';
const body=document.body, views=Object.fromEntries($$('.view').map(v=>[v.id,v])), inside={experience:'about',skills:'about',education:'about',play:'about'};
const titles={home:document.title,projects:'Projects by Logesh Kannan',about:'About Logesh Kannan',contact:'Write to Logesh Kannan'};
const where=()=>{let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch{} return views[h]?[h,'']:inside[h]?[inside[h],h]:['home','']};
const haze=$('.haze'), names=$('.names'), spots={}; let view='', ticket=0;
if('scrollRestoration' in history) history.scrollRestoration='manual';

/* ---------- Where the box stands in each view ---------- */
const places={
  home:(w,h)=>{
    const up=w<760||h>w, k=up?Math.min(w*.72,h*.42):Math.min(h*.7,w*.43), b={x:w/2,y:up?h*.365:h*.485,w:k,tall:.86,wide:up?1.1:1.5,d:.72};
    const s=k/(FACE.c*FACE.s); haze.style.transform=`translate(${b.x-k/2-FACE.x*s}px,${b.y-stage.asp*k/2-FACE.y*s}px) scale(${s})`; haze.classList.add('on'); return b;
  },
  side:(w,h)=>{const band=h<w*.62, k=band?Math.min(h*.66,w*.4):Math.min(w*.56,h*.44); return {x:w/2,y:h*(band||h<480?.55:.5),w:k,tall:stage.asp*1.06,wide:1.08,d:.6}}
};
function dress(v){
  body.dataset.view=v; view=v; Object.entries(views).forEach(([k,e])=>e.hidden=k!==v); names.hidden=v!=='projects'; document.title=titles[v]; reading=null; marks.clear();
  $$('.tags a').forEach(a=>a.getAttribute('href')==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  stage.tunnel=v!=='home'; stage.base=v==='home'?[.05,-.16]:[.12,-.34]; stage.turn=0; stage.resize(places[v==='home'?'home':'side']);
  const [as,say]={home:['face','Logesh Kannan'],projects:['',''],about:['face','Logesh Kannan'],contact:['t:Let’s|build.','Only serious ideas']}[v]; stage.show(as); name(say);
  $$('[data-show]').forEach(e=>{eye.unobserve(e);if(views[v].contains(e)) eye.observe(e)});
  if(v!=='projects'){stage.settle();if(moving&&v!=='home') stage.scatter(.7)}
}
const topOf=id=>{const e=document.getElementById(id);return e?Math.max(0,e.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(views[view]).marginTop)||0)):0};
async function go(first){
  const [v,at]=where(), mine=++ticket;
  if(v===view){if(!first) scrollTo({top:at?topOf(at):0,behavior:moving?'smooth':'auto'});return}
  if(!first){spots[view]=scrollY;if(moving) await Wipe.cover();if(mine!==ticket) return}
  dress(v); scrollTo({top:at?topOf(at):back?spots[v]||0:0,behavior:'instant'}); back=false; lastY=scrollY;
  if(first) return; views[v].focus({preventScroll:true}); if(v==='home') enter(); if(moving) Wipe.clear();
}
let back=false; addEventListener('popstate',()=>{back=!pressed;pressed=false}); let pressed=false;
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a) return;pressed=true;setTimeout(()=>pressed=false,60);if(a.getAttribute('href')===location.hash){pressed=false;go()}});
addEventListener('hashchange',()=>go());

/* ---------- On the first screen a scroll, a swipe or an arrow key opens the projects ---------- */
let pull=0, idle=0, still=0; const next=()=>{pull=0;pressed=true;setTimeout(()=>pressed=false,60);still=performance.now()+1100;location.hash='projects'};
addEventListener('wheel',e=>{
  if(performance.now()<still){e.preventDefault();return} if(view!=='home'||e.ctrlKey) return; e.preventDefault();
  clearTimeout(idle); idle=setTimeout(()=>pull=0,240); pull+=e.deltaMode?e.deltaY*18:e.deltaY; if(pull>70) next();
},{passive:false});
let finger=null; addEventListener('touchstart',e=>{finger=view==='home'&&e.touches.length===1?e.touches[0].clientY:null},{passive:true});
addEventListener('touchend',e=>{if(finger!=null&&finger-e.changedTouches[0].clientY>64&&view==='home') next();finger=null},{passive:true});
addEventListener('keydown',e=>{if(view==='home'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&(e.key==='ArrowDown'||e.key==='PageDown'||(e.key===' '&&!e.target.closest('a,button')))){e.preventDefault();next()}});

/* ---------- Projects: the list on the left follows the card you are looking at ---------- */
const near=new IntersectionObserver(es=>es.forEach(e=>{const a=$(`[data-for=${e.target.id}]`);if(e.isIntersecting){$$('.names .now').forEach(x=>x.classList.remove('now'));a.classList.add('now')}}),{rootMargin:'-45% 0px -54% 0px'});
$$('.card').forEach(c=>near.observe(c));
/* Under the mouse a card plays the film of its sample site */
if(moving&&matchMedia('(hover:hover) and (pointer:fine)').matches) $$('.card a').forEach(a=>{
  const box=$('.shot',a); let v=null;
  const play=()=>{if(!v){v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.src=box.dataset.film;v.addEventListener('playing',()=>v.classList.add('on'));box.append(v)}v.play().catch(()=>{})}, rest=()=>{if(v){v.classList.remove('on');v.pause()}};
  a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse') play()}); a.addEventListener('pointerleave',rest);
});

/* ---------- Skills: thin wire shapes beside each list ---------- */
const wires=$$('.wire').map(c=>{const w=new Wire(c,c.dataset.wire,!moving);c.parentElement.addEventListener('pointerenter',()=>w.want=2.2);c.parentElement.addEventListener('pointerleave',()=>w.want=.5);return w});
const turning=new IntersectionObserver(es=>es.forEach(e=>{const w=wires.find(w=>w.cv===e.target);if(e.isIntersecting) w.fit();w.run(e.isIntersecting)})); wires.forEach(w=>turning.observe(w.cv));
const redraw=()=>wires.forEach(w=>w.fit()); fits.push(redraw); Look.on(redraw); document.addEventListener('reading',()=>setTimeout(redraw,320));
document.addEventListener('visibilitychange',()=>{if(!document.hidden) wires.forEach(w=>w.on&&w.run(true))});

/* ---------- The game ---------- */
(()=>{
  const cv=$('.play canvas'), x=cv.getContext('2d'), n=20, s=cv.width/n, out={score:$('.score'),level:$('.level'),best:$('.best')}, start=$('.play .start'), part=$('.play');
  let body,dir,turns,food,score,timer=0,over=false,best=0; try{best=+localStorage.getItem('best')||0}catch{} out.best.textContent=best;
  const spot=()=>{let p;do p=[Math.random()*n|0,Math.random()*n|0];while(body.some(q=>q[0]===p[0]&&q[1]===p[1]));return p};
  const level=()=>1+Math.floor(score/5);
  const draw=()=>{
    const c=getComputedStyle(cv); x.clearRect(0,0,cv.width,cv.height); x.fillStyle=c.color; body.forEach(([a,b],i)=>x.fillRect(a*s+2,b*s+2,s-4,s-4)); x.fillStyle=c.getPropertyValue('--blue'); x.fillRect(food[0]*s+2,food[1]*s+2,s-4,s-4);
  };
  const tell=()=>{out.score.textContent=score;out.level.textContent=level();part.dataset.show='t:'+score;if(reading===part) stage.show(part.dataset.show)};
  const reset=()=>{stop();body=[[11,10],[10,10],[9,10],[8,10]];dir=[1,0];turns=[];score=0;over=false;food=[15,6];start.textContent='Start';tell();draw()};
  const stop=()=>{clearTimeout(timer);timer=0};
  const step=()=>{
    if(turns.length) dir=turns.shift(); const h=[body[0][0]+dir[0],body[0][1]+dir[1]], eat=h[0]===food[0]&&h[1]===food[1];
    if(h[0]<0||h[1]<0||h[0]>=n||h[1]>=n||body.slice(0,eat?undefined:-1).some(q=>q[0]===h[0]&&q[1]===h[1])){stop();over=true;start.textContent='Play again';if(score>best){best=score;out.best.textContent=best;try{localStorage.setItem('best',best)}catch{}}return}
    body.unshift(h); if(eat){score++;food=spot();tell()}else body.pop(); draw(); timer=setTimeout(step,Math.max(64,170-level()*14));
  };
  const run=()=>{if(over) reset();start.textContent='Pause';timer=setTimeout(step,120);cv.focus({preventScroll:true})};
  const steer=d=>{const l=turns[turns.length-1]||dir;if(d[0]===-l[0]&&d[1]===-l[1]||d[0]===l[0]&&d[1]===l[1]||turns.length>2) return;turns.push(d);if(!timer&&!over) run()};
  start.addEventListener('click',()=>{if(timer){stop();start.textContent='Go on'}else run()}); $('.play .again').addEventListener('click',reset);
  $$('.play [data-k]').forEach(b=>b.addEventListener('pointerdown',()=>steer(b.dataset.k.split(',').map(Number)))); $$('.play [data-k]').forEach(b=>b.addEventListener('click',e=>{if(!e.detail) steer(b.dataset.k.split(',').map(Number))}));
  const keys={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
  part.addEventListener('keydown',e=>{if(e.key===' '&&e.target===cv){e.preventDefault();start.click();return}const d=keys[e.key];if(d&&(timer||e.target===cv)){e.preventDefault();steer(d)}});
  let from=null; cv.addEventListener('pointerdown',e=>{from=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)}); cv.addEventListener('pointermove',e=>{if(!from) return;const a=e.clientX-from[0],b=e.clientY-from[1];if(Math.max(Math.abs(a),Math.abs(b))<18) return;steer(Math.abs(a)>Math.abs(b)?[Math.sign(a),0]:[0,Math.sign(b)]);from=[e.clientX,e.clientY]});
  ['pointerup','pointercancel'].forEach(k=>cv.addEventListener(k,()=>from=null));
  new IntersectionObserver(([e])=>{if(!e.isIntersecting&&timer){stop();start.textContent='Go on'}}).observe(cv); Look.on(draw); reset();
})();

/* ---------- Contact: a letter with four blanks ---------- */
const form=$('form'), send=$('form .btn'), done=$('.done'), label=t=>send.textContent=t;
if(SEND_TO) label('Send message');
const rules={
  name:f=>f.value.trim()?'':'Enter your name.',
  email:f=>!f.value.trim()?'Enter your email so I can reply.':/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.value.trim())?'':'Check this address. It should look like name@example.com.',
  message:f=>f.value.trim()?'':'Tell me what you want to build.'
};
function say(el,text){const s=$('span',el);if(text)s.textContent=text;el.classList.toggle('on',!!text)}
function check(f){
  const text=rules[f.name](f); say($('#'+f.getAttribute('aria-describedby')),text);
  text?f.setAttribute('aria-invalid','true'):f.removeAttribute('aria-invalid'); return !text;
}
const fields=['name','message','email'].map(n=>form.elements[n]);
/* A blank grows with its words, and fills in once it holds something */
const roomy=CSS.supports('field-sizing','content'), ruler=document.createElement('canvas').getContext('2d');
function full(f){
  f.classList.toggle('full',!!f.value.trim()); if(roomy||!f.offsetWidth) return; const cs=getComputedStyle(f);
  if(f.tagName==='INPUT'){ruler.font=`${cs.fontSize} "Inter Tight"`;f.style.width=Math.ceil(ruler.measureText(f.value||f.placeholder).width+parseFloat(cs.paddingLeft)*2+6)+'px'}
  else{f.style.height='auto';f.style.height=f.scrollHeight+'px'}
}
fits.push(()=>fields.forEach(full));
fields.forEach(f=>{
  f.addEventListener('blur',()=>{if(f.value.trim())check(f)});                          // only judge what was typed
  f.addEventListener('input',()=>{if(f.getAttribute('aria-invalid'))check(f)});         // clear it as soon as it is fixed
  f.addEventListener('input',()=>full(f)); f.addEventListener('change',()=>full(f));
});
function note(){
  const v=n=>form.elements[n].value.trim(), topic=v('topic');
  return {subject:(topic&&topic!=='Something else'?topic+' idea':'Idea')+' from '+v('name'),
    body:[v('message'),'',v('name'),v('email')].filter((l,i)=>l||i===1).join('\n')};
}
const mailUrl=()=>{const n=note();return `mailto:${MY_EMAIL}?subject=${encodeURIComponent(n.subject)}&body=${encodeURIComponent(n.body)}`};
function finish(title,text,mail){
  $('h3',done).textContent=title; $('p',done).textContent=text; $('.copy',done).hidden=!mail; $('.edit',done).textContent=mail?'Edit the letter':'Write another';
  form.hidden=true; done.hidden=false; done.focus({preventScroll:true}); stage.show('t:Thank|you.');
}
form.addEventListener('submit',async e=>{
  e.preventDefault(); say($('#e-form'),'');
  const bad=fields.filter(f=>!check(f)); if(bad.length){bad[0].focus();return}
  if(!SEND_TO){location.href=mailUrl();finish('Your email is ready','Your email app should be open with the message written. Press send there and it reaches me. If nothing opened, copy the message and send it to '+MY_EMAIL+'.',true);return}
  send.setAttribute('aria-busy','true'); label('Sending');
  try{
    const r=await fetch(SEND_TO,{method:'POST',headers:{Accept:'application/json'},body:new FormData(form)}); if(!r.ok) throw 0;
    finish('Message sent','Thanks. I’ll reply to '+form.elements.email.value.trim()+'.',false); form.reset(); fields.forEach(full);
  }catch{say($('#e-form'),'The message didn’t send. Check your connection and try again, or write to '+MY_EMAIL+'.')}
  send.removeAttribute('aria-busy'); label('Send message');
});
$('.edit').addEventListener('click',()=>{done.hidden=true;form.hidden=false;fields[0].focus({preventScroll:true});stage.show('t:Let’s|build.')});
$('.copy').addEventListener('click',async e=>{
  const b=e.target,n=note(); try{await navigator.clipboard.writeText(n.subject+'\n\n'+n.body);b.textContent='Copied'}catch{b.textContent='Copy failed'}
  setTimeout(()=>b.textContent='Copy the message',2000);
});

/* ---------- Start: load, then the squares come together ---------- */
function enter(){views.home.classList.remove('on');requestAnimationFrame(()=>requestAnimationFrame(()=>views.home.classList.add('on')));if(moving) stage.scatter(1.1)}
stage.paint(); go(true);
(async()=>{
  const jobs=[fonts,haze.decode().catch(()=>{}),...$$('.pics img').map(i=>i.decode().catch(()=>{}))];
  if(root.classList.contains('loading')){
    let got=0,seen=0; jobs.forEach(j=>j.then(()=>got++)); const num=$('.load b'), t0=performance.now();
    await new Promise(r=>requestAnimationFrame(function f(t){const goal=Math.min(got/jobs.length,(t-t0)/1100);seen+=(Math.max(seen,goal)-seen)*.2;if(goal>=1) seen=Math.min(1,seen+.03);num.textContent=Math.round(seen*100)+'%';seen>=1||t-t0>4200?r():requestAnimationFrame(f)}));
    keep.set('seen','1'); await Wipe.cover(); root.classList.remove('loading'); if(view==='home') enter(); Wipe.clear();
  }else{keep.set('seen','1');await fonts;if(view==='home') enter();else if(stage.name.startsWith('t:')) stage.show(stage.name,true);arrive()}
  if(location.hash) go();
})();
