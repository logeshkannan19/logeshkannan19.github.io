/* The drawers of the long cabinet under the screen: six columns, one under the object of every project, three drawers each. Every drawer opens, and the papers in it say what is known about that project, nothing else.
   All fronts are one mesh each for metal, handles and labels; a drawer that moves only shifts its own points. Two trays with papers are enough for all of them, because one closes while the next one opens. */
import {THREE,V,D,M,Batch,paint,clamp,mix} from './kit.js';
import {mark} from '../os/core.js';
const F='"Saira Condensed","Arial Narrow",sans-serif',OUT=.345,ROWS=[[.745,.305],[.460,.235],[.210,.235]],std=o=>new THREE.MeshStandardMaterial(o),smooth=k=>k*k*(3-2*k);
export const TITLES=['Project file','How it works','Numbers and sources'];
/* what is printed on the two sheets of a drawer: only the words that also stand in the project window */
const pages=(p,r)=>r===0?[[['tag',mark(p.id)],['h1',p.name],['lead',p.line],['rule'],['h','The idea'],['p',p.idea],['h','The problem'],['p',p.problem]],[['h1','The answer'],['rule'],['p',p.answer],['gap'],['h',p.looksTitle||'What it looks at'],...p.looks.map(([a,b])=>['t',a,b])]]
  :r===1?[[['tag',p.name],['h1','How it works'],['rule'],...p.steps.map(([a,b],i)=>['s',i+1,a,b])],[['h1','Inside'],['rule'],['p',p.inside],['gap'],...p.layers.map(l=>['t',l.name,l.text])]]
  :[[['tag',p.name],['h1','Numbers'],['rule'],...p.numbers.map(n=>['n',n.value,n.text,n.source])],[['h1','Details'],['rule'],...p.details.map(([a,b])=>['t',a,b])]];
const wrap=(x,t,w)=>{const o=[];let l='';for(const q of String(t).split(/\s+/)){const n=l?l+' '+q:q;if(l&&x.measureText(n).width>w){o.push(l);l=q}else l=n}if(l)o.push(l);return o};
/* one sheet of paper. Sizes shrink together until everything fits */
function print(x,w,h,list){
  x.globalAlpha=1;x.fillStyle='#e9e4d8';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(255,255,255,.30)');g.addColorStop(.6,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(92,74,44,.13)');x.fillStyle=g;x.fillRect(0,0,w,h);
  /* two holes from the punch */for(const y of [.385,.615]){x.fillStyle='#3a3227';x.beginPath();x.arc(w*.040,h*y,w*.0135,0,7);x.fill();x.strokeStyle='rgba(120,105,80,.5)';x.lineWidth=2;x.stroke()}
  const L=w*.105,R=w*.925,top=h*.055,foot=h*.962,font=(s,b)=>x.font=`${b} ${s}px ${F}`;x.textBaseline='alphabetic';x.textAlign='left';
  const run=(k,ink)=>{let y=top;const u=w/900*k,text=(t,s,b,c,X=L,lh=1.24)=>{font(s*u,b);x.fillStyle=c;for(const l of wrap(x,t,R-X)){y+=s*u*lh;if(ink)x.fillText(l,X,y-s*u*.26)}};
    for(const [t,a,b,c] of list){
      if(t==='tag'){y+=6*u;text(a,33,600,'#8d1510');y+=2*u}
      else if(t==='h1'){text(a,92,600,'#17181a',L,1.08)}
      else if(t==='lead'){y+=4*u;text(a,39,500,'#4c4a45')}
      else if(t==='rule'){y+=20*u;if(ink){x.fillStyle='#17181a';x.fillRect(L,y,R-L,3*u)}y+=18*u}
      else if(t==='gap')y+=18*u;
      else if(t==='h'){y+=16*u;text(a,43,600,'#17181a');y+=2*u}
      else if(t==='p'){text(a,39,400,'#26272a',L,1.30);y+=8*u}
      else if(t==='t'){y+=11*u;text(a,39,600,'#17181a');text(b,36,400,'#33343a',L,1.24)}
      else if(t==='s'){y+=20*u;const y0=y;text(b,46,600,'#17181a',L+82*u);text(c,38,400,'#26272a',L+82*u,1.28);if(ink){font(78*u,600);x.fillStyle='#8d1510';x.fillText(a,L,y0+62*u)}}
      else if(t==='n'){y+=20*u;text(a,96,600,'#17181a',L,1.0);text(b,38,400,'#26272a',L,1.28);text('Source: '+c,31,400,'#6b675f',L,1.36);y+=8*u}}
    return y};
  let k=1;while(k>.55&&run(k,false)>foot)k-=.025;run(k,true)}

/* g: the cabinet, looking along +z. face: where the fronts stand, w: how wide all of them are together */
export function files(g,items,{light,metal,soft,w:W,z:face,mobile}){
  const N=items.length,cw=W/N,X=i=>(i-(N-1)/2)*cw,all=items.flatMap((p,i)=>ROWS.map(([y,h],r)=>({p,i,r,x:X(i),y,h,o:0,top:y+h/2-.040}))),B=new Batch(),cuts=[],labels=[],frame=M.steelDark;
  const size=()=>new Map([...B.sets].map(([m,l])=>[m,l.reduce((s,q)=>s+q.attributes.position.count,0)]));
  for(const d of all){const a=size(),{x,y,h}=d,hy=y+h/2-.052;
    B.box(metal,cw-.014,h,.018,x,y,face,0,.005).bar(M.steel,[x-.115,hy,face+.036],[x+.115,hy,face+.036],.0048);for(const s of [-1,1])B.bar(M.steel,[x+s*.098,hy,face+.006],[x+s*.098,hy,face+.036],.0040);
    /* the holder of the label: a thin frame with two rivets */const ly=y-.020,lw=.168,lh=.046;for(const s of [-1,1])B.box(frame,lw+.012,.005,.004,x,ly+s*(lh/2+.0015),face+.0105,0,.001).box(frame,.005,lh+.006,.004,x+s*(lw/2+.0025),ly,face+.0105,0,.001).cyl(M.steel,.0032,.0032,.0025,x+s*(lw/2+.013),ly,face+.0100,90*D,0,0,10);for(const s of [-1,1])B.box(frame,.018,.014,.002,x+s*(lw/2+.012),ly,face+.0095,0,.0006);
    const q=new THREE.PlaneGeometry(lw,lh),u=q.attributes.uv,c=d.i,e=d.r;for(let k=0;k<4;k++)u.setXY(k,(c+u.getX(k))/N,1-(e+1-u.getY(k))/3);q.translate(x,ly,face+.0098);labels.push(q);cuts.push([a,size()])}
  /* the dark behind the fronts */
  const hole=new THREE.MeshBasicMaterial({color:0x020202}),H=new Batch();for(const d of all)H.box(hole,cw-.034,d.h-.024,.002,d.x,d.y,face-.0112);H.build(g,{cast:false,receive:false});
  const kinds=[...B.sets.keys()],from=g.children.length;B.build(g,{cast:false,lamps:light});const skins=g.children.slice(from).map((m,k)=>({m,cut:cuts.map(([a,b])=>[a.get(kinds[k])||0,b.get(kinds[k])||0])}));
  {const P=[],U=[],Q=[];labels.forEach((q,n)=>{P.push(...q.attributes.position.array);U.push(...q.attributes.uv.array);Q.push(...q.attributes.normal.array)});const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));o.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));o.setIndex(labels.flatMap((_,n)=>[0,2,1,2,3,1].map(v=>v+n*4)));
    const cw0=344,ch0=94,card=std({roughness:.9,emissive:0xffffff});card.map=card.emissiveMap=paint(cw0*N,ch0*3,(x)=>{all.forEach(d=>{x.save();x.translate(d.i*cw0,d.r*ch0);x.beginPath();x.rect(0,0,cw0,ch0);x.clip();x.fillStyle='#ddd6c6';x.fillRect(0,0,cw0,ch0);x.fillStyle='#1b1c1e';x.textAlign='center';x.textBaseline='middle';const t=d.r?TITLES[d.r]:d.p.name;let s=d.r?47:62;do x.font=`600 ${s}px ${F}`;while(x.measureText(t).width>cw0-26&&s-->20);x.fillText(t,cw0/2,ch0/2+4);x.restore()})},{text:true});
    const m=new THREE.Mesh(o,light.on(card));m.receiveShadow=true;g.add(m);skins.push({m,card:m.material,cut:all.map((_,n)=>[n*4,n*4+4])})}
  for(const s of skins){const a=s.m.geometry.attributes.position;a.setUsage(THREE.DynamicDrawUsage);s.z=Float32Array.from({length:a.count},(_,i)=>a.getZ(i));s.m.geometry.computeBoundingSphere();s.m.geometry.boundingSphere.radius+=OUT}
  const shift=(n,o)=>{all[n].o=o;for(const s of skins){const [a,b]=s.cut[n],p=s.m.geometry.attributes.position;for(let i=a;i<b;i++)p.setZ(i,s.z[i]+o);p.addUpdateRange(a*3,(b-a)*3);p.needsUpdate=true}};
  for(const s of skins)s.m.onAfterRender=()=>s.m.geometry.attributes.position.clearUpdateRanges();

  /* ---------- a tray: a steel box, two piles of folders, and one printed sheet on each ---------- */
  const kraft=std({color:0x8f744c,roughness:.86}),kraft2=std({color:0x7d6440,roughness:.88}),white=std({color:0xc9c4b6,roughness:.92}),wire=M.steel,PW=mobile?700:900,PH=Math.round(PW*1.4142),dark=soft();
  const paperM=[],make=()=>{const T=new THREE.Group(),b=new Batch(),w=cw-.052,l=.392,hb=.168,zc=-l/2-.009;
    for(const s of [-1,1])b.box(M.steelDark,.0050,hb,l,s*w/2,-hb/2,zc,0,.0012).box(M.steel,.0090,.0040,l,s*w/2,.0008,zc,0,.0012);b.box(M.steelDark,w,.005,l,0,-hb+.0025,zc).box(M.steelDark,w,hb,.005,0,-hb/2,zc-l/2);
    const sheets=[],tilt=[[-1.6,.9],[2.1,-1.3]];
    for(const [k,s] of [[0,-1],[1,1]]){const x=s*.1235,A=[.6,-1.2,1.5,-.5,1.0];for(let i=0;i<5;i++){const y=-.132+i*.0205,ry=(A[i]*s+(k?.4:-.3))*D;b.box(i%2?kraft2:kraft,.232,.0015,.322,x+A[i]*.0016,y+.0085,zc+.004,ry).box(i%2?kraft2:kraft,.232,.0015,.322,x+A[i]*.0016,y-.0065,zc+.004,ry).box(white,.214,.0130,.300,x+A[i]*.0014,y+.0010,zc+.006,ry,.001);
        /* the tab of the folder */b.box(i%2?kraft2:kraft,.062,.0015,.016,x-.074+i*.036,y+.0085,zc-.162,ry,.0006)}
      const y=-.0385;for(const [q,r] of [[0,3.2],[1,-2.1]])b.box(white,.210,.0004,.297,x+q*.003*s,y+q*.0006,zc+.004,(r*s)*D);
      /* the printed one, not quite flat */const p=new THREE.PlaneGeometry(.210,.297,14,20),a=p.attributes.position;for(let i=0;i<a.count;i++){const u=a.getX(i)/.105,v=a.getY(i)/.1485,c=clamp((u*(k?1:-1)*.55-v*.75-.62)/.68);a.setZ(i,.0018+.0016*Math.cos(u*2.1+k)*Math.cos(v*1.7)+.017*c*c)}p.computeVertexNormals();p.rotateX(-90*D);
      const cv=document.createElement('canvas');cv.width=PW;cv.height=PH;const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;const m=light.on(std({map,roughness:.86,emissive:0xffffff,emissiveMap:map,side:THREE.DoubleSide})),o=new THREE.Mesh(p,m);o.position.set(x,y+.0010,zc+.004);o.rotation.y=tilt[k][0]*D;T.add(o);paperM.push(m);sheets.push({cv,map});
      const sh=new THREE.Mesh(new THREE.PlaneGeometry(.262,.350).rotateX(-90*D),new THREE.MeshBasicMaterial({map:dark,transparent:true,opacity:.55,depthWrite:false}));sh.position.set(x,y+.0009,zc+.007);sh.renderOrder=1;T.add(sh)}
    /* a paper clip on the first sheet */{const c=[-.066,-.0338,zc-.128],q=[[0,.001,.018],[0,.001,-.012],[.0030,.001,-.0165],[.0062,.001,-.012],[.0062,.001,.0145],[.0036,.001,.0185],[.0011,.001,.0145],[.0011,.001,-.0075],[.0030,.001,-.0105],[.0048,.001,-.0075],[.0048,.001,.010]].map(([x,y,z])=>[c[0]+x*1.25,c[1]+y+(z<-.010?.0004:.0014),c[2]+z*1.25]);b.tube(wire,q,.00055,6,90)}
    b.build(T,{cast:false,lamps:light});T.visible=false;g.add(T);return {T,sheets,n:-1,k:0,dir:0,key:''}};
  const trays=[make(),make()];
  const fill=(t,n)=>{const d=all[n],key=d.p.id+d.r;t.n=n;t.T.position.set(d.x,d.top,face+d.o);if(t.key===key)return;t.key=key;pages(d.p,d.r).forEach((l,i)=>{const s=t.sheets[i];print(s.cv.getContext('2d'),PW,PH,l);s.map.needsUpdate=true})};
  /* both trays are drawn once at the start, so nothing has to be prepared when the first drawer opens */
  trays.forEach((t,i)=>fill(t,i*3));/* and again when the typeface has arrived */Promise.all([400,500,600].map(k=>document.fonts.load(`${k} 40px ${F}`))).then(()=>trays.forEach(t=>{t.key='';fill(t,t.n)})).catch(()=>{});
  let chosen=-1,want=-1;const find=(id,r=0)=>all.findIndex(d=>d.p.id===id&&d.r===r),world=(x,y,z)=>g.localToWorld(V(x,y,z));g.updateMatrixWorld(true);
  return {all,trays,titles:TITLES,/* for the start: shown while everything is compiled */show(v){trays.forEach(t=>t.T.visible=v||t.k>0)},
    /* a visitor chose this drawer. Nothing chosen: the drawer of the project on the screen is the open one */open(id,r=0){chosen=find(id,r);return chosen>=0},release(){chosen=-1},get chosen(){return chosen<0?null:all[chosen]},
    /* the drawer that stands open now */get now(){const t=trays.find(t=>t.dir>0&&t.k>.5);return t?all[t.n]:null},
    /* where to stand to read the papers of the chosen one */view(p){const d=all[Math.max(0,chosen)],z=face+OUT-.200;p.look.copy(world(d.x,d.top-.045,z));p.pos.copy(world(d.x,d.top+.560,z+.400));p.tall.look.copy(p.look);p.tall.pos.copy(world(d.x,d.top+.640,z+.400))},
    /* the middle and size of a front, and of the papers of the open drawer */front:n=>world(all[n].x,all[n].y,face),size:n=>[cw-.02,all[n].h-.012,.05],paper(v){const d=this.now;return d?v.copy(world(d.x,d.top-.030,face+OUT/2+.01)):v.set(0,-50,0)},
    tick(dt,auto,level,calm){want=chosen>=0?chosen:auto?find(auto,0):-1;let mine=trays.find(t=>t.n===want&&(t.k>0||t.dir>0));for(const t of trays)if(t!==mine&&t.k>0)t.dir=-1;
      if(want>=0){if(!mine){mine=trays.find(t=>t.k===0&&t.key===all[want].p.id+all[want].r)||trays.find(t=>t.k===0);if(mine)fill(mine,want)}if(mine)mine.dir=1}
      for(const t of trays){if(!t.dir)continue;const k=calm?+(t.dir>0):clamp(t.k+t.dir*dt/(t.dir>0?.95:.70));if(k!==t.k){t.k=k;const o=OUT*smooth(k);shift(t.n,o);t.T.position.z=face+o;t.T.visible=k>0}if(k===0)t.dir=0}
      for(const m of paperM)m.emissiveIntensity=.02+.10*level;for(const s of skins)if(s.card)s.card.emissiveIntensity=.02+.10*level}}}
