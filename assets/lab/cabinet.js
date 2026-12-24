/* The long cabinet under the screen: a dark metal body with a real wood top, and one object for every project on it.
   The object of the project on the screen gets its own small lamp and moves once. Everything is matched by project id. */
import {THREE,V,D,M,Batch,clamp,mix,rand,paint,lathe,loft,wear,worldUV,lamps} from './kit.js';
import {sweep} from './chair.js';
import {slab} from './relics.js';
import {TV} from './wall.js';
const F='"Saira Condensed","Arial Narrow",sans-serif',W=3.5,H=.95,DP=.45,WALLZ=7,GAP=.56,STAND=.020,smooth=k=>{k=clamp(k);return k*k*(3-2*k)},std=o=>new THREE.MeshStandardMaterial(o);
/* seen from the front, from left to right */
const ORDER=['veloxa','sovereign','personax','retainiq','dropagent','narrateai'],TURN={veloxa:7,sovereign:0,personax:-3,retainiq:-13,dropagent:-19,narrateai:15};

/* everything a batch holds goes into another one, turned and moved */
const mx=(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),V(s,s,s));
const into=(a,b,m)=>{for(const [k,l] of b.sets)for(const g of l){g.applyMatrix4(m);(a.sets.get(k)||a.sets.set(k,[]).get(k)).push(g)}b.sets.clear()};
/* a soft-edged box of darkness, for the place where one thing stands on another */
export const soft=()=>paint(128,128,(x,w,h)=>{const d=x.createImageData(w,h),e=v=>{const t=clamp((1-Math.abs(v))/.46);return t*t*(3-2*t)};for(let j=0;j<h;j++)for(let i=0;i<w;i++)d.data[(j*w+i)*4+3]=255*e((i+.5)/w*2-1)*e((j+.5)/h*2-1);x.putImageData(d,0,0)});
/* three oak boards glued side by side, oiled dark */
const oak=()=>paint(2048,512,(x,w,h)=>{const B=3,bh=h/B;for(let b=0;b<B;b++){const l=30+rand()*7,y0=b*bh;x.save();x.beginPath();x.rect(0,y0,w,bh);x.clip();x.fillStyle=`hsl(${25+rand()*4},${40+rand()*8}%,${l}%)`;x.fillRect(0,y0,w,bh);
    const knots=Array.from({length:b===1?2:1},()=>[rand()*w,y0+bh*(.25+rand()*.5),7+rand()*9]),bend=(X,Y)=>{let o=Math.sin(X*.0021+b*2)*9+Math.sin(X*.0067+b)*2.6;for(const [a,c,r] of knots){const dx=(X-a)/(r*5),dy=(Y-c)/(r*2.2);o+=Math.sign(dy||1)*r*1.5*Math.exp(-dx*dx-dy*dy)}return o};
    for(let i=0;i<150;i++){const Y=y0-14+rand()*(bh+28),dark=rand()>.36;x.strokeStyle=dark?`rgba(38,20,9,${.07+rand()*.26})`:`rgba(214,160,104,${.04+rand()*.12})`;x.lineWidth=.5+rand()*rand()*3.4;x.beginPath();for(let X=-8;X<=w+8;X+=24)X<0?x.moveTo(X,Y+bend(X,Y)):x.lineTo(X,Y+bend(X,Y));x.stroke()}
    for(const [a,c,r] of knots){const g=x.createRadialGradient(a,c,0,a,c,r);g.addColorStop(0,'rgba(30,15,7,.62)');g.addColorStop(.55,'rgba(44,23,11,.32)');g.addColorStop(1,'rgba(40,21,10,0)');x.fillStyle=g;x.beginPath();x.ellipse(a,c,r*1.5,r*.8,0,0,7);x.fill()}
    for(let i=0;i<2600;i++){const L=5+rand()*22,Y=y0+rand()*bh,X=rand()*w;x.fillStyle=`rgba(22,11,5,${.10+rand()*.28})`;x.fillRect(X,Y,L,.7+rand()*.5)}x.restore();x.fillStyle='rgba(12,6,3,.8)';x.fillRect(0,y0-.8,w,1.6)}},{repeat:[1/1.75,1/.46]});
/* suit cloth: a fine weave with a thin stripe */
const wool=()=>paint(64,64,(x,w,h)=>{x.fillStyle='#39434f';x.fillRect(0,0,w,h);for(let j=0;j<h;j+=2)for(let i=0;i<w;i+=2){x.fillStyle=(i+j)%4?'rgba(0,0,0,.16)':'rgba(255,255,255,.05)';x.fillRect(i,j,2,2)}x.fillStyle='rgba(206,214,222,.58)';for(let j=0;j<h;j+=2)x.fillRect(30,j,3,1.3)},{repeat:[70,70]});

/* a small face, made of one net: brow, eyes that are cut out, nose, lips and chin */
function face(nu=54,nv=72){const P=[],U=[],I=[],g2=(a,s)=>Math.exp(-(a*a)/(s*s)),HT=.118;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const v=j/nv,u=i/nu*2-1,q=v<.57?(.57-v)/.57:(v-.57)/.43,w=.0415*Math.pow(Math.max(0,1-Math.pow(q,v<.57?2.1:2.9)),v<.57?.62:.5)+.0012,x=u*w,y=(v-.5)*HT,ax=Math.abs(x);
    let z=.036*Math.sqrt(Math.max(0,1-u*u*.97))*(.42+.58*Math.sqrt(Math.max(0,1-q*q*.94)));const nose=v>.385?smooth((v-.385)/.020)*clamp(1-(v-.41)/.34)*smooth((.80-v)/.16):0;
    z+=.0145*nose*g2(x,.0050+.0035*clamp(1-(v-.40)/.16))+.0030*g2(ax-.009,.0042)*g2(y+.0098,.0042)-.0072*g2(ax-.0170,.0100)*g2(y-.0135,.0066)+.0032*g2(y-.0235,.0046)*g2(ax-.016,.015)+.0030*g2(ax-.0245,.0105)*g2(y+.002,.011);
    z+=.0052*g2(x,.0130)*(g2(y+.0258,.0029)+.95*g2(y+.0322,.0034))-.0030*g2(x,.0150)*g2(y+.0288,.0011)+.0042*g2(x,.010)*g2(y+.0465,.0068);P.push(x,y,z);U.push(i/nu,v)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1,cx=(P[a*3]+P[d*3])/2,cy=(P[a*3+1]+P[d*3+1])/2,e=((Math.abs(cx)-.0172)/.0080)**2+((cy-.0132-(Math.abs(cx)-.0172)*.12)/.0030)**2;if(e<1)continue;I.push(a,b,d,a,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}

export function cabinet(scene,projects){
  const g=new THREE.Group();g.position.set(TV.x,0,WALLZ-.008-DP/2);g.rotation.y=180*D;scene.add(g);g.updateMatrixWorld(true);
  const items=ORDER.map(id=>projects.find(p=>p.id===id)).filter(Boolean),N=items.length,X=i=>(i-(N-1)/2)*GAP,back=-DP/2-.008;
  /* light: a strip under the screen and one small lamp for every object. They are worked out inside the materials, so nothing else in the hall gets heavier */
  const STRIP=[-1.15,0,1.15],LY=2.56,HEAD=[.082,.415,.070],at=[...STRIP.map(x=>[x,LY,back+.085]),...items.map((p,i)=>[X(i)+HEAD[0]*.9,H+STAND+HEAD[1]-.012,HEAD[2]-.004])].map(p=>g.localToWorld(V(...p)).toArray()),
    LT=lamps(at,at.map(()=>[0,0,0])),twin=m=>LT.on(m),WARM=[1,.70,.40];
  const wood=wear(std({map:oak(),roughness:.52}),.16,.16,.16,.10),card=wear(std({color:0xa98357,roughness:.88}),.10,.05,.20,.22),cloth=std({map:wool(),roughness:.92}),lining=std({color:0x0d0f12,roughness:.7}),tape=std({color:0xc9b58c,roughness:.45}),bone=wear(std({color:0xa39b8b,roughness:.46,side:THREE.DoubleSide}),.12,.08,.10,.06),grey=wear(std({color:0x72787b,metalness:.9,roughness:.36,side:THREE.DoubleSide}),.12,.12,.10,.08),ink=wear(std({color:0x191b1e,metalness:.3,roughness:.30,side:THREE.DoubleSide}),.12,.10,.12,.10),felt=std({color:0x17181a,roughness:.95}),/* old paint on sheet metal, and a galvanised pipe */body=wear(std({color:0x45423e,metalness:.72,roughness:.50}),.30,.40,.55,.34),zinc=wear(std({color:0x8b8d8c,metalness:.85,roughness:.48}),.20,.20,.25,.14);
  const all=new Batch(),dark=[],shade=(w,d,x,y,z,o=1,rx=-90*D,ry=0)=>{/* o: how dark */const q=new THREE.PlaneGeometry(w,d);q.applyMatrix4(mx(x,y,z,rx,ry));q.setAttribute('color',new THREE.Float32BufferAttribute(Array.from({length:4},()=>[0,0,0,o]).flat(),4));dark.push(q)};

  /* ---------- the cabinet: 3.5 m wide, five by three drawers ---------- */
  all.box(M.black,W-.14,.07,DP-.10,0,.035,-.03,0,.004).box(body,W-.03,H-.04-.065,DP-.03,0,.065+(H-.105)/2,-.008,0,.010);
  const cw=(W-.07)/5,rows=[[.165,.235],[.415,.235],[.7,.305]].map(([c,h])=>[c-.020+.065,h]);for(let i=0;i<5;i++)for(const [y,h] of rows){const x=(i-2)*cw,z=DP/2-.020;all.box(body,cw-.014,h,.018,x,y,z,0,.005);const hy=y+h/2-.052;all.bar(M.steel,[x-.115,hy,z+.036],[x+.115,hy,z+.036],.0048);for(const s of [-1,1])all.bar(M.steel,[x+s*.098,hy,z+.006],[x+s*.098,hy,z+.036],.0040)}
  {const t=new Batch().box(wood,W,.040,DP,0,H-.020,0,0,.007);worldUV(t.sets.get(wood)[0],1);into(all,t,mx())}
  shade(W+.30,DP+.34,0,.004,.02,.85);shade(W+.5,H+.5,0,H/2-.02,back+.006,.75,0);
  /* ---------- light strip in two halves, and the pipe for the cables between them ---------- */
  const glim=new THREE.MeshBasicMaterial();for(const s of [-1,1]){const x=s*.90,w=1.62;all.box(M.iron,w,.014,.046,x,2.622,back+.060,0,.002).box(M.iron,w,.030,.004,x,2.614,back+.083).box(glim,w-.04,.005,.018,x,2.6125,back+.060)}
  {const z=back+.030,r=.0135;all.box(M.steelDark,.125,.085,.055,0,2.590,z,0,.006).cyl(zinc,r*1.55,r*1.55,.030,0,2.535,z,0,0,0,20).cyl(zinc,r,r,2.535-H,0,(2.535+H)/2,z,0,0,0,20).cyl(zinc,r*1.55,r*1.55,.030,0,H+.030,z,0,0,0,20).cyl(M.steelDark,.034,.036,.008,0,H+.004,z,0,0,0,28);for(const y of [1.32,2.30]){all.box(M.steelDark,.072,.020,.004,0,y,back+.006,0,.001).add(M.steelDark,new THREE.TorusGeometry(r+.0025,.0030,8,20),0,y,z,90*D);for(const s of [-1,1])all.cyl(M.chrome,.0042,.0042,.004,s*.028,y,back+.010,90*D,0,0,6)}shade(.10,.10,0,H+.0012,z,.8)}
  /* what the strip does to the concrete below it: the wall's own surface, lit more the nearer it is */
  const w0=5.3,h0=2.05,wash=new THREE.PlaneGeometry(w0,h0),uv=wash.attributes.uv,ps=wash.attributes.position;wash.setAttribute('uv1',uv.clone());for(let i=0;i<ps.count;i++)uv.setXY(i,(TV.x-ps.getX(i))*.33,(LY-h0/2+.05+ps.getY(i))*.33);
  const fall=paint(256,128,(x,w,h)=>{const d=x.createImageData(w,h);let top=0;const v=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){let e=0;const X=(i/(w-1)-.5)*w0,Y=j/(h-1)*h0+.035;for(const s of [-1,1])for(let k=0;k<22;k++){const l=s*(.09+k/21*1.62),r=(X-l)**2+Y*Y+.012;e+=Y/(r*Math.sqrt(r))}v[j*w+i]=e;top=Math.max(top,e)}for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4,edge=Math.min(1,j/3)*Math.min(1,(h-1-j)/14)*Math.min(1,Math.min(i,w-1-i)/10);d.data[k]=d.data[k+1]=d.data[k+2]=255*clamp(Math.pow(v[j*w+i]/top,.62)*edge);d.data[k+3]=255}x.putImageData(d,0,0)},{srgb:false});fall.channel=1;
  const washM=new THREE.MeshBasicMaterial({map:M.wall.map,alphaMap:fall,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),washO=new THREE.Mesh(wash,washM);washO.position.set(0,LY-h0/2+.05,back+.003);washO.renderOrder=1;g.add(washO);

  /* ---------- the objects. Each one stands on y = 0 and looks along +z ---------- */
  const move={},parts={};
  const make={
    /* a jacket, folded, in the box it was delivered in */
    veloxa(b,o){const w=.282,d=.212,h=.066,t=.0035,q=new Batch(),A=21*D,m=mx(0,Math.sin(A)*d/2+.002,0,A);
      q.box(card,w,t,d,0,t/2,0).box(card,w,h,t,0,h/2,d/2-t/2).box(card,w,h,t,0,h/2,-d/2+t/2);for(const s of [-1,1])q.box(card,t,h,d,s*(w/2-t/2),h/2,0);
      q.add(M.paper,slab([[-.134,-.099,.02],[.134,-.099,.02],[.134,.099,.02],[-.134,.099,.02]],.030,.004),0,t,0);
      const bed=.030,top=bed+.036;q.add(cloth,slab([[-.126,-.090,.026],[.126,-.090,.026],[.130,.060,.030],[.082,.094,.030],[-.082,.094,.030],[-.130,.060,.030]],.036,.012),0,bed,0).add(lining,slab([[0,-.036,.002],[.036,.094,.006],[-.036,.094,.006]],.0020,.0005),0,top-.0006,0);
      for(const s of [-1,1]){const f=p=>s>0?p:p.map(([x,y,r])=>[-x,y,r]).reverse();q.add(cloth,slab(f([[.001,-.046,.003],[.058,.026,.004],[.047,.037,.002],[.030,.086,.004],[.022,.050,.010]]),.0052,.0018),0,top-.001,0).add(cloth,slab(f([[.048,.039,.002],[.066,.050,.004],[.058,.092,.010],[.030,.096,.006],[.031,.086,.003]]),.0064,.0022),0,top-.001,0)}
      q.add(cloth,sweep([[-.044,top+.004,-.090],[-.024,top+.012,-.099],[0,top+.014,-.101],[.024,top+.012,-.099],[.044,top+.004,-.090]],()=>[.009,.006],{n:12,steps:18}));
      q.box(lining,.0016,.0012,.046,.0015,top+.0004,.066).box(cloth,.036,.0030,.0085,.080,top+.0012,-.012,-9*D,.001);for(const z of [.053,.073])q.cyl(M.black,.0052,.0052,.0026,.0070,top+.0014,z,0,0,0,18);
      into(b,q,m);for(const s of [-1,1])b.box(M.iron,.014,.072,.012,s*.095,.036,-.080,0,.002);
      const tilt=new THREE.Group(),lid=new THREE.Group(),l=new Batch();tilt.applyMatrix4(m);lid.position.set(0,h,-d/2+t);tilt.add(lid);l.box(card,w,t,d,0,0,d/2).box(card,w,.030,t,0,-.015,d-t/2).box(tape,.048,.0008,d*.94,0,t/2+.0004,d/2);parts.veloxa=[l,lid];o.add(tilt);
      shade(.33,.27,0,.0012,.004,.95);move.veloxa=k=>lid.rotation.x=-mix(74,93,k)*D;return b},
    /* a king, turned from one piece of steel */
    sovereign(b,o){const q=new Batch(),T=new THREE.Group();q.add(M.steel,lathe([[0,0],[.0475,0],[.0500,.0025],[.0500,.0135],[.0470,.0185],[.0405,.0215],[.0395,.0270],[.0430,.0305],[.0425,.0365],[.0340,.0450],[.0255,.0590],[.0200,.0820],[.0172,.1120],[.0168,.1330],[.0190,.1430],[.0185,.1455],[.0295,.1490],[.0310,.1520],[.0295,.1550],[.0235,.1575],[.0240,.1605],[.0270,.1630],[.0260,.1665],[.0190,.1700],[.0188,.1760],[.0235,.1950],[.0280,.2095],[.0270,.2135],[.0190,.2170],[.0105,.2225],[.0060,.2240],[0,.2245]],56)).add(M.chrome,new THREE.TorusGeometry(.0296,.0018,8,56),0,.1520,0,90*D).add(M.chrome,new THREE.TorusGeometry(.0432,.0016,8,56),0,.0335,0,90*D);
      q.box(M.steel,.0085,.036,.0075,0,.2400,0,0,.0012).box(M.steel,.0270,.0085,.0075,0,.2420,0,0,.0012).cyl(felt,.046,.046,.002,0,.001,0);T.scale.setScalar(1.06);o.add(T);parts.sovereign=[q,T];shade(.145,.145,0,.0012,.004,1);move.sovereign=k=>T.rotation.y=mix(-82,6,k)*D;return b},
    /* three faces, three people */
    personax(b,o){const f=face(),L=[[-.112,.158,-.004,bone,50],[0,.196,-.030,grey,-44],[.112,.150,.006,ink,-56]],M3=[];L.forEach(([x,y,z,m,a])=>{b.cyl(M.iron,.029,.031,.007,x,.0035,z-.012,0,0,0,36).bar(M.steel,[x,.006,z-.012],[x,y+.012,z-.012],.0026).add(M.steel,new THREE.SphereGeometry(.0048,14,10),x,y+.012,z-.012);const q=new Batch(),t=new THREE.Group();q.add(m,f,0,0,-.004).bar(M.steel,[0,.012,0],[0,.012,.020],.0022);t.position.set(x,y,z-.012);t.rotation.x=-3*D;t.rotation.order='YXZ';o.add(t);M3.push([q,t,a,0]);shade(.095,.095,x,.0012,z-.010,.95)});
      parts.personax=M3;/* they turn to where the visitor stands at that moment */move.personax=(k,eye)=>{for(const m of M3){if(eye)m[3]=clamp(Math.atan2(eye.x-m[1].position.x,eye.z-m[1].position.z)/D,-38,38);m[1].rotation.y=mix(m[2],m[3],k)*D}};return b},
    /* a magnet with a chain of steel balls between its poles, and one ball that is still on its way */
    retainiq(b,o){const R=.040,h=.0125,y0=.104,tip=.018,yc=.166,s=new THREE.Shape();s.moveTo(-R-h,y0+tip);s.lineTo(-R-h,yc);s.absarc(0,yc,R+h,Math.PI,0,true);s.lineTo(R+h,y0+tip);s.lineTo(R-h,y0+tip);s.lineTo(R-h,yc);s.absarc(0,yc,R-h,0,Math.PI,false);s.lineTo(-R+h,y0+tip);const q=new THREE.ExtrudeGeometry(s,{depth:.0205,bevelEnabled:true,bevelThickness:.0022,bevelSize:.0018,bevelOffset:-.0018,bevelSegments:3,curveSegments:28});q.translate(0,0,-.01025);b.add(M.red,q);
      for(const u of [-1,1])b.box(M.steel,h*2-.001,tip,.0235,u*R,y0+tip/2,0,0,.0018);b.tube(M.steelDark,[[0,.004,-.052],[0,.12,-.052],[0,.205,-.050],[0,.236,-.030],[0,.236,0]],.0048,12,40).cyl(M.steelDark,.026,.028,.008,0,.004,-.052,0,0,0,32).box(M.steelDark,.022,.026,.030,0,.222,0,0,.003).cyl(M.chrome,.0045,.0045,.006,0,.224,.017,90*D,0,0,6);
      const r=.0088,ball=new THREE.SphereGeometry(r,24,16),put=(x,y,z=0)=>b.add(M.chrome,ball,x,y,z);let low=0;for(let i=-3;i<=3;i++){const x=i*.0166,y=y0-r-.0125*(1-(i/3)**2);if(i===0)low=y;put(x,y)}for(const u of [-1,1]){put(u*.0445,y0-r*2.72,.004);put(u*.0385,y0-r*2.60,-.0125);put(u*.0480,y0-r*1.02,.0165)}
      const p=new Batch().add(M.chrome,ball),t=new THREE.Group();o.add(t);parts.retainiq=[p,t];const A=V(.012,r,.052),Z=V(0,low-r*1.98,.001);move.retainiq=k=>{/* slow to leave, fast at the end, like everything a magnet pulls */const e=clamp((k-.18)/.52),f=e*e*e;t.position.set(mix(A.x,Z.x,f),mix(A.y,Z.y,f)-(k>.70?Math.sin((k-.70)/.30*Math.PI*2)*.0016*(1-k)/.30:0),mix(A.z,Z.z,Math.pow(e,1.6)))};
      shade(.11,.10,0,.0012,-.050,.95);shade(.15,.08,0,.0011,.002,.5);shade(.034,.034,A.x,.0013,A.z,.9);return b},
    /* a courier the size of a hand */
    dropagent(b,o){const q=new Batch(),S=1.22,s=new THREE.Shape();s.absarc(-.030,0,.0215,90*D,270*D,false);s.lineTo(.030,-.0215);s.absarc(.030,0,.0215,-90*D,90*D,false);s.lineTo(-.030,.0215);const tr=new THREE.ExtrudeGeometry(s,{depth:.020,bevelEnabled:true,bevelThickness:.0016,bevelSize:.0016,bevelOffset:-.0016,bevelSegments:2,curveSegments:14});tr.translate(0,0,-.010);
      for(const u of [-1,1]){q.add(M.rubber,tr,u*.040,.0216,0,0,90*D);for(const z of [-.030,0,.030])q.cyl(M.steel,.0125,.0125,.0235,u*.040,.0216,z,0,0,90*D,24).cyl(M.iron,.0045,.0045,.0250,u*.040,.0216,z,0,0,90*D,12);for(let i=0;i<9;i++)for(const y of [.0004,.0428])q.box(M.rubber,.021,.0022,.0038,u*.040,y+.0004,-.032+i*.008)}
      q.box(M.steelDark,.050,.018,.060,0,.030,0,0,.004).box(M.steel,.072,.064,.052,0,.078,-.002,0,.012).box(M.steelDark,.046,.030,.004,0,.082,.0245,0,.0016).cyl(M.iron,.012,.014,.014,0,.115,-.002,0,0,0,24).box(M.steel,.062,.042,.046,0,.142,0,0,.013).box(M.gloss,.050,.024,.006,0,.143,.0215,0,.0028);for(const u of [-1,1])q.cyl(tape,.0042,.0042,.002,u*.0115,.143,.0250,90*D,0,0,20).cyl(M.steelDark,.0105,.0105,.010,u*.0400,.092,0,0,0,90*D,24).cyl(M.iron,.0070,.0070,.006,u*.0330,.143,0,0,0,90*D,20);q.bar(M.steel,[.020,.160,-.010],[.020,.186,-.014],.0011).add(M.red,new THREE.SphereGeometry(.0032,14,10),.020,.187,-.014);
      into(b,q,mx(0,0,0,0,0,0,S));const w=new THREE.Group(),arm=new THREE.Group(),box=new THREE.Group(),a=new Batch(),c=new Batch(),L=.074;w.scale.setScalar(S);o.add(w);w.add(arm,box);arm.position.set(0,.092,0);for(const u of [-1,1])a.bar(M.steel,[u*.049,0,0],[u*.049,0,L],.0042).add(M.steelDark,new THREE.SphereGeometry(.0072,16,12),u*.049,0,L*.52).cyl(M.steelDark,.0088,.0088,.010,u*.049,0,0,0,0,90*D,20).box(M.iron,.006,.020,.022,u*.0465,0,L+.002,0,.002);
      c.box(card,.086,.052,.058,0,0,0,0,.0012).box(tape,.0868,.0010,.014,0,.0262,0).box(tape,.0150,.0526,.0586,0,0,0).box(M.paper,.026,.017,.0008,.026,.004,.0294);parts.dropagent=[[a,arm],[c,box]];move.dropagent=k=>{const e=mix(-33,9,k)*D;arm.rotation.x=-e;box.position.set(0,.092+Math.sin(e)*L+.004,Math.cos(e)*L+.012)};shade(.16,.17,0,.0012,.006,1);return b},
    /* a studio microphone from the days of radio plays */
    narrateai(b,o){const q=new Batch(),cy=.168,hh=.062,wd=y=>{const k=clamp(Math.abs(y)/hh);return Math.pow(1-Math.pow(k,3.2),.42)},A=.036,B=.0275,E=2.7;
      q.add(M.iron,lathe([[0,0],[.052,0],[.0545,.003],[.0545,.010],[.050,.015],[.022,.019],[.012,.026],[0,.026]],56)).cyl(M.chrome,.0062,.0062,.060,0,.052,0,0,0,0,24).cyl(M.steelDark,.0105,.0105,.016,0,.036,0,0,0,0,24);
      const in1=[];for(let i=0;i<=12;i++){const y=-hh+.003+i/12*(2*hh-.006),k=wd(y)*.90;in1.push([cy+y,A*k,B*k,E])}q.add(M.black,loft(in1,{n:40,steps:2}));
      /* the grille: ribs all around, closer to a bumper than to a net */for(let i=0;i<9;i++){const y=-.012+i*.0083,k=wd(y),t=.0021;if(k<.2)continue;q.add(M.chrome,loft([[cy+y-t,A*k*.93,B*k*.93,E],[cy+y-t*.6,A*k,B*k,E],[cy+y+t*.6,A*k,B*k,E],[cy+y+t,A*k*.93,B*k*.93,E]],{n:40,steps:1}))}
      {const l=[];for(let i=0;i<=8;i++){const y=-hh+i/8*(hh-.020),k=wd(y)*1.01;l.push([cy+y,A*Math.max(k,.30),B*Math.max(k,.30),E])}q.add(M.steel,loft(l,{n:40,steps:3}))}
      q.add(M.chrome,sweep([[0,cy-.024,B+.0004],[0,cy+.012,B+.0016],[0,cy+.044,B*.90],[0,cy+.0615,B*.42],[0,cy+.0635,0],[0,cy+.0615,-B*.42],[0,cy+.044,-B*.90],[0,cy+.012,-B-.0016],[0,cy-.024,-B-.0004]],()=>[.0042,.0016],{n:12,steps:44,up:V(1,0,0)})).box(M.steelDark,.030,.010,.002,0,cy-.036,B*.985,0,.0008);
      q.tube(M.steelDark,[[-.0435,cy-.004,0],[-.0435,cy-.040,0],[-.034,cy-.074,0],[0,.082,0],[.034,cy-.074,0],[.0435,cy-.040,0],[.0435,cy-.004,0]],.0040,12,48);for(const u of [-1,1])q.cyl(M.chrome,.0085,.0085,.009,u*.0435,cy-.004,0,0,0,90*D,24);
      q.cyl(M.iron,.0062,.0066,.005,0,.0172,.036,18*D,0,0,24);into(b,q,mx(0,0,0,0,0,0,1.10));const m=new THREE.MeshBasicMaterial(),r=new THREE.Mesh(new THREE.SphereGeometry(.0046,18,10,0,Math.PI*2,0,90*D),m);r.position.set(0,.0216,.0405);r.rotation.x=18*D;r.scale.setScalar(1.1);o.add(r);
      const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:soft2(),color:0xff3018,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));halo.scale.setScalar(.070);halo.position.set(0,.026,.046);o.add(halo);shade(.155,.155,0,.0012,.004,1);move.narrateai=k=>{m.color.setRGB(mix(.045,2.3,k),mix(.004,.17,k),mix(.003,.08,k));halo.material.opacity=.42*k};return b}};
  const soft2=()=>paint(64,64,(x)=>{const q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.25,'rgba(255,255,255,.4)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,64,64)});

  const bulbs=[],places=[],name=new THREE.PlaneGeometry(1,1),plates=[];
  items.forEach((p,i)=>{const x=X(i),o=new THREE.Group(),b=new Batch(),a=(TURN[p.id]||0)*D,y=H+STAND,n=dark.length;o.position.set(x,y,-.006);o.rotation.y=a;g.add(o);make[p.id](b,o);
    for(const q of dark.slice(n))q.applyMatrix4(mx(x,y,-.006,0,a));into(all,b,mx(x,y,-.006,0,a));
    const done=[];for(const l of [parts[p.id]].flat(0))if(Array.isArray(l))done.push(l);const list=parts[p.id]?(Array.isArray(parts[p.id][0])?parts[p.id]:[parts[p.id]]):[];for(const [q,t] of list)q.build(t,{cast:false,lamps:LT});
    /* the stand is the same for all of them, set down by hand */
    const t=[1.2,-.8,.5,-1.4,.9,-.6][i%6]*D,s=new Batch();s.box(M.iron,.380,.014,.300,0,.007,0,0,.004).box(felt,.366,.0065,.236,0,.0168,-.026,0,.002).box(M.iron,.250,.030,.012,0,.026,.128,0,.003,-32*D);
    s.tube(M.iron,[[.170,.012,-.128],[.170,.20,-.128],[.169,.355,-.112],[.152,.418,-.050],[.112,.432,.022],[HEAD[0]+.008,HEAD[1]+.012+STAND,HEAD[2]-.012]],.0034,10,56).cyl(M.iron,.011,.012,.008,.170,.022,-.128,0,0,0,24);
    const aim=V(-HEAD[0],.11-HEAD[1],-HEAD[2]).normalize(),qn=new THREE.Quaternion().setFromUnitVectors(V(0,-1,0),aim),hd=lathe([[0,.030],[.0065,.030],[.0095,.026],[.0110,.006],[.0205,-.018],[.0215,-.020],[.0195,-.018],[.0100,.004]],32);hd.applyQuaternion(qn);s.add(M.iron,hd,HEAD[0],HEAD[1]+STAND,HEAD[2]);
    const m=new THREE.MeshBasicMaterial(),disc=new THREE.Mesh(new THREE.SphereGeometry(.0115,20,10,0,Math.PI*2,90*D,90*D).scale(1,.6,1),m);disc.quaternion.copy(qn);disc.position.set(HEAD[0],HEAD[1],HEAD[2]).addScaledVector(aim,.008).applyMatrix4(mx(x,y,0,0,t));g.add(disc);bulbs.push(m);
    into(all,s,mx(x,H,0,0,t));shade(.47,.40,x,H+.0010,.004,.95);
    const k=name.clone(),u=k.attributes.uv;for(let j=0;j<4;j++)u.setY(j,1-(i+1-u.getY(j))/N);k.scale(.236,.0535,1);k.applyMatrix4(mx(0,.0325,.1385,-32*D));k.applyMatrix4(mx(x,H,0,0,t));plates.push(k);places.push(g.localToWorld(V(x,y+.17,0)))});
  all.build(g,{cast:false,lamps:LT});
  const join=l=>{const o=new Batch();const q=new THREE.BufferGeometry(),P=[],U=[],C=[],I=[];l.forEach(e=>{const b=P.length/3;P.push(...e.attributes.position.array);U.push(...e.attributes.uv.array);if(e.attributes.color)C.push(...e.attributes.color.array);I.push(...[...e.index.array].map(v=>v+b))});q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));if(C.length)q.setAttribute('color',new THREE.Float32BufferAttribute(C,4));q.setIndex(I);q.computeVertexNormals();return q};
  const sh=new THREE.Mesh(join(dark),new THREE.MeshBasicMaterial({map:soft(),vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));sh.renderOrder=2;g.add(sh);
  const nm=std({metalness:.6,roughness:.45,emissive:0xffffff,envMapIntensity:.5});nm.map=nm.emissiveMap=paint(944,214*N,(x,w,h)=>{const k=h/N;items.forEach((p,i)=>{x.save();x.translate(0,i*k);x.fillStyle='#17191b';x.fillRect(0,0,w,k);x.strokeStyle='#4d5357';x.lineWidth=7;x.strokeRect(9,9,w-18,k-18);for(const s of [38,w-38]){x.fillStyle='#6b7276';x.beginPath();x.arc(s,k/2,9,0,7);x.fill()}x.fillStyle='#e6ebec';x.textAlign='center';x.textBaseline='middle';x.font=`600 132px ${F}`;x.fillText(p.name,w/2,k/2+9);x.restore()})},{text:true});
  g.add(new THREE.Mesh(join(plates),twin(nm)));const nameM=twin(nm);

  /* ---------- running it ---------- */
  const lv=items.map(()=>0),pose=items.map(()=>0),dir=items.map(()=>0),C=LT.c,eye=V();let cur=null,level=0;items.forEach(p=>move[p.id](0));
  return {group:g,items,at:places,lamps:LT,size:[.55,.66,.36],/* for the tests: how far lamps and movements are */get state(){return {cur,level,lamps:[...lv],poses:[...pose]}},
    /* id: the project on the screen, or nothing. w: how far the lamps of the walls are up. calm: less motion, only the lamps change */
    tick(dt,id,w,calm,cam){level=w;
      if(id!==cur){cur=id;items.forEach((p,i)=>{const on=p.id===id;if(calm){if(pose[i]){pose[i]=0;move[p.id](0)}dir[i]=0;return}if(on&&pose[i]<1){dir[i]=1;if(p.id==='personax')move.personax(smooth(pose[i]),g.worldToLocal(eye.copy(cam.position)).sub(V(X(i),0,0)))}else if(!on&&pose[i]>0)dir[i]=-1})}
      items.forEach((p,i)=>{const on=p.id===cur,l=lv[i];lv[i]=clamp(l+(on?dt/.9:-dt/1.1));const b=smooth(lv[i])*w;C[3+i].set(...WARM).multiplyScalar(.44*b);bulbs[i].color.setRGB(.035+2.1*b,.030+1.45*b,.024+.78*b);
        if(dir[i]){/* about a second there, a little slower back while its lamp goes out */pose[i]=clamp(pose[i]+dir[i]*dt/(dir[i]>0?1:1.3));move[p.id](p.id==='retainiq'&&dir[i]>0?pose[i]:smooth(pose[i]));if(pose[i]===0||pose[i]===1)dir[i]=0}});
      for(let i=0;i<3;i++)C[i].set(...WARM).multiplyScalar(.50*w);glim.color.setRGB(.02+1.75*w,.015+1.18*w,.012+.62*w);washM.color.setRGB(.62*w,.40*w,.215*w);nameM.emissiveIntensity=.07+.30*w}}}
