/* The power station around the reactor: cooling pipes with valves and gauges on the back wall, a switch cabinet with thick cables on the left wall, and the yellow line nobody should cross. */
import {THREE,V,D,M,Batch,lathe,paint,lamps,mix,clamp} from './kit.js';
import {HALL} from './room.js';
import {REACTOR as R} from './reactor.js';
import {sweep} from './chair.js';
const F='"Saira Condensed","Arial Narrow",sans-serif',WALL=HALL.z0,X=R.x,Z=R.z;

export function plant(scene,roof){
  const g=new THREE.Group(),b=new Batch(),up=new Batch();scene.add(g);
  /* ---------- the yellow line: paint on concrete, rubbed off where people walk ---------- */
  {const r=1.98,w=.075,a0=-40*D,a1=222*D,n=1024,map=paint(n,64,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#c99a1c';c.fillRect(0,3,W,H-6);c.globalCompositeOperation='destination-out';let s=71;const q=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<900;i++){const x=q()*W,o=.10+.55*Math.pow(.5+.5*Math.sin(x*.021+1),3);c.fillStyle=`rgba(0,0,0,${o*q()})`;c.beginPath();c.ellipse(x,q()*H,2+q()*16,1+q()*5,q()*.4,0,7);c.fill()}}),
    geo=new THREE.RingGeometry(r-w/2,r+w/2,160,1,a0,a1-a0),u=geo.attributes.uv,m=161;for(let i=0;i<u.count;i++)u.setXY(i,(i%m)/160*3,i<m?0:1);map.wrapS=THREE.RepeatWrapping;
    const o=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map,transparent:true,roughness:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,envMapIntensity:.4}));o.rotation.x=-90*D;o.position.set(X,.0014,Z);o.receiveShadow=true;g.add(o)}
  /* ---------- cooling: two wide pipes come out of the foot, stand up at the wall and leave through the ceiling ---------- */
  const flange=(x,y,z,rx=0,rz=0,r=.075,m=M.steel)=>{b.cyl(m,r+.045,r+.045,.018,x,y,z,rx,0,rz,36);const o=new THREE.Object3D();o.position.set(x,y,z);o.rotation.set(rx,0,rz,'YXZ');o.updateMatrix();for(let i=0;i<8;i++){const a=i*45*D,p=V(Math.cos(a)*(r+.027),.012,Math.sin(a)*(r+.027)).applyMatrix4(o.matrix);b.add(M.chrome,new THREE.CylinderGeometry(.0085,.0085,.012,6),p.x,p.y,p.z,rx,0,rz)}},
    pipe=(pts,r,m=M.steelDark)=>b.add(m,sweep(pts,()=>[r,r],{n:22,steps:pts.length*14})),
    wheel=(x,y,z,r=.085)=>{/* a hand wheel on its spindle, facing the room */b.cyl(M.chrome,.011,.011,.12,x,y,z-.06,90*D,0,0,14).add(M.red,new THREE.TorusGeometry(r,.0095,10,40),x,y,z-.11).cyl(M.red,.020,.020,.022,x,y,z-.11,90*D,0,0,18);for(let i=0;i<5;i++){const a=i*72*D;b.bar(M.red,[x,y,z-.11],[x+Math.cos(a)*r,y+Math.sin(a)*r,z-.11],.0055,8)}};
  const blue=new THREE.MeshStandardMaterial({color:0x1b4c66,roughness:.5,metalness:.2}),PX=[-6.66,-6.32],PZ=WALL-.20,r=.075;
  PX.forEach((x,i)=>{const fz=Z+.18-i*.30,fx=X+Math.sqrt(1.12*1.12-(fz-Z)**2);
    pipe([[fx-.20,.24,fz],[fx-.05,.24,fz],[fx+.10,.24,fz],[fx+.22,.24,fz],[x-.10,.24,PZ-.62+i*.0],[x-.02,.24,PZ-.40],[x,.27,PZ-.20],[x,.40,PZ-.06],[x,.62,PZ],[x,.95,PZ]],r);
    const e=V(1,0,0);/* a collar on the foot, and the joint screwed onto it */b.cyl(M.iron,.104,.112,.16,fx-.075,.24,fz,0,0,-90*D,36);flange(fx+.012,.24,fz,0,90*D,r,M.steelDark);
    /* valve body, then straight up to the ceiling */
    b.cyl(M.steelDark,r,r,.62,x,1.20,PZ,0,0,0,28).add(M.iron,new THREE.SphereGeometry(.118,28,20),x,1.02,PZ,0,0,0,[1,1.05,1]).cyl(M.iron,.052,.052,.10,x,1.02,PZ-.12,90*D,0,0,22).cyl(M.steelDark,r,r,HALL.h-1.45,x,1.45+(HALL.h-1.45)/2,PZ,0,0,0,28);flange(x,.88,PZ);flange(x,1.16,PZ);wheel(x,1.02,PZ-.15);
    for(const y of [1.52,2.62,3.72,4.82])flange(x,y,PZ);
    for(const y of [1.86,3.10,4.30]){b.box(M.steelDark,.24,.05,.035,x,y,WALL-.018,0,.006).add(M.steelDark,new THREE.TorusGeometry(r+.006,.010,8,30),x,y,PZ,90*D).box(M.steelDark,.035,.035,.12,x,y,WALL-.08)}
    /* a band says which way the water runs */b.cyl(i?M.red:blue,r+.0012,r+.0012,.05,x,2.24,PZ,0,0,0,28,true)});
  /* a thinner line joins them and feeds the gauges */
  b.bar(M.copper,[PX[0],1.36,PZ-.085],[PX[1],1.36,PZ-.085],.013,14);for(const x of PX)b.cyl(M.copper,.022,.022,.05,x,1.36,PZ-.085,90*D,0,0,16);
  /* ---------- three pressure gauges on a small steel plate ---------- */
  const GX=-5.86,GY=1.62,dial=paint(512,512,(c,w)=>{const m=w/2;c.fillStyle='#dcdad3';c.fillRect(0,0,w,w);c.translate(m,m);const a=v=>(-225+v*27)*D;c.lineWidth=22;c.strokeStyle='#a3241d';c.beginPath();c.arc(0,0,m*.80,a(8),a(10));c.stroke();c.strokeStyle=c.fillStyle='#15181a';for(let i=0;i<=50;i++){const q=a(i/5),l=i%5?.07:.13;c.lineWidth=i%5?3:7;c.beginPath();c.moveTo(Math.cos(q)*m*.88,Math.sin(q)*m*.88);c.lineTo(Math.cos(q)*m*(.88-l),Math.sin(q)*m*(.88-l));c.stroke()}c.font=`600 52px ${F}`;c.textAlign='center';c.textBaseline='middle';for(let i=0;i<=10;i+=2){const q=a(i);c.fillText(i,Math.cos(q)*m*.58,Math.sin(q)*m*.58)}c.font=`500 46px ${F}`;c.fillText('bar',0,m*.56);c.setTransform(1,0,0,1,0,0)},{text:true}),face=new THREE.MeshStandardMaterial({map:dial,roughness:.7,envMapIntensity:.4}),needles=[],nm=new THREE.MeshStandardMaterial({color:0x101214,roughness:.5});
  b.box(M.steel,.50,.62,.020,GX,GY,WALL-.055,0,.008);for(const u of [-.22,.22])for(const v of [-.28,.28])b.cyl(M.chrome,.010,.010,.05,GX+u,GY+v,WALL-.045,90*D,0,0,12);
  [[.0,.135,.118],[-.115,-.125,.088],[.115,-.125,.088]].forEach(([u,v,q],i)=>{const x=GX+u,y=GY+v,z=WALL-.068;b.add(M.chrome,lathe([[0,0],[q,0],[q+.004,.006],[q+.004,.036],[q-.002,.044],[q-.009,.044],[q-.010,.034]],48),x,y,z,-90*D).add(face,new THREE.CircleGeometry(q-.008,44),x,y,z-.034,0,180*D);
    const n=new THREE.Group(),w=new Batch();w.box(nm,.0055,q*.92,.0025,0,q*.30,0,0,.001).cyl(nm,.011,.011,.006,0,0,0,90*D,0,0,18);w.build(n,{cast:false});n.position.set(x,y,z-.038);n.rotation.y=180*D;g.add(n);needles.push(n);
    const p=new THREE.Mesh(new THREE.CircleGeometry(q-.008,40),M.glass);p.position.set(x,y,z-.0435);p.rotation.y=180*D;p.renderOrder=3;g.add(p)});
  b.tube(M.copper,[[PX[1]+.01,1.36,PZ-.085],[PX[1]+.12,1.36,PZ-.07],[GX-.115,1.33,WALL-.075],[GX-.115,1.40,WALL-.072]],.0075,8).tube(M.copper,[[PX[1]+.01,1.36,PZ-.085],[PX[1]+.14,1.345,PZ-.05],[GX+.10,1.31,WALL-.075],[GX+.115,1.40,WALL-.072]],.0075,8);
  /* ---------- switch cabinet with the thick cables that feed the building ---------- */
  const CX=HALL.x0+.29,CZ=4.86,front=CX+.285;b.box(M.iron,.56,.10,.98,CX,.05,CZ,0,.01).box(M.steelDark,.56,1.96,.98,CX,1.08,CZ,0,.014);for(const s of [-1,1]){b.box(M.steelDark,.016,1.80,.455,front,1.07,CZ+s*.236,0,.006).box(M.black,.012,.15,.022,front+.018,1.08,CZ+s*.045,0,.005).cyl(M.chrome,.012,.012,.014,front+.012,1.22,CZ+s*.045,0,0,90*D,16);for(let i=0;i<9;i++)b.box(M.black,.006,.010,.27,front+.009,.30+i*.026,CZ+s*.236).box(M.black,.006,.010,.27,front+.009,1.66+i*.026,CZ+s*.236)}
  const warn=new THREE.MeshStandardMaterial({roughness:.6,transparent:true,alphaTest:.5,map:paint(256,256,(c,w)=>{c.clearRect(0,0,w,w);c.lineJoin='round';c.beginPath();c.moveTo(128,34);c.lineTo(236,216);c.lineTo(20,216);c.closePath();c.fillStyle='#111';c.strokeStyle='#111';c.lineWidth=30;c.stroke();c.fill();c.fillStyle='#d8a521';c.strokeStyle='#d8a521';c.lineWidth=8;c.stroke();c.fill();c.fillStyle='#111';c.beginPath();c.moveTo(140,72);c.lineTo(100,146);c.lineTo(126,146);c.lineTo(112,200);c.lineTo(158,126);c.lineTo(131,126);c.lineTo(150,76);c.closePath();c.fill()})});b.add(warn,new THREE.PlaneGeometry(.19,.19),front+.012,1.44,CZ-.236,0,90*D);
  for(let i=0;i<3;i++)b.cyl(M.iron,.017,.017,.012,front+.012,1.50-i*.0,CZ+.15+i*.075,0,0,90*D,18).cyl(M.cyan,.0105,.0105,.006,front+.020,1.50,CZ+.15+i*.075,0,0,90*D,16);
  /* cables: from the foot over the floor into the bottom of the cabinet, and out of its top along a ladder to the duct */
  for(let i=0;i<4;i++){const a=(150+i*9)*D,x0=X+Math.cos(a)*1.10,z0=Z-Math.sin(a)*1.10,zc=CZ+.36-i*.24,r=.043;b.add(M.rubber,sweep([[x0+.08,.21,z0+.02],[x0-.05,.18,z0-.01],[x0-.20,.062,z0-.05],[mix(x0,CX,.62),.045,mix(z0,zc,.55)],[CX+.50,.046,zc],[CX+.36,.075,zc],[CX+.27,.16,zc]],()=>[r,r],{n:14,steps:70})).cyl(M.steel,r+.013,r+.013,.055,x0+.03,.205,z0+.01,0,90*D-a,90*D,22).cyl(M.steel,r+.012,r+.012,.03,CX+.285,.15,zc,0,0,62*D,22)}
  for(const s of [-1,1])b.beam(M.steelDark,[CX-.16,2.06,CZ+s*.21],[CX-.16,2.86,CZ+s*.21],.022,.05);for(let i=0;i<5;i++)b.box(M.steelDark,.018,.022,.40,CX-.16,2.14+i*.17,CZ);
  /* above the bend of the wall the ladder leans with it. Seen from above, this part goes away together with the ceiling */
  const top=[[CX-.13,2.86],[CX+.30,3.62],[CX+.92,4.72]];for(const s of [-1,1])for(let i=0;i<2;i++)up.beam(M.steelDark,[...top[i],CZ+s*.21],[...top[i+1],CZ+s*.21],.022,.05);for(let i=0;i<11;i++){const k=(i+.5)/11;up.box(M.steelDark,.018,.022,.40,mix(top[0][0],top[2][0],k),mix(top[0][1],top[2][1],k),CZ,0,0,0,-30*D)}
  for(let i=0;i<4;i++){const z=CZ-.135+i*.09,r=.034;b.add(M.rubber,sweep([[CX-.10,2.03,z],[CX-.11,2.20,z],[CX-.11,2.60,z],[CX-.09,2.87,z]],()=>[r,r],{n:12,steps:20}));up.add(M.rubber,sweep([[CX-.09,2.86,z],[CX+.06,3.12,z],[CX+.36,3.63,z],[CX+.98,4.73,z],[CX+1.18,4.96,z-.06]],()=>[r,r],{n:12,steps:40})).cyl(M.steel,r+.012,r+.012,.03,CX+1.14,4.93,z-.04,0,0,-40*D,18)}
  /* ---------- light: one work lamp over the gauges, one over the cabinet. They light only what belongs to this corner ---------- */
  b.box(M.iron,.52,.045,.085,GX,2.16,WALL-.10,0,.010).box(M.shop,.46,.008,.045,GX,2.134,WALL-.105).box(M.iron,.03,.06,.08,GX,2.17,WALL-.04);
  const lit=lamps([[GX,2.10,WALL-.20],[PX[0]+.05,1.75,WALL-.95],[front+.42,2.15,CZ]],[[.62,.72,.72],[.55,.66,.70],[.75,.90,.92]]);b.build(g,{lamps:lit});up.build(roof,{lamps:lit});
  let p=1;const at=[0,0,0];
  return {group:g,set(v){lit.k.value=v},
    /* the pressure follows the reactor: it drops when the lights are switched off, and the needles tremble a little */
    tick(t,dt,on,still){p+=((on?1:.24)-p)*Math.min(1,dt*.55);needles.forEach((n,i)=>{const v=[6.2,4.1,5.3][i]*p+(still?0:(Math.sin(t*(2.1+i*.7)+i)*.05+Math.sin(t*(5.3+i))*.02)*p);at[i]=v;n.rotation.z=(-135+clamp(v/10)*270)*D})},get bar(){return at}}}
