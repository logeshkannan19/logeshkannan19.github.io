const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement, moving=root.classList.contains('motion');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), part=(p,a,b)=>clamp((p-a)/(b-a));
const ease=t=>t*t*(3-2*t), out=t=>1-(1-t)**3;
const noise=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const dpr=()=>Math.min(devicePixelRatio||1,2);

/* ---------- Pixel type: every letter is rebuilt from the squares it is made of ----------
   The typeface sits on a 5x7 grid, one square = 0.1em, first square 0.05em in, ascent 1.1em. */
const glyphs={};
function glyph(ch){
  if(glyphs[ch]) return glyphs[ch];
  const c=document.createElement('canvas'); c.width=60; c.height=100;
  const x=c.getContext('2d',{willReadFrequently:true}); x.font='500 100px "LK Pixel"'; x.fillText(ch,0,80);
  const d=x.getImageData(0,0,60,100).data, cells=[];
  for(let r=-2;r<8;r++) for(let k=0;k<6;k++){
    const px=10+k*10, py=80-r*10-5;
    if(px<60&&d[(py*60+px)*4+3]>127) cells.push([k,r]);
  }
  return glyphs[ch]=cells;
}
class Cells{
  constructor(el,reach){
    Object.assign(this,{el,reach,t:-1,list:[]});
    this.cv=document.createElement('canvas'); this.cv.className='cells'; this.cv.setAttribute('aria-hidden','true');
    el.append(this.cv); this.ctx=this.cv.getContext('2d'); this.measure();
  }
  measure(){
    const h=this.el.getBoundingClientRect(), D=dpr(), raw=[];
    if(!h.width) return;
    const fs=parseFloat(getComputedStyle(this.el).fontSize), size=fs*.1, walk=document.createTreeWalker(this.el,NodeFilter.SHOW_TEXT), rg=document.createRange();
    for(let n;n=walk.nextNode();) [...n.data].forEach((ch,i)=>{
      if(!ch.trim()) return;
      rg.setStart(n,i); rg.setEnd(n,i+1); const r=rg.getClientRects()[0]; if(!r) return;
      const x0=r.left-h.left+fs*.05, base=r.top-h.top+r.height/2+fs*.4;
      glyph(ch).forEach(([k,row])=>raw.push([x0+k*size,base-(row+1)*size]));
    });
    const pad=size*this.reach*5, w=h.width+2*pad, H=h.height+2*pad;
    Object.assign(this,{size,D}); Object.assign(this.cv.style,{left:-pad+'px',top:-pad+'px',width:w+'px',height:H+'px'});
    this.cv.width=Math.round(w*D); this.cv.height=Math.round(H*D);
    this.list=raw.map(([x,y],i)=>{const n=i+1, ang=noise(n)*6.283, far=(.35+noise(n+.5))*pad; return {x:x+pad,y:y+pad,dx:Math.cos(ang)*far,dy:Math.sin(ang)*far,d:noise(n+.25)}});
    this.el.classList.remove('drawn'); this.color=getComputedStyle(this.el).color; this.el.classList.add('drawn');
    const t=this.t; this.t=-1; this.draw(t<0?0:t);
  }
  draw(t){
    if(t===this.t) return; this.t=t;
    const {ctx:c,D,size:s}=this; c.clearRect(0,0,this.cv.width,this.cv.height);
    if(t<=0) return;
    c.fillStyle=this.color;
    for(const q of this.list){
      const l=clamp(t*1.7-q.d*.7); if(l<=0) continue;
      const k=1-out(l), step=s/2;                       // squares hop between grid positions, like the type itself
      const x=q.x+(k?Math.round(q.dx*k/step)*step:0), y=q.y+(k?Math.round(q.dy*k/step)*step:0);
      c.globalAlpha=Math.min(1,l*3);
      const a=Math.round(x*D), b=Math.round(y*D);
      c.fillRect(a,b,Math.round((x+s)*D)-a,Math.round((y+s)*D)-b);
    }
    c.globalAlpha=1;
  }
}

/* Scroll engine: each scene maps a stretch of the page to 0..1 and draws it. */
const layout=[],scenes=[]; let vh=innerHeight,maxY=0,raf=0,prev=0;
const topOf=el=>{let y=0;for(;el;el=el.offsetParent)y+=el.offsetTop;return y};
const scene=(range,draw)=>scenes.push({range,draw,cur:-1,a:0,b:1});
const lerp=(a,b,t)=>a+(b-a)*t, tall=matchMedia('(orientation:portrait)');
const soft=matchMedia('(pointer:fine)').matches?11:26;      // wheel steps get smoothed, touch already is
function measure(){
  vh=$('.pin').clientHeight||innerHeight; layout.forEach(f=>f()); maxY=root.scrollHeight-innerHeight;
  scenes.forEach(s=>{let [a,b]=s.range(); if(b>maxY){a-=Math.min(b-maxY,vh*.3);b=maxY} s.a=Math.min(a,b-40); s.b=b; s.dirty=true}); wake();
}
function wake(){if(!raf){prev=performance.now();raf=requestAnimationFrame(frame)}}
function frame(t){
  const f=1-Math.exp(-Math.min((t-prev)/1000,.05)*soft); prev=t; raf=0; let busy=false;
  for(const s of scenes){
    const goal=clamp((scrollY-s.a)/(s.b-s.a)); let n=s.cur<0?goal:s.cur+(goal-s.cur)*f;
    if(Math.abs(goal-n)<.0005) n=goal; else busy=true;
    if(n!==s.cur||s.dirty){s.cur=n;s.dirty=false;s.draw(n)}
  }
  if(busy) wake();
}

/* ---------- The film: wide on wide screens, tall on tall ones ---------- */
const video=$('.screen video'), still=$('.still'); let wanted=moving, inView=false;
function pickFilm(){
  const k=tall.matches?'port':'land'; if(video.dataset.k===k) return;
  video.dataset.k=k; video.poster=video.dataset[k]+'.jpg'; video.src=video.dataset[k]+'.mp4'; if(!moving) video.controls=true; roll();
}
function roll(){if(wanted&&inView&&!document.hidden) video.play().catch(()=>{}); else video.pause()}
new IntersectionObserver(([e])=>{inView=e.isIntersecting;roll()}).observe($('.open'));
document.addEventListener('visibilitychange',roll); tall.addEventListener('change',pickFilm);
still.addEventListener('click',()=>{wanted=!wanted;still.classList.toggle('off',!wanted);still.setAttribute('aria-label',wanted?'Pause the film':'Play the film');roll()});
if(!moving) still.hidden=true;

/* ---------- Try it: the real sample site, loaded when asked for ---------- */
$('.face').addEventListener('click',e=>{
  if(innerWidth<900||tall.matches){location.href=$('.box').dataset.site;return}
  const f=document.createElement('iframe'); f.name='sample'; f.src=$('.box').dataset.site; f.title=$('.box').dataset.name+' sample site'; $('.box').append(f); e.currentTarget.remove(); f.focus();
  addEventListener('message',m=>{if(m.source===f.contentWindow&&m.data==='about-project') $('.info').scrollIntoView({behavior:moving?'smooth':'auto'})});
});

if(moving){
  /* Opening: the lid lifts, then the camera moves into the screen */
  const pin=$('.pin'), mac=$('.mac'), lid=$('.lid'), scr=$('.screen'), nameEl=$('.name'), h1=$('.name h1'), name=new Cells(h1,1.5);
  let g=null, P=0, intro=0;
  layout.push(()=>{
    const ox=mac.offsetLeft+lid.offsetLeft+scr.offsetLeft, oy=mac.offsetTop+lid.offsetTop+scr.offsetTop, w=scr.offsetWidth, h=scr.offsetHeight, W=pin.clientWidth, H=pin.clientHeight;
    g={W,H,cx:ox+w/2,cy:oy+h/2,part:tall.matches&&W/H>.68,K:tall.matches&&W/H>.68?H/h*1.03:Math.max(W/w,H/h)*1.004,phone:tall.matches,mh:mac.offsetHeight};
    mac.style.transformOrigin=`${lid.offsetLeft+scr.offsetLeft+w/2}px ${lid.offsetTop+scr.offsetTop+h/2}px`; name.measure();
  });
  function open(p){
    P=p; const o=ease(part(p,.02,.36)), q=ease(part(p,.42,.84)), k=Math.pow(g.K,q), m=g.K>1?(k-1)/(g.K-1):q;
    if(g.phone){
      const a=1-o, rise=(1-intro)*.5;
      lid.style.transform=q>.98?'none':`translateY(${(a*.36+rise)*g.H}px) rotateX(${a*50}deg) rotateZ(${a*-24}deg) scale(${lerp(1,1.18,a)})`;
    }else lid.style.transform=q>.98?'none':`rotateX(${-lerp(0,lerp(90,67,intro),1-o)}deg)`;
    lid.style.setProperty('--dim',lerp(0,.5,1-o));
    mac.style.transform=`translate(${(g.W/2-g.cx)*m}px,${(g.H/2-g.cy)*m}px) scale(${k})`;
    scr.style.borderRadius=q>.9&&!g.part?'0':'';
    const f=out(part(p,.1,.4)); nameEl.style.opacity=1-f; nameEl.style.transform=f?`translateY(${-f*g.H*.1}px) scale(${1-f*.06})`:'';
    pin.style.setProperty('--full',part(p,.8,.88)); pin.style.setProperty('--fullv',p>.8?'visible':'hidden');
  }
  scene(()=>[0,$('.open').offsetHeight-vh*1.12],open);
  const start=()=>{const t0=performance.now();(function s(t){const u=clamp((t-t0)/1150);intro=out(u);name.draw(u);open(P);if(u<1)requestAnimationFrame(s)})(t0)};

  /* Why: words come up as you read */
  const lit=$('.lit'); lit.innerHTML=lit.textContent.trim().split(/\s+/).map(w=>`<span>${w}</span>`).join(' '); const words=$$('span',lit);
  scene(()=>{const y=topOf(lit);return[y-vh*.8,y+lit.offsetHeight-vh*.5]},p=>words.forEach((w,i)=>w.style.setProperty('--l',clamp(p*(words.length+3)-i)/1)));

  /* Steps: one screen wipes over the last while the device turns */
  const st=$('.steps'); st.classList.add('live'); const items=$$('.steps li').map(li=>[$('.say',li),$('.shot',li)]), n=items.length, bars=$$('.bars i');
  scene(()=>{const y=topOf(st);return[y,y+st.offsetHeight-vh]},p=>{
    const s=p*n*.999, turn=tall.matches?lerp(9,-9,p):lerp(-13,5,p);
    items.forEach(([say,shot],i)=>{
      const come=i?ease(part(s,i-.3,i+.12)):1, go=i<n-1?part(s,i+.66,i+.84):0, a=(i?part(s,i-.1,i+.14):1)*(1-go);
      say.style.opacity=a; say.style.visibility=a>0?'visible':'hidden'; say.style.transform=`translateY(${((1-part(s,i-.1,i+.14))*(i?1:0)-go)*40}px)`;
      shot.style.clipPath=come<1?`inset(${(1-come)*100}% 0 0 0 round 14px)`:''; shot.style.visibility=come>0&&(i===n-1||s<i+1.2)?'visible':'hidden';
      shot.style.transform=`rotateY(${turn}deg) rotateX(${tall.matches?0:lerp(4,-2,p)}deg)`;
      if(bars[i]) bars[i].style.setProperty('--f',clamp(s-i));
    });
  });

  /* The facts behind it: one set of squares that rebuilds itself from number to number */
  const real=$('.real');
  if(real){
    real.classList.add('live');
    const hold=$('.hold',real), cv=$('canvas',real), cx=cv.getContext('2d'), rows=$$('li',real), N=rows.length;
    let sets=[], M=0, fly=[], W=0, H=0, D=1, ink='#000';
    const build=()=>{sets=rows.map(li=>{                         // letters set tight on the 5x7 grid, each square cut in four
      let x=0; const o=[];
      [...$('b',li).textContent].forEach(ch=>{
        const g=glyph(ch); if(!g.length){x+=2.5;return}
        const k=g.map(c=>c[0]), a=Math.min(...k);
        g.forEach(([c,r])=>{for(const i of [0,.5]) for(const j of [0,.5]) o.push([x+c-a+i,6-r+j])});
        x+=Math.max(...k)-a+2;
      });
      const up=Math.min(...o.map(q=>q[1])), low=Math.max(...o.map(q=>q[1])); o.forEach(q=>{q[1]-=up});
      return {o,w:x-1,h:low-up+.5};
    }); M=Math.max(...sets.map(s=>s.o.length));
    sets.forEach((s,j)=>{const ord=[...s.o.keys()].sort((a,b)=>noise(a*3.1+j)-noise(b*3.1+j)); s.at=Array.from({length:M},(_,i)=>s.o[ord[i%ord.length]])});
    fly=Array.from({length:M},(_,i)=>({d:noise(i+.25),a:noise(i+9)*6.283,f:.3+noise(i+4.5)}))};
    layout.push(()=>{
      build();       W=hold.clientWidth; H=hold.clientHeight; D=dpr(); cv.width=Math.round(W*D); cv.height=Math.round(H*D); ink=getComputedStyle(cv).color;
      const cs=getComputedStyle(hold), gut=parseFloat(cs.paddingLeft), top=parseFloat(cs.paddingTop), room=Math.max(90,Math.min(...rows.map(li=>li.offsetTop))-top-H*.05);
      sets.forEach(s=>{s.s=Math.min((W-gut*2)/s.w,room/s.h); s.x=gut; s.y=top+room-s.s*s.h});
    });
    scene(()=>{const y=topOf(real);return[y-vh*.8,y+real.offsetHeight-vh]},p=>{
      const lead=.8/(real.offsetHeight/vh-.2), v=p<lead?p/lead-1:(p-lead)/(1-lead)*(N-.35);
      const i=clamp(Math.floor(v),0,N-1), m=v>=0&&i<N-1?part(v-i,.56,1):0, A=sets[i], B=sets[Math.min(i+1,N-1)], born=v<0?part(v,-.82,0):1;
      rows.forEach((li,k)=>{
        const come=k?part(v,k-.16,k+.02):part(v,-.35,-.05), go=k<N-1?part(v,k+.54,k+.7):0;
        li.style.opacity=come*(1-go); li.style.visibility=come*(1-go)>0?'visible':'hidden'; li.style.transform=`translateY(${(1-come)*26-go*26}px)`;
      });
      cx.setTransform(D,0,0,D,0,0); cx.clearRect(0,0,W,H); cx.fillStyle=ink;
      for(let n=0;n<M;n++){
        const f=fly[n], l=clamp((m||1-born)*1.6-f.d*.6); if(!m&&l>=1) continue;
        const e=m?ease(l):0, a=A.at[n], b=B.at[n], s=lerp(A.s,B.s,e), far=(m?Math.sin(l*Math.PI)*.24:l*.9)*f.f*Math.min(W,H);
        let x=lerp(A.x+a[0]*A.s,B.x+b[0]*B.s,e)+Math.cos(f.a)*far, y=lerp(A.y+a[1]*A.s,B.y+b[1]*B.s,e)+Math.sin(f.a)*far*.8;
        if(l>0&&l<1){const g=s/2; x=A.x+Math.round((x-A.x)/g)*g; y=A.y+Math.round((y-A.y)/g)*g}
        cx.globalAlpha=m?1:clamp((1-l)*2.4);
        cx.fillRect(x-.2,y-.2,s/2+.4,s/2+.4);
      }
      cx.globalAlpha=1;
    });
  }

  /* Inside: the system starts as one block, tips over and comes apart, then the camera rides down through it */
  const inn=$('.in');
  if(inn){
    inn.classList.add('live');
    const cap=$('.cap',inn), stack=$('.stack',inn), plates=$$('.plate',inn), tell=$$('.tell>li',inn), n=plates.length; let size=0;
    layout.push(()=>{size=stack.offsetWidth});
    scene(()=>{const y=topOf(inn);return[y-vh*.35,y+inn.offsetHeight-vh]},p=>{
      const tip=ease(part(p,.05,.2)), gap=ease(part(p,.12,.26)), on=part(p,.22,.27), v=part(p,.24,.985)*n;
      const near=plates.map((_,k)=>(k?ease(part(v,k-.16,k+.08)):1)*(k<n-1?1-ease(part(v,k+.84,k+1.08)):1));
      const sum=near.reduce((a,b)=>a+b,0), cam=lerp((n-1)/2,near.reduce((a,b,k)=>a+b*k,0)/sum,ease(on)), D=size*lerp(.045,.34,gap);
      stack.style.transform=`scale(${lerp(.94,1,tip)}) rotateX(${tip*57}deg) rotateZ(${tip*(-42+p*14)}deg) translateZ(${cam*D}px)`;
      plates.forEach((e,k)=>{const a=near[k]*on; e.style.setProperty('--a',a.toFixed(3)); e.style.transform=`translate3d(${-a*size*.1}px,${a*size*.1}px,${-k*D}px)`});
      const c=1-part(p,.165,.225); cap.style.opacity=c; cap.style.visibility=c>0?'visible':'hidden'; cap.style.transform=`translateY(${(c-1)*40}px)`;
      tell.forEach((li,k)=>{const a=clamp(near[k]*on*2-1); li.style.opacity=a; li.style.visibility=a>0?'visible':'hidden'; li.style.transform=`translateY(${(1-a)*(v<k+.5?34:-34)}px)`});
    });
  }

  /* Facts: the row you are reading is lit */
  $$('.facts li').forEach(li=>scene(()=>{const y=topOf(li);return[y-vh*.98,y+li.offsetHeight-vh*.02]},p=>{li.style.setProperty('--l',clamp(1.55-Math.abs(p-.46)*5));li.style.setProperty('--g',out(part(p,.06,.36)))}));

  const box=$('.box'); scene(()=>{const y=topOf(box);return[y-vh,y-vh*.3]},p=>{const e=out(p);box.style.transform=e<1?`perspective(1600px) translateY(${(1-e)*60}px) rotateX(${(1-e)*22}deg) scale(${lerp(.86,1,e)})`:''});
  const last=new Cells($('.next b'),1.7); layout.push(()=>last.measure()); scene(()=>{const y=topOf($('.next'));return[y-vh*.75,y-vh*.12]},p=>last.draw(p));

  /* A change of look repaints everything in the same step */
  Look.on(()=>{measure();cancelAnimationFrame(raf);raf=0;frame(performance.now())});
  addEventListener('scroll',wake,{passive:true}); let rt; addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(measure,60)});
  // Start within two seconds even if the pixel font is slow, then measure again once it lands.
  const font=document.fonts.load('500 100px "LK Pixel"').then(()=>document.fonts.ready).catch(()=>{});
  Promise.race([font,new Promise(r=>setTimeout(r,2000))]).then(()=>{measure();start();font.then(()=>{for(const k in glyphs) delete glyphs[k];measure();wake()});new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(measure,80)}).observe(document.body)});
}
pickFilm();
