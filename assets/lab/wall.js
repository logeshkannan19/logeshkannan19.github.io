/* The wall behind the desk: a wide screen and a lit cabinet with three helmets.
   The screen shows pictures of the sample sites, and the short film of a project once the visitor stands in front. */
import {THREE,V,D,M,Batch,clamp,lettered} from './kit.js';
import {skin,parts} from './vehicles.js';
import {both} from './table.js';
import {heart} from './relics.js';
const FW=1024,FH=640,F='"Saira Condensed","Arial Narrow",sans-serif',HOLD=8,FADE=.9;
export const TV={x:-3.05,y:3.62,z:6.9,h:1.86},SHOW={x:5.75,z:6.42,w:3.3};

export function wall(scene,projects,{light=false}={}){
  const g=new THREE.Group();scene.add(g);
  /* ---------- the screen ---------- */
  const sheet=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return {c,x:c.getContext('2d'),t,m:new THREE.MeshBasicMaterial({map:t})}},film=sheet(FW,FH),info=sheet(FH,FH);film.x.fillStyle=info.x.fillStyle='#04090b';film.x.fillRect(0,0,FW,FH);info.x.fillRect(0,0,FH,FH);
  const b=new Batch();
  {const s=TV,p=new THREE.Group(),a=s.h*FW/FH,n=s.h*1,w=a+n,q=new Batch();p.position.set(s.x,s.y,s.z);p.rotation.y=180*D;
    q.box(M.black,w+.07,s.h+.07,.07,0,0,0,0,.012).box(M.steelDark,w+.10,.016,.085,0,s.h/2+.042,0,0,.004).box(M.steelDark,w+.10,.016,.085,0,-s.h/2-.042,0,0,.004).box(M.cyan,.05,.007,.004,0,-s.h/2-.022,.037);for(const u of [-1,1])q.box(M.iron,.16,s.h*.7,.10,u*w*.28,0,-.07,0,.01);
    q.build(p,{cast:false});for(const [m,x,k] of [[film.m,-n/2,a],[info.m,a/2,n]]){const o=new THREE.Mesh(new THREE.PlaneGeometry(k,s.h),m);o.position.set(x,0,.0365);p.add(o)}g.add(p)}
  const text=(s,x,y,size,col,w=500)=>{const c=info.x;c.fillStyle=col;c.font=`${w} ${size}px ${F}`;c.textAlign='left';c.fillText(s,x,y)},lines=(s,x,y,wid,size,lh,col,w=400)=>{const c=info.x;c.font=`${w} ${size}px ${F}`;let l='';for(const q of s.split(' ')){if(c.measureText(l+q).width>wid&&l){text(l,x,y,size,col,w);y+=lh;l=''}l+=q+' '}text(l,x,y,size,col,w);return y+lh};
  /* beside the picture: whose it is, what it does, and where in the story we are */
  let who=0,step=-1,done=-1;const label=()=>{const p=projects[who],c=info.x,G='rgba(127,233,246,';c.fillStyle='#050d11';c.fillRect(0,0,FH,FH);c.fillStyle=G+'.5)';c.fillRect(0,0,3,FH);text(p.name,46,104,84,'#eefafc',600);let y=lines(p.line,46,160,FH-92,34,41,'#b3d3d9')+8;c.fillStyle=G+'.25)';c.fillRect(46,y-22,FH-92,1.5);y+=30;
      const lh=Math.min(66,(FH-60-y)/p.steps.length);p.steps.forEach(([n],i)=>{const on=i===step;if(on){c.fillStyle=G+'.14)';c.fillRect(46,y-30,FH-92,46);c.fillStyle='#7fe9f6';c.fillRect(46,y-30,4,46)}text(n,68,y+4,33,on?'#eefafc':'#7fa4ab',on?600:500);y+=lh});
      projects.forEach((q,i)=>{c.fillStyle=G+(i===who?'.95)':'.22)');c.fillRect(46+i*92,FH-40,80,4)});if(done>=0){c.fillStyle='#04090b';c.fillRect(46+who*92,FH-40,80,4);c.fillStyle=G+'.25)';c.fillRect(46+who*92,FH-40,80,4);c.fillStyle='#7fe9f6';c.fillRect(46+who*92,FH-40,80*done,4)}info.t.needsUpdate=true};label();lettered.push(label);
  /* pictures: one after another, each project in turn, and another step of its story every round */
  const pics=new Map(),src=f=>new URL('../../film/'+f,import.meta.url).href,pic=(p,k)=>{const f=`${p.id}-land-${k+1}.jpg`;let i=pics.get(f);if(!i){i=new Image();i.decoding='async';i.src=src(f);pics.set(f,i)}return i};
  let turn=-1,at=-99,next=null,old=null,fade=0,vid=null,playing=false,want=false,tock=0,T=0;/* a film was asked for and has not begun yet */const asked=()=>want&&vid&&!vid.paused&&!playing;
  const picture=(i,o=1)=>{film.x.globalAlpha=o;film.x.drawImage(i,0,0,FW,FH);film.x.globalAlpha=1;film.t.needsUpdate=true};
  const advance=t=>{const n=turn+1,p=n%projects.length,k=[1,2,3,0][Math.floor(n/projects.length)%4]%projects[p].steps.length,i=pic(projects[p],k);if(!i.complete||!i.naturalWidth)return;turn=n;at=t;who=p;step=k;done=-1;label();if(light)picture(i);else{next=i;fade=0}/* the film that is loading always belongs to the project whose name is shown */if(asked())reel();pic(projects[(n+1)%projects.length],[1,2,3,0][Math.floor((n+1)/projects.length)%4])};
  const play=()=>{if(!vid){vid=document.createElement('video');vid.muted=true;vid.playsInline=true;vid.preload='auto';vid.addEventListener('ended',()=>{if(!want||!vid.ended)return;who=(who+1)%projects.length;reel()});vid.addEventListener('playing',()=>{if(want){playing=true;next=null;step=-1;done=0;label()}else vid.pause()})}reel()},reel=()=>{const f=src(projects[who].id+'-land.mp4');if(vid.src!==f)vid.src=f;vid.play().catch(()=>{})};
  /* ---------- the helmet cabinet ---------- */
  const cell=new THREE.MeshBasicMaterial();const {x,z,w}=SHOW,H0=.92,H1=2.02,dp=.72,bk=z+dp/2;
  b.box(M.iron,w,.08,dp-.06,x,.04,z).box(M.steelDark,w,H0-.12,dp,x,.08+(H0-.12)/2,z,0,.012).box(M.gloss,w+.05,.04,dp+.05,x,H0-.02,z,0,.008).box(M.iron,w,.16,dp,x,H1+.08,z,0,.012).box(M.black,w,H1-H0,.05,x,(H0+H1)/2,bk-.025).box(M.white,w-.22,.014,.03,x,H1-.004,z-dp/2+.07).box(M.white,w-.22,.010,.014,x,H0+.008,bk-.075).box(M.cyan,w-.30,.006,.006,x,.085,z-dp/2+.012);
  for(const u of [-1,1])b.box(M.iron,.06,H1-H0,dp,x+u*(w/2-.03),(H0+H1)/2,z,0,.008);
  for(let i=0;i<3;i++)for(const y of [.29,.63])b.box(M.steel,w/3-.05,.31,.018,x+(i-1)*w/3,y,z-dp/2-.006,0,.008).box(M.chrome,.34,.014,.022,x+(i-1)*w/3,y+.10,z-dp/2-.030,0,.004);
  for(const u of [-.5,.5])b.box(M.iron,.022,H1-H0,.30,x+u*w/3,(H0+H1)/2,bk-.18,0,.004);
  for(let i=0;i<3;i++){const X=x+(i-1)*w/3;b.cyl(M.steelDark,.17,.185,.035,X,H0+.017,z,0,0,0,48).add(M.cyan,new THREE.TorusGeometry(.172,.003,6,64),X,H0+.036,z,90*D).cyl(M.chrome,.022,.022,.16,X,H0+.11,z).cyl(M.black,.075,.05,.07,X,H0+.215,z+.02,0,0,0,32)}
  /* a round lamp of ten cells on the wall above it */
  const ry=3.18,rim=new THREE.MeshBasicMaterial(),lamp=heart(null,cell,rim);lamp.scale.setScalar(4.35);lamp.rotation.y=180*D;lamp.position.set(x,ry,6.80);g.add(lamp);lamp.traverse(o=>{o.castShadow=false});b.add(M.steelDark,new THREE.TorusGeometry(.715,.028,12,96),x,ry,6.93);
  b.build(g,{cast:false});
  /* brushed steel on the right, black with bronze on the left, in the shape of the one in the printer. Between them stands the red and gold helmet of the flight */
  const steel=[.56,.57,.58,1,.24,5,.2],dark=[.035,.036,.038,.9,.34,0,.3],seal=[.02,.02,.021,0,.7,6,0],eye=[.62,1,1.08,0,.3,7,0],set=(a,c)=>[a,c,seal,[.34,.34,.35,1,.3,0,0],eye,seal,c,seal],mats=[],heads=[];
  const LOOK=[[set(steel,dark),set([.42,.43,.44,1,.26,5,.2],dark)],[set(steel,dark),set([.36,.006,.005,.0,.26,0,1],steel)],[set([.62,.36,.18,1,.25,5,.4],dark),set([.022,.022,.024,.2,.2,0,1],[.62,.36,.18,1,.27,0,.3])]];
  const slot=([r,q,l,m,o,k,c])=>({c:[r,q,l],m,r:o,k,z:c});
  const fill=(buf,own)=>{const p=parts(buf),half=p.slice(0,6).map(both),eyes=both(p[7]);LOOK.forEach(([front,shell],i)=>{const h=new THREE.Group(),a=skin(front.map(slot),i*2),c=skin(shell.map(slot),i*2+1);h.position.set(x+(i-1)*w/3,H0+.55,z);h.rotation.y=180*D;h.scale.setScalar(2.05);for(const m of [a,c]){m.userData.u?.lamp&&(m.userData.u.lamp.value=new THREE.Vector4(1,.35,0,0));mats.push(m)}
      half.forEach((q,k)=>h.add(new THREE.Mesh(q,k===0?a:c)));for(const s of [1,-1]){const o=new THREE.Mesh(p[6],i?a:c);o.scale.x=s;h.add(o)}h.add(new THREE.Mesh(eyes,new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,2.5,2.7)})));g.add(h);heads.push(h);
      /* the middle one is the red and gold helmet of the flight, as tall as its neighbours */if(i===1&&own){const b=new THREE.Box3().setFromObject(h,true),q=b.max.y-b.min.y;own.scale.setScalar(q/own.userData.high);own.position.set(h.position.x,(b.max.y+b.min.y)/2-.022,z);own.rotation.y=180*D;g.remove(h);mats.splice(mats.length-2,2,own.userData.mat);heads[1]=own;g.add(own)}})};
  return {group:g,fill,get now(){return projects[who]},/* nothing is shown yet while the first picture loads */get on(){return turn>=0||playing},
    /* puts one project on the screen, by its id */
    choose(id){const i=projects.findIndex(p=>p.id===id);if(i<0)return false;const L=projects.length;let n=turn+1;while(n%L!==i)n++;if(playing||want&&vid&&!vid.paused){who=i;turn=Math.max(0,n);at=T;next=null;done=0;step=-1;const q=pic(projects[i],1%projects[i].steps.length);if(q.complete&&q.naturalWidth)picture(q);label();reel();vid.currentTime&&vid.src&&(vid.currentTime=0)}else{turn=n-1;at=-99;next=null}return true},
    /* one photograph from the middle of the cabinet, with two soft lamps in front: that is what the helmets mirror */
    reflect(renderer,hide,size){const o=V(x,H0+.5,z-.1),off=[...hide,...heads].filter(q=>q.visible);off.forEach(q=>q.visible=false);const soft=[[[2.1,2.15,2.2],2.6,.7,x-.6,2.7,4.4],[[.75,.78,.8],.5,1.8,x+2.1,1.5,5.0],[[.55,.57,.6],.5,1.8,x-2.2,1.4,5.2]].map(([c,a,h,X,Y,Z])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(a,h),new THREE.MeshBasicMaterial({color:new THREE.Color(...c),side:THREE.DoubleSide}));m.position.set(X,Y,Z);m.lookAt(o);scene.add(m);return m}),rt=new THREE.WebGLCubeRenderTarget(size,{type:THREE.HalfFloatType}),cc=new THREE.CubeCamera(.05,30,rt);
      cc.position.copy(o);scene.add(cc);cc.update(renderer,scene);scene.remove(cc);const pm=new THREE.PMREMGenerator(renderer),env=pm.fromCubemap(rt.texture).texture;pm.dispose();rt.dispose();soft.forEach(m=>{scene.remove(m);m.geometry.dispose();m.material.dispose()});off.forEach(q=>q.visible=true);for(const m of mats)m.envMap=env},
    set(v){film.m.color.setScalar(.78*v);info.m.color.setScalar(.78*v);cell.color.setRGB(.34*v,1.02*v,1.18*v);rim.color.setRGB(.16*v,.62*v,.74*v)},
    /* watch: somebody stands in front of the screen. still: no motion wanted */
    tick(t,dt,watch,still){T=t;want=watch&&!still&&!light&&!navigator.connection?.saveData;if(want&&!playing&&(!vid||vid.paused)&&!vid?.asked){play();vid.asked=1}if(!want&&vid){vid.asked=0;if(playing){vid.pause();playing=false;turn=who;at=t;step=-1;done=-1;label()}}
      if(playing){tock+=dt;if(tock>.036&&vid.readyState>1){tock=0;picture(vid);const d=clamp(vid.currentTime/(vid.duration||1));if(d-done>.02||d<done){done=d;label()}}return}
      if(t<2.5)return;if(next){fade+=dt/FADE;tock+=dt;if(tock>.045||fade>=1){tock=0;picture(next,fade>=1?1:clamp(dt/FADE*5,.05,1))}if(fade>=1)next=null;return}if(t-at>(still||asked()?HOLD*2:HOLD))advance(t)}}}
