/* Light or dark: set before anything is painted, remembered for the next page and the next visit. */
(()=>{
  const root=document.documentElement, heard=[];
  const saved=()=>{try{return localStorage.getItem('look')==='dark'?'dark':'light'}catch{return root.dataset.look||'light'}};
  const wear=v=>{
    root.dataset.look=v; const t=document.querySelector('meta[name=theme-color][data-dark]'); if(t) t.content=t.dataset[v];
    const b=document.querySelector('.look'); if(b) b.setAttribute('aria-checked',v==='dark');
    heard.forEach(f=>f(v));
  };
  wear(saved());
  let knob=null;
  window.Look={on:f=>heard.push(f),get button(){return place()},get dark(){return root.dataset.look==='dark'}};
  let turn=null;
  function flip(b){
    const v=Look.dark?'light':'dark'; try{localStorage.setItem('look',v)}catch{}
    if(turn) turn.skipTransition();
    if(!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches) return wear(v);
    const r=b.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2, far=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    root.classList.add('turning'); const t=turn=document.startViewTransition(()=>wear(v));
    t.ready.then(()=>root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${far}px at ${x}px ${y}px)`]},{duration:700,easing:'cubic-bezier(.45,.05,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});
    t.finished.finally(()=>{if(turn===t){turn=null;root.classList.remove('turning')}});
  }
  const draw=(name,rows)=>{let d='';rows.split('/').forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='#')d+=`M${x} ${y}h1v1h-1z`}));return `<svg class="${name}" viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true"><path d="${d}"/></svg>`};
  /* Put in as soon as the page asks for it, or once the page has been read */
  function place(){
    if(knob) return knob; const b=knob=document.createElement('button'); b.type='button'; b.className='look'; b.setAttribute('role','switch'); b.setAttribute('aria-label','Dark mode'); b.setAttribute('aria-checked',Look.dark);
    b.innerHTML='<span class="track"><i class="knob"></i>'+draw('sun','....#..../.#.....#./...###.../..#####../#.#####.#/..#####../...###.../.#.....#./....#....')+draw('moon','...###.../.###...../.##....../###....../###....../###.....#/.###...##/.#######./...###...')+'</span>';
    b.addEventListener('click',()=>flip(b)); const dock=document.querySelector('.dock'); dock?dock.before(b):document.body.append(b); return b;
  }
  document.addEventListener('DOMContentLoaded',place);
  addEventListener('storage',e=>{if(e.key==='look'&&saved()!==root.dataset.look) wear(saved())});
  addEventListener('pageshow',e=>{if(e.persisted&&saved()!==root.dataset.look) wear(saved())});
})();
