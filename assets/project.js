/* ---------- The name stands under the box, and the box takes the room that is left ---------- */
const title=$('.title'), upright=matchMedia('(orientation:portrait),(max-width:759px)');
stage.tunnel=true; stage.base=[.12,-.34]; name($('.corner').textContent);
stage.resize((w,h)=>{
  if(upright.matches){const k=Math.min(h*.66,w*.4);return {x:w/2,y:h*.55,w:k,tall:stage.asp*1.06,wide:1.08,d:.6}}
  const top=$('.tags').getBoundingClientRect().bottom, low=title.getBoundingClientRect().top, room=low-top, k=Math.max(60,Math.min(w*.54,(room-20)*.78)); return {x:w/2,y:top+room*.52,w:k,tall:stage.asp*1.06,wide:1.08,d:.6};
});

/* ---------- The film: wide on wide screens, tall on phones ---------- */
const video=$('.screen video'), still=$('.still'), small=matchMedia('(orientation:portrait) and (max-width:599px)'); let wanted=moving, inView=false;
function pickFilm(){
  const k=small.matches?'port':'land'; if(video.dataset.k===k) return;
  video.dataset.k=k; video.poster=video.dataset[k]+'.jpg'; video.src=video.dataset[k]+'.mp4'; if(!moving) video.controls=true; roll();
}
function roll(){if(wanted&&inView&&!document.hidden) video.play().catch(()=>{}); else video.pause()}
new IntersectionObserver(([e])=>{inView=e.isIntersecting;roll()}).observe(video);
document.addEventListener('visibilitychange',roll); small.addEventListener('change',pickFilm);
still.addEventListener('click',()=>{wanted=!wanted;still.textContent=wanted?'Pause':'Play';roll()}); still.hidden=!moving; pickFilm();

/* ---------- Words come up as you read ---------- */
const lit=$('.lit'); if(moving){
  const words=lit.textContent.trim().split(/\s+/).map(w=>{const s=document.createElement('span');s.textContent=w;return s}); lit.replaceChildren(...words.flatMap((s,i)=>i?[' ',s]:[s]));
  const glow=()=>{const r=lit.getBoundingClientRect(),p=clamp((innerHeight*.86-r.top)/(r.height+innerHeight*.34));words.forEach((s,i)=>s.style.setProperty('--l',clamp(p*(words.length+4)-i)))};
  addEventListener('scroll',glow,{passive:true}); fits.push(glow); glow();
}

/* ---------- Try it: the real sample site, loaded when asked for ---------- */
$('.face').addEventListener('click',e=>{
  const box=$('.box'); if(innerWidth<900||upright.matches){location.href=box.dataset.site;return}
  const f=document.createElement('iframe'); f.name='sample'; f.src=box.dataset.site; f.title=box.dataset.name+' sample site'; box.append(f); e.currentTarget.remove(); f.focus();
  addEventListener('message',m=>{if(m.source===f.contentWindow&&m.data==='about-project') $('.info').scrollIntoView({behavior:moving?'smooth':'auto'})});
});
/* Links inside the page */
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]'), to=a&&$(a.getAttribute('href'));if(to){e.preventDefault();to.scrollIntoView({behavior:moving?'smooth':'auto'});to.tabIndex=-1;to.focus({preventScroll:true})}});

stage.paint(); if(!reading) stage.show($('.reel').dataset.show); if(moving){stage.settle();stage.scatter(.7)}
fonts.then(()=>{if(stage.name.startsWith('t:')) stage.show(stage.name,true);arrive()});
