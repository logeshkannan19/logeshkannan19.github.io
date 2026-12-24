/* The server room: four racks behind glass in the corner beside the helmets. This is where JARVIS lives. A click opens the data and AI skills. */
import {THREE,V,D,M,Batch,paint,lamps,mix} from './kit.js';
import {HALL} from './room.js';
export const ROOM={x:7.72,z0:4.0,z1:6.98,h:2.46},U=.0445;
const F='"Saira Condensed","Arial Narrow",sans-serif';

/* the faces of the machines, drawn once: a flat server, a drive shelf, a switch full of ports, a vented blank */
const faces=()=>paint(1024,512,(c,W)=>{const row=(y,h,f)=>{c.save();c.beginPath();c.rect(0,y,W,h);c.clip();c.translate(0,y);const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#33383b');g.addColorStop(.12,'#1d2022');g.addColorStop(.9,'#141618');g.addColorStop(1,'#08090a');c.fillStyle=g;c.fillRect(0,0,W,h);f(h);c.restore()},mesh=(x,y,w,h)=>{c.fillStyle='#050606';c.fillRect(x,y,w,h);c.fillStyle='#2a2e31';for(let j=0;j*9<h;j++)for(let i=0;i*10<w;i++){c.beginPath();c.arc(x+i*10+(j%2?5:0),y+j*9,1.5,0,7);c.fill()}};
  row(0,88,h=>{mesh(190,16,560,h-32);c.fillStyle='#0a0b0c';c.fillRect(40,22,120,h-44);c.fillRect(800,22,150,h-44);c.fillStyle='#3a4044';for(let i=0;i<4;i++)c.fillRect(812+i*34,34,24,h-68)});
  row(88,176,h=>{for(let i=0;i<8;i++){const x=34+i*120;c.fillStyle='#08090a';c.fillRect(x,14,112,h-28);const g=c.createLinearGradient(x,0,x+112,0);g.addColorStop(0,'#40464a');g.addColorStop(.5,'#2a2e31');g.addColorStop(1,'#1c1f21');c.fillStyle=g;c.fillRect(x+4,18,104,h-36);mesh(x+14,30,84,h-86);c.fillStyle='#0b0c0d';c.fillRect(x+14,h-48,84,18);c.fillStyle='#596066';c.fillRect(x+18,h-46,34,3)}});
  row(264,88,h=>{for(let j=0;j<2;j++)for(let i=0;i<24;i++){const x=60+i*36+(i/6|0)*12,y=12+j*34;c.fillStyle='#4a5156';c.fillRect(x-2,y-2,30,30);c.fillStyle='#020303';c.fillRect(x,y,26,26);c.fillStyle='#6d5a2a';c.fillRect(x+5,y+2,16,3)}});
  row(352,88,h=>{c.fillStyle='#07080a';for(let i=0;i<46;i++)c.fillRect(66+i*20,18,10,h-36)})});

export function servers(scene){
  const g=new THREE.Group();scene.add(g);const {x:X,z0:A,z1:B,h:H}=ROOM,b=new Batch(),mid=(A+B)/2,len=B-A,wallAt=y=>HALL.x1-Math.max(0,y-.9)*.72;
  const strip=new THREE.MeshBasicMaterial(),blue=new THREE.MeshStandardMaterial({color:0x15506b,roughness:.6}),grey=new THREE.MeshStandardMaterial({color:0x84898c,roughness:.6}),face=new THREE.MeshStandardMaterial({map:faces(),metalness:.35,roughness:.55}),
    tile=new THREE.MeshStandardMaterial({metalness:.3,roughness:.5,map:paint(256,256,(c,w)=>{c.fillStyle='#4d5256';c.fillRect(0,0,w,w);c.strokeStyle='#15171a';c.lineWidth=5;c.strokeRect(0,0,w,w);c.fillStyle='#14171a';for(let j=0;j<12;j++)for(let i=0;i<12;i++){c.beginPath();c.arc(30+i*18,30+j*18,3.4,0,7);c.fill()}},{repeat:[1,1]})});
  /* ---------- raised floor, frame, glass and roof ---------- */
  {const f=new THREE.PlaneGeometry(HALL.x1-X,len),u=f.attributes.uv;f.rotateX(-90*D);for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*(HALL.x1-X)/.6,u.getY(i)*len/.6);b.add(tile,f,(X+HALL.x1)/2,.075,mid).box(M.iron,.07,.10,len,X,.05,mid).box(M.iron,HALL.x1-X,.10,.07,(X+HALL.x1)/2,.05,A)}
  const DZ=[4.98,6.02];for(const z of [A,...DZ,B-.02])b.box(M.steelDark,.055,H-.08,.055,X,.09+(H-.08)/2,z,0,.006);
  b.box(M.iron,.09,.17,len+.05,X,H+.095,mid,0,.008).box(M.iron,1.30,.05,len+.03,X+.60,H+.185,mid,0,.006).box(M.iron,wallAt(H)-X,.10,.07,(X+wallAt(H))/2,H+.06,A,0,.006).box(M.steelDark,.05,H-.08,.05,8.52,.09+(H-.08)/2,A,0,.006);
  /* the door: its own frame, two hinges and a long handle */
  for(const s of [0,1])b.box(M.steel,.030,H-.20,.036,X-.012,.13+(H-.20)/2,DZ[s]+(s?-1:1)*.055,0,.004);for(const y of [.15,H-.09])b.box(M.steel,.030,.040,DZ[1]-DZ[0]-.09,X-.012,y,(DZ[0]+DZ[1])/2,0,.004);for(const y of [.42,2.02])b.cyl(M.chrome,.013,.013,.12,X-.035,y,DZ[1]-.03,0,0,0,16);
  b.cyl(M.chrome,.011,.011,.44,X-.066,1.10,DZ[0]+.095,0,0,0,18);for(const y of [.94,1.26])b.cyl(M.chrome,.008,.008,.05,X-.044,y,DZ[0]+.095,0,0,90*D,12);
  const pane=new THREE.MeshPhysicalMaterial({color:0x04080a,roughness:.03,transparent:true,opacity:.10,envMapIntensity:.9,depthWrite:false,side:THREE.DoubleSide}),glass=(geo,x,y,z,ry)=>{const o=new THREE.Mesh(geo,pane);o.position.set(x,y,z);o.rotation.y=ry;o.renderOrder=3;g.add(o)};
  for(const [p,q] of [[A,DZ[0]],DZ,[DZ[1],B]])glass(new THREE.PlaneGeometry(q-p-.05,H-.10),X,.10+(H-.10)/2,(p+q)/2,-90*D);
  {const s=new THREE.Shape();s.moveTo(X,.10);s.lineTo(9.98,.10);s.lineTo(9.98,.92);s.lineTo(wallAt(H),H);s.lineTo(X,H);s.closePath();glass(new THREE.ShapeGeometry(s),0,0,A,0)}
  /* a frosted band at eye level, as every glass door has one */
  {const m=new THREE.MeshStandardMaterial({color:0x9fb4b8,transparent:true,opacity:.10,roughness:.9,depthWrite:false,side:THREE.DoubleSide});for(const [p,q] of [[A,DZ[0]],DZ,[DZ[1],B]])for(const [y,h] of [[1.02,.05],[1.10,.012]]){const o=new THREE.Mesh(new THREE.PlaneGeometry(q-p-.06,h),m);o.position.set(X-.004,y,(p+q)/2);o.rotation.y=-90*D;o.renderOrder=4;g.add(o)}}
  /* the name over the door */
  const sign=paint(512,96,(c,W,h)=>{c.clearRect(0,0,W,h);c.fillStyle='#d9f4f8';c.font=`600 66px ${F}`;c.textAlign='center';c.textBaseline='middle';try{c.letterSpacing='8px'}catch{}c.fillText('JARVIS',W/2,h/2+4)},{text:true}),name=new THREE.Mesh(new THREE.PlaneGeometry(.72,.135),new THREE.MeshBasicMaterial({map:sign,transparent:true,depthWrite:false}));name.position.set(X-.0475,H+.095,(DZ[0]+DZ[1])/2);name.rotation.y=-90*D;g.add(name);
  /* dark panels behind the racks, so the light stays in the room */
  b.box(M.iron,wallAt(2.0)-X-.1,H-.1,.02,(X+wallAt(2.0))/2-.03,.10+(H-.1)/2,B,0);
  /* ---------- racks ---------- */
  const RW=.62,FX=8.42,DP=.70,Y0=.075,RH=2.02,led=[],uv=(geo,y0,y1)=>{const u=geo.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,1-mix(y1,y0,u.getY(i))/512);return geo},ROW={s:[0,88],d:[88,264],n:[264,352],v:[352,440]},lamp=(y,z,c,x=FX-.004)=>led.push([x,y,z,c]);
  const plans=['vsnsvddssvsnssvddsvssddv','vddvsnnsvssddvssnsvsddsv','vssddvsnsvddsvsnnsvssvdd','vsnsvssddvssnsvddvsdsnsv'];
  plans.forEach((plan,r)=>{const z=B-.30-RW/2-.06-r*RW,L=z-RW/2,W=RW-.13;
    for(const s of [-1,1])b.box(M.black,DP,RH,.028,FX+DP/2,Y0+RH/2,z+s*(RW/2-.014)).box(M.iron,.05,RH,.045,FX+.02,Y0+RH/2,z+s*(RW/2-.044),0,.004);b.box(M.black,DP,.05,RW,FX+DP/2,Y0+RH-.025,z,0,.006).box(M.black,DP,.05,RW,FX+DP/2,Y0+.025,z,0,.006).box(M.black,.02,RH-.1,RW-.06,FX+DP-.02,Y0+RH/2,z);
    let y=Y0+.075,k=0;while(y<Y0+RH-.11){const t=plan[k++%plan.length],h=(t==='d'?2:1)*U,[p,q]=ROW[t],c=y+h/2,out=t==='v'?.014:t==='n'?.004:0;
      b.box(M.black,.30,h-.004,W,FX+.15+out+.002,c,z).add(face,uv(new THREE.PlaneGeometry(W-.004,h-.005),p,q),FX+out,c,z,0,-90*D);
      if(t!=='v')for(const s of [-1,1])b.box(t==='n'?M.steelDark:M.steel,.012,h*.62,.010,FX-.007,c,z+s*(W/2-.012),0,.003);
      const zz=v=>z+W/2-v*W;/* v runs from left to right, seen from the aisle */
      if(t==='s'){lamp(c+.006,zz(.060),0);lamp(c-.008,zz(.060),1);lamp(c+.004,zz(.100),0)}
      if(t==='d')for(let i=0;i<8;i++)lamp(c-h*.27,zz((34+i*120+88)/1024),i%5===3?1:0);
      if(t==='n'){for(let i=0;i<12;i++)lamp(c+(i%2?.0145:-.0005),zz((60+i*72+(i*2/6|0)*12+13)/1024),i%7===5?2:0);
        /* patch leads: out of a port, down in a loose bow and into the duct at the side */
        for(let i=0;i<9;i++){const v=(60+i*2.6*36+13)/1024,s=v<.5?1:-1,z0=zz(v),z1=z+s*(RW/2-.045),d=.030+.011*(i%3),m=i%4===1?grey:i%3===0?M.rubber:blue;b.tube(m,[[FX+.004,c-.010,z0],[FX-.022,c-.012,z0],[FX-d-.012,c-.045,mix(z0,z1,.30)],[FX-d-.010,c-.070,mix(z0,z1,.75)],[FX-.012,c-.085-.01*(i%3),z1]],.0030,5,14)}}
      y+=h+.0015}
    /* cable ducts between the racks, and the bundle that comes down from the tray */
    for(let i=0;i<5;i++){const u=z+RW/2-.045+(i-2)*.0085;b.tube([blue,M.rubber,grey,M.rubber,blue][i],[[FX+.30,H-.22,z+.10+(i-2)*.02],[FX+.20,H-.24,z+.14+(i-2)*.02],[FX+.05,Y0+RH+.03,u],[FX-.010,Y0+RH-.10,u],[FX-.012,Y0+1.2,u],[FX-.012,Y0+.20,u]],.0050,6,26)}
    for(const h of [.42,.86,1.30,1.74])b.box(M.black,.026,.014,.062,FX-.012,Y0+h,z+RW/2-.045,0,.003)});
  /* ---------- cable tray under the roof with neat rows of cable ---------- */
  const T0=B-.25,T1=A+.10,TX=FX+.30;for(const s of [-1,1])b.box(M.steelDark,.014,.06,T0-T1,TX+s*.16,H-.26,(T0+T1)/2);for(let z=T1+.1;z<T0;z+=.22)b.box(M.steelDark,.32,.012,.020,TX,H-.285,z);for(const z of [A+.6,mid,B-.7])for(const s of [-1,1])b.bar(M.steelDark,[TX+s*.16,H-.24,z],[TX+s*.16,H+.02,z],.004,6);
  for(let i=0;i<9;i++)b.bar([blue,M.rubber,M.rubber,grey,M.rubber,blue,M.rubber,grey,blue][i],[TX-.13+i*.0325,H-.262,T0],[TX-.13+i*.0325,H-.262,T1],.0115,8);for(let i=0;i<6;i++)b.bar(i%3?M.rubber:blue,[TX-.10+i*.04,H-.240,T0],[TX-.10+i*.04,H-.240,T1+.3],.0105,8);
  /* ---------- light: two long lamps in the roof ---------- */
  for(const z of [A+.80,B-.75])b.box(M.steelDark,.10,.030,1.20,X+.34,H-.016,z,0,.004).box(strip,.060,.008,1.14,X+.34,H-.034,z);
  const lit=lamps([[X+.34,H-.10,A+.55],[X+.34,H-.10,mid],[X+.34,H-.10,B-.50]],[.98,1.22,1.32]);b.build(g,{lamps:lit,cast:false});
  /* ---------- the small lights. Each has a rhythm of its own and swells softly, none of them flashes ---------- */
  const n=led.length,P=new Float32Array(n*12),K=new Float32Array(n*12),I=[],r=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(90817);led.forEach(([x,y,z,c],i)=>{const a=r()*6.28,s=c===1?.5+r()*.6:1.2+r()*2.6;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([u,v],k)=>{P.set([x-.002,y+v*.0024,z-u*.0038],(i*4+k)*3);K.set([a,s,c],(i*4+k)*3)});const o=i*4;I.push(o,o+1,o+2,o,o+2,o+3)});
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('k',new THREE.BufferAttribute(K,3));geo.setIndex(I);const u={t:{value:0},on:{value:1}},dots=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:'attribute vec3 k;uniform float t;varying vec3 c;void main(){float w=sin(t*k.y+k.x)*.6+sin(t*k.y*1.73+k.x*2.1)*.4,b=k.z>.5&&k.z<1.5?.75+.25*w:mix(.10,1.,smoothstep(-.25,.45,w));c=(k.z<.5?vec3(.35,1.9,2.2):k.z<1.5?vec3(1.7,1.9,1.9):vec3(2.6,1.25,.25))*b;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float on;varying vec3 c;void main(){gl_FragColor=vec4(c*on,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));dots.renderOrder=2;g.add(dots);
  return {group:g,lights:n,set(v,p){lit.k.value=v;strip.color.setRGB(1.9*v,2.4*v,2.5*v);name.material.color.setScalar(.35+.65*p);u.on.value=p},tick(t,still){u.t.value=still?3:t}}}
