/* The hologram TV beside the showcase: a frame with clear glass, and in it the mind of JARVIS as a brain of light.
   It has six areas, one for each kind of thing JARVIS can answer about, with the true number of entries. One after another lights up and shows what is stored there. While JARVIS looks something up, the whole network fires. */
import {THREE,V,D,M,Batch,clamp,mix,glow,fan,decal,paint,lettered} from './kit.js';
const F='"Saira Condensed","Arial Narrow",sans-serif',W=1.60,H=1.0,Y=1.46,TONE='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
/* own random numbers, so the brain looks the same on every visit and nothing else in the room changes */
const dice=(s=>()=>(s=(s*48271)%2147483647)/2147483647)(4177);
const step=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
/* the outline, from a direction to a point: longer than wide, flat below, a lobe at each side, a gap between the halves. Front is +x */
const form=(x,y,z,o)=>{const s=Math.abs(z),gap=Math.exp(-((z/.085)**2))*(y>-.35?1:.4),lobe=Math.exp(-(((x-.22)/.46)**2))*step(s,.30,.85)*step(-y,-.12,.45),k=1-.13*gap;
  o.x=x*.335*k*(x>0?1-.05*s*s:1);o.y=y*(y>0?.232:.142)*(1-.19*gap)-.060*lobe-.020*x*x*(x>0?1:-.2);o.z=z*.238*(1-.20*Math.max(0,x)**2)*(1+.05*lobe);const u=o.y+.022+.34*(o.x-.05),cut=Math.exp(-((u/.017)**2))*step(s,.45,.75)*step(o.x,-.13,-.04)*step(-o.x,-.27,-.20);o.z*=1-.13*cut;o.cut=cut;return o};
/* folds: waves from all sides give the winding pattern. Both halves are alike, but not mirrored to the last fold */
const waves=Array.from({length:15},()=>{const a=dice()*Math.PI*2,h=dice()*2-1,r=Math.sqrt(1-h*h),k=2*Math.PI/(.074+dice()*.020);return [Math.cos(a)*r*k,h*k,Math.sin(a)*r*k,dice()*6.283]});
const field=(x,y,z)=>{let f=0;const q=z<0?-z+.013:z;for(const [a,b,c,p] of waves)f+=Math.cos(a*x+b*y+c*q+p);return f*.36},/* -1 in a furrow, 1 on a crown. The furrows are the thin lines between two waves */fold=f=>1-2*Math.exp(-f*f*7.5);

export function mind(scene,data,{x,z,ry},{light=false}={}){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  /* ---------- the frame, its foot and the projector under the glass ---------- */
  const b=new Batch(),e=.020;
  for(const s of [-1,1])b.box(M.black,e,H+e*2,.030,s*(W+e)/2,Y,0,0,.005).box(M.black,W,e,.030,0,Y+s*(H+e)/2,0,0,.005).box(M.steelDark,.005,H+e*2+.006,.038,s*(W/2+e+.001),Y,0,0,.002);
  b.box(M.steelDark,W+e*2+.012,.006,.038,0,Y+H/2+e+.002,0,0,.002);
  const y0=Y-H/2-e;b.box(M.iron,1.12,.074,.15,0,y0-.037,.012,0,.014).box(M.steelDark,1.13,.008,.156,0,y0-.076,.012,0,.003).box(M.cyan,.92,.005,.010,0,y0+.0015,.060);
  for(const q of [-.36,0,.36])b.cyl(M.chrome,.027,.027,.010,q,y0-.036,.090,90*D,0,0,32).cyl(M.gloss,.020,.022,.014,q,y0-.036,.091,90*D,0,0,32);
  b.box(M.steelDark,.15,y0-.10,.052,0,(y0-.10)/2+.03,-.012,0,.010).box(M.iron,.022,y0-.16,.058,0,(y0-.16)/2+.05,-.012,0,.004).box(M.steelDark,.94,.022,.46,0,.013,0,0,.010).box(M.iron,.26,.030,.20,0,.036,-.006,0,.010);
  for(const s of [-1,1])for(const q of [-1,1])b.cyl(M.chrome,.008,.008,.006,s*.43,.026,q*.19,0,0,0,16);
  b.tube(M.rubber,[[0,.10,-.045],[.04,.02,-.16],[.22,.011,-.42],[.16,.011,-.90],[.20,.012,-1.86]],.009,8,40);
  b.build(g);
  const smoke=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({color:0x02070a,transparent:true,opacity:.89,side:THREE.DoubleSide,depthWrite:false}));smoke.position.set(0,Y,-.008);/* after the wall with its joints and pools of light, so that they stay behind the glass */smoke.renderOrder=1;smoke.userData.pane=true;g.add(smoke);
  /* a little matt, or every lamp of the room would show in it as a dot */const pane=M.glass.clone();pane.roughness=.42;pane.envMapIntensity=.7;const glass=new THREE.Mesh(new THREE.PlaneGeometry(W,H),pane);glass.position.set(0,Y,-.004);glass.renderOrder=1;g.add(glass);
  const air=paint(400,250,(c,w,h)=>{c.clearRect(0,0,w,h);const v=c.createRadialGradient(w/2,h*.52,h*.1,w/2,h*.52,w*.62);v.addColorStop(0,'rgba(255,255,255,.42)');v.addColorStop(.55,'rgba(255,255,255,.17)');v.addColorStop(1,'rgba(255,255,255,.34)');c.fillStyle=v;c.fillRect(0,0,w,h);c.fillStyle='rgba(0,0,0,.30)';for(let y=0;y<h;y+=2)c.fillRect(0,y,w,1)}),
    sheen=decal(air,0x0a343e,W,H,.62),beam=decal(fan,0x2fb9cc,.98,.74,.10),pool=decal(glow,0x2fb9cc,2.3,1.5,.10);sheen.position.set(0,Y,-.002);beam.position.set(0,y0+.36,.02);pool.rotation.x=-90*D;pool.position.set(0,.006,.25);sheen.renderOrder=beam.renderOrder=2;g.add(sheen,beam,pool);

  /* ---------- the brain ---------- */
  const brain=new THREE.Group();brain.scale.setScalar(1.16);g.add(brain);
  const U={t:{value:0},on:{value:1},e:{value:0},px:{value:1},C:{value:V(0,0,0)},A:{value:0}},head='uniform float t,on,e,px,A;uniform vec3 C;',
    /* the area that is awake turns to warm gold, and its signal runs out over the whole brain */area='float w=exp(-dot(q-C,q-C)*92.)*A;float r=length(q-C);float ring=pow(max(0.,.5+.5*sin(r*46.-t*3.4)),14.)*exp(-r*5.5)*A;vec3 cold=vec3(.16,.72,.90),hot=vec3(1.0,.56,.17);';
  const o={x:0,y:0,z:0,cut:0},pos=[],hi=[],ix=[],ball=(n,m,f)=>{const k=pos.length/3;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=j/m*Math.PI,q=i/n*Math.PI*2;f(Math.cos(a),Math.sin(a)*Math.cos(q),Math.sin(a)*Math.sin(q))}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const p=k+j*(n+1)+i,r=p+n+1;ix.push(p,p+1,r,p+1,r+1,r)}};
  const crown=[],base=[];ball(light?150:216,light?84:120,(a,q,c)=>{form(a,q,c,o);const f=Math.max(-1,fold(field(o.x,o.y,o.z))-o.cut*2),k=1+f*.034;base.push(o.x,o.y,o.z,o.cut);pos.push(o.x*k,o.y*k,o.z*k);hi.push(f);if(f>.90&&dice()<.35)crown.push(V(o.x*k,o.y*k,o.z*k))});
  /* the small brain below at the back, with fine level lines, and the stem */
  ball(72,60,(a,q,c)=>{const f=Math.sin(q*30+a*3),k=1+f*.022;pos.push(-.178+a*.112*k,-.122+q*.074*k-.018*Math.abs(c),c*.138*k);hi.push(f*.7)});
  ball(28,24,(a,q,c)=>{/* a tube that thins out */const u=(1-a)/2,r=(.040-.014*u)*Math.min(1,Math.sqrt(Math.max(0,1-a*a))*2.6);pos.push(-.062-.050*u*u-.02*u+q*r,-.070-.190*u,c*r*1.15);hi.push(-.1+.35*Math.sin(u*60))});
  while(base.length<pos.length/3*4)base.push(0,0,0,-1);
  const sg=new THREE.BufferGeometry();sg.setAttribute('base',new THREE.BufferAttribute(new Float32Array(base),4));sg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));sg.setAttribute('hi',new THREE.BufferAttribute(new Float32Array(hi),1));sg.setIndex(ix);sg.computeVertexNormals();sg.computeBoundingSphere();
  const skin=new THREE.Mesh(sg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...U,K:{value:waves.map(w=>new THREE.Vector4(...w))}},vertexShader:'attribute float hi;attribute vec4 base;varying float h;varying vec3 n,p,q;varying vec4 b;void main(){h=hi;b=base;q=position;vec4 v=modelViewMatrix*vec4(position,1.);p=v.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*v;}',
    fragmentShader:head+'uniform vec4 K[15];varying float h;varying vec3 n,p,q;varying vec4 b;void main(){'+area+'float H=h;if(b.w>=0.){vec3 s=vec3(b.xy,b.z<0.?.013-b.z:b.z);float v=0.;for(int i=0;i<15;i++)v+=cos(dot(K[i].xyz,s)+K[i].w);v*=.36;H=max(-1.,1.-2.*exp(-v*v*7.5)-b.w*2.);}/* never below zero: the root of a negative number is no number, and the glow would spread it over the whole picture */float f=clamp(1.-abs(dot(n,p))/max(1e-6,length(n)*length(p)),0.,1.);float ridge=smoothstep(-.7,1.,H);float l=.012+.40*pow(f,2.8)*(.35+.65*ridge)+.27*ridge*ridge*(.45+.55*f);l*=.86+.14*sin(gl_FragCoord.y*1.5);vec3 c=mix(cold,hot,clamp(w*1.25+ring*.7,0.,1.));gl_FragColor=vec4(c*l*(1.+w*2.1+ring*1.6+e*.55)*on,1.);'+TONE}));skin.renderOrder=3;brain.add(skin);
  /* the network: points on the crowns of the folds and deep inside, each joined to its neighbours */
  const dot=[],far=(p,d)=>dot.every(q=>q.distanceToSquared(p)>d*d);for(const p of crown)if(dot.length<250&&far(p,.040))dot.push(p.clone().multiplyScalar(1.012));const outer=dot.length;for(let i=0;i<900&&dot.length<outer+80;i++){const a=dice()*6.283,h=dice()*2-1,r=Math.sqrt(1-h*h);form(Math.cos(a)*r,h,Math.sin(a)*r,o);const p=V(o.x,o.y,o.z).multiplyScalar(.25+.60*dice());if(far(p,.045))dot.push(p)}
  const pairs=new Set();dot.forEach((p,i)=>dot.map((q,j)=>[p.distanceToSquared(q),j]).sort((a,c)=>a[0]-c[0]).slice(1,5).forEach(([d,j])=>d<.0165&&pairs.add(i<j?i*1000+j:j*1000+i)));
  const lp=[],lu=[];for(const k of pairs){const i=Math.floor(k/1000),j=k%1000,s=dice(),v=.10+.22*dice(),way=dice()<.5;for(const [p,u] of [[dot[i],way?0:1],[dot[j],way?1:0]]){lp.push(p.x,p.y,p.z);lu.push(u,s,v)}}
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(lp),3));lg.setAttribute('u',new THREE.BufferAttribute(new Float32Array(lu),3));
  const net=new THREE.LineSegments(lg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:U,vertexShader:'attribute vec3 u;varying vec3 k,q;void main(){k=u;q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:head+'varying vec3 k,q;void main(){'+area+'float s=(k.x-(fract(t*k.z+k.y)*3.2-1.1))*3.4;float go=exp(-s*s);vec3 c=mix(cold,hot,clamp(w*1.3,0.,1.));gl_FragColor=vec4((c*(.055+w*.32)+mix(vec3(.55,1.,1.1),vec3(1.2,.8,.4),clamp(w*1.3,0.,1.))*go*(.62+e*.7+w))*on,1.);'+TONE}));net.renderOrder=4;brain.add(net);
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(dot.flatMap(p=>[p.x,p.y,p.z])),3));pg.setAttribute('s',new THREE.BufferAttribute(new Float32Array(dot.map(()=>dice())),1));
  const pts=new THREE.Points(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:U,vertexShader:head+'attribute float s;varying float f;varying vec3 q;void main(){q=position;f=pow(max(0.,.5+.5*sin(t*(.7+s*1.3)+s*40.)),10.);vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=px*(.0052+.0062*s+.007*f+.004*e)/-v.z;gl_Position=projectionMatrix*v;}',
    fragmentShader:head+'varying float f;varying vec3 q;void main(){'+area+'float d=length(gl_PointCoord-.5);float a=1.-smoothstep(0.,.5,d);gl_FragColor=vec4(mix(vec3(.38,.95,1.05),vec3(1.2,.72,.28),clamp(w*1.4,0.,1.))*a*a*(.55+1.5*f+w*1.4+e*.6)*on,1.);'+TONE}));pts.renderOrder=5;brain.add(pts);
  const halo=decal(glow,0x1c8fa3,1.35,.95,.20);halo.position.set(0,Y,-.006);halo.renderOrder=2;g.add(halo);

  /* ---------- what is in it ---------- */
  const short=s=>s.split('. ')[0].replace(/\.$/,''),AREAS=[
    {n:'Projects',at:V(.225,.085,.120),list:data.projects.map(p=>`${p.name}: ${short(p.line)}`)},{n:'Experience',at:V(.030,.185,.105),list:[...data.career].reverse().map(c=>`${c.role}, ${c.place}`)},{n:'Skills',at:V(.140,-.090,.185),list:data.skills.flatMap(s=>s[1])},
    {n:'Certificates',at:V(-.165,.130,.125),list:data.certificates.map(c=>`${c.title}, ${c.by.split(',')[0]}`)},{n:'Education',at:V(-.285,.010,.075),list:data.education.map(q=>`${q[0]}, ${q[1]} to ${q[2]}`)},{n:'Vehicles',at:V(-.185,-.150,.090),list:data.vehicles.map(v=>v.name)}];
  /* three names on the right, where the forehead is, and three on the left */
  const rowY=[.215,0,-.215],spot=i=>[i<3?1:-1,rowY[i%3]];
  const K=light?.72:1,sheet=(w,h)=>{const c=document.createElement('canvas');c.width=Math.round(w*K);c.height=Math.round(h*K);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const q=c.getContext('2d');q.scale(K,K);return {c:q,t,w,h}},page=sheet(1600,1000),news=sheet(1200,76);
  const write=(s,q,X,Yy,size,col,weight,al)=>{s.c.font=`${weight} ${size}px ${F}`;s.c.textAlign=al;s.c.fillStyle=col;s.c.fillText(q,X,Yy)};
  let said=['','',''];const draw=()=>{const s=page,[hi,time,town]=said;s.c.clearRect(0,0,s.w,s.h);write(s,hi,48,100,74,'#dffbff',600,'left');write(s,'JARVIS',50,146,38,'rgba(143,226,240,.85)',500,'left');write(s,time,1552,100,74,'#dffbff',600,'right');write(s,town,1550,146,38,'rgba(143,226,240,.85)',500,'right');
    AREAS.forEach((a,i)=>{const [d,y]=spot(i),X=d>0?1552:48,al=d>0?'right':'left',Yy=500-y*1000;write(s,String(a.list.length),X,Yy+4,80,'#dffbff',600,al);write(s,a.n,X,Yy+46,42,'rgba(143,226,240,.92)',500,al)});s.t.needsUpdate=true};
  let now=0,item=AREAS.map(()=>0),told='';const tell=()=>{const a=AREAS[now],q=a.list[item[now]%a.list.length]||'',s=news;let k=44;told=q;s.c.clearRect(0,0,s.w,s.h);s.c.font=`500 ${k}px ${F}`;const w=s.c.measureText(q).width;if(w>s.w-20)k*=(s.w-20)/w;write(s,q,s.w/2,54,k,'#ffd9a6',500,'center');s.t.needsUpdate=true};
  draw();tell();lettered.push(()=>{draw();tell()});
  const face=decal(page.t,0xffffff,W,H,.95),line=decal(news.t,0xffffff,1.2,.076,.95);face.position.set(0,Y,.004);line.position.set(0,Y-H/2+.068,.006);face.renderOrder=line.renderOrder=6;g.add(face,line);
  /* a thin line from every name to its place in the brain. It follows while the brain turns */
  const wg=new THREE.BufferGeometry(),wp=new Float32Array(6*4*3),wc=new Float32Array(6*4*3);wg.setAttribute('position',new THREE.BufferAttribute(wp,3).setUsage(THREE.DynamicDrawUsage));wg.setAttribute('color',new THREE.BufferAttribute(wc,3).setUsage(THREE.DynamicDrawUsage));wg.boundingSphere=new THREE.Sphere(V(0,Y,0),1);
  const wires=new THREE.LineSegments(wg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));wires.renderOrder=5;g.add(wires);
  const mark=decal(glow,0xffa24a,.10,.10,.0);mark.renderOrder=7;g.add(mark);

  /* ---------- life ---------- */
  let run=0,yaw=-.35,e2=0,goal=0,since=0,hold=0,A=0,want=now,near=false;const LV={idle:0,listen:.35,think:1,speak:.6},STAY=3.6,p=V(0,0,0);
  let asked=-1,again=false;const next=i=>{want=i};
  return {group:g,areas:AREAS,get now(){return AREAS[now].n},get told(){return told},get text(){return said},
    /* what JARVIS is doing, and which area the answer came from */set(m){goal=LV[m]||0},look(n,q=''){const i=AREAS.findIndex(a=>a.n===n);if(i<0)return;hold=7;next(i);/* the line below names the entry the question was about */const has=s=>s.length>1&&` ${q.toLowerCase().replace(/[^a-z0-9+&]+/g,' ')} `.includes(` ${s.toLowerCase()} `),L=AREAS[i].list,k=L.findIndex(s=>has(s.split(/[:,]/)[0]));asked=k>=0?k:L.findIndex(s=>s.split(' ')[0].length>3&&has(s.split(' ')[0]));if(asked>=0&&i===now&&item[i]%L.length!==asked)again=true},
    /* greeting, time and town of the visitor */say(...q){if(q.join()!==said.join()){said=q;draw()}},size(h,fov){U.px.value=h/(2*Math.tan(fov*D/2))},
    tick(t,dt,cam,v,still){const d=cam.position.distanceTo(p.set(x,Y,z));near=d<13;if(!near)return;
      e2+=(goal-e2)*Math.min(1,dt*4);run+=dt*(still?.35:1)*(1+e2*2.6);const far=.55+.45*clamp((9-d)/5);U.t.value=run;U.e.value=e2;U.on.value=v*far;
      since+=dt;hold=Math.max(0,hold-dt);if(want===now&&!again&&!hold&&since>STAY){next((now+1)%6)}
      /* one area goes dark before the next one wakes */if(want!==now||again){A-=dt*(hold?4:2.2);if(A<=0){A=0;now=want;again=false;item[now]=asked>=0?asked:item[now]+1;asked=-1;since=0;U.C.value.copy(AREAS[now].at);tell()}}else A=Math.min(1,A+dt*1.8);if(hold&&want===now)since=0;U.A.value=A;
      yaw=still?-.30:-.18+Math.sin(run*.20)*.62;brain.rotation.y=yaw;brain.rotation.z=still?0:Math.sin(run*.13)*.035;brain.position.set(0,Y+.030,.015);brain.position.y+=(still?0:Math.sin(run*.5)*.006);brain.updateMatrix();
      for(let i=0;i<6;i++){const [s,y]=spot(i),q=p.copy(AREAS[i].at).applyMatrix4(brain.matrix),k=i*12,a=i===now?A:0,Yy=Y+y+.030,X=s*.560,B=s*.455;if(i===now){mark.position.set(q.x,q.y,q.z+.02);mark.updateMatrix()}wp.set([q.x,q.y,q.z,B,Yy,.004,B,Yy,.004,X,Yy,.004],k);const c0=.05+a*.95,c=[mix(.16,1.0,a)*c0,mix(.72,.56,a)*c0,mix(.9,.17,a)*c0].map(u=>u*(1.1)*v*far+.0);for(let j=0;j<4;j++)wc.set(c,k+j*3)}
      wg.attributes.position.needsUpdate=wg.attributes.color.needsUpdate=true;mark.material.opacity=.85*A*v*far;
      face.material.opacity=.92*v;line.material.opacity=.95*A*v;sheen.material.opacity=.62*v;beam.material.opacity=(.10+.05*e2)*v;pool.material.opacity=.10*v;halo.material.opacity=(.17+.10*e2)*v*far}}}
