/* The desk chair: one bent sheet of leather with sewn-on pads, held between two aluminium rails, on a cast five-star base with twin-wheel casters. */
import {THREE,V,D,Batch,paint,rand,clamp,mix,lathe,wear} from './kit.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

/* a rounded bar pulled along a curve. size(t) gives half width and half height at that point */
export function sweep(pts,size,{n=14,steps=26,e=2.6,up=V(0,1,0)}={}){
  const c=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),false,'centripetal'),P=[],U=[],I=[],w=n+1,sg=Math.sign;
  for(let j=0;j<=steps;j++){const t=j/steps,o=c.getPointAt(t),T=c.getTangentAt(t),s=V().crossVectors(T,up).normalize(),u=V().crossVectors(s,T).normalize(),[a,b]=size(t);
    for(let i=0;i<=n;i++){const q=i/n*Math.PI*2,x=Math.cos(q),y=Math.sin(q);const p=o.clone().addScaledVector(s,sg(x)*Math.abs(x)**(2/e)*a).addScaledVector(u,sg(y)*Math.abs(y)**(2/e)*b);P.push(p.x,p.y,p.z);U.push(i/n,t)}}
  for(let j=0;j<steps;j++)for(let i=0;i<n;i++){const a=j*w+i;I.push(a,a+1,a+w,a+1,a+w+1,a+w)}
  for(const [j,f] of [[0,0],[steps,1]]){const k=P.length/3,o=c.getPointAt(j/steps);P.push(o.x,o.y,o.z);U.push(.5,.5);for(let i=0;i<n;i++)f?I.push(k,j*w+i,j*w+i+1):I.push(k,j*w+i+1,j*w+i)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  const N=g.attributes.normal;for(let j=0;j<=steps;j++){const a=j*w,b=a+n,m=V(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,m.x,m.y,m.z);N.setXYZ(b,m.x,m.y,m.z)}return g}

/* leather: a net of small pebbles with finer pores and a few long creases */
let sheet0;export const grain=()=>sheet0??=pebbles();
function pebbles(){const S=512,d=new Float32Array(S*S).fill(9),n=2600,q=[];for(let i=0;i<n;i++)q.push([rand()*S,rand()*S]);
  const G=16,cell=S/G,B=Array.from({length:G*G},()=>[]);q.forEach(p=>B[(p[1]/cell|0)*G+(p[0]/cell|0)].push(p));
  return paint(S,S,(x)=>{const m=x.createImageData(S,S);for(let y=0;y<S;y++)for(let X=0;X<S;X++){let a=1e9,b=1e9;const gx=X/cell|0,gy=y/cell|0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)for(const p of B[(gy+j+G)%G*G+(gx+i+G)%G]){let u=Math.abs(p[0]-X),v=Math.abs(p[1]-y);u=Math.min(u,S-u);v=Math.min(v,S-v);const l=u*u+v*v;if(l<a){b=a;a=l}else if(l<b)b=l}
      const e=clamp((Math.sqrt(b)-Math.sqrt(a))/3.2),h=e*e*(3-2*e),k=(y*S+X)*4,v=70+165*h+rand()*18;m.data[k]=m.data[k+1]=m.data[k+2]=v;m.data[k+3]=255}x.putImageData(m,0,0);
    x.strokeStyle='rgba(30,30,30,.35)';for(let i=0;i<26;i++){x.lineWidth=.8+rand();let a=rand()*S,b=rand()*S,t=rand()*7;x.beginPath();x.moveTo(a,b);for(let k=0;k<9;k++){t+=(rand()-.5)*.9;a+=Math.cos(t)*13;b+=Math.sin(t)*13;x.lineTo(a,b)}x.stroke()}},{repeat:[1,1],srgb:false})}

export function chair(b,X=0,Z=1.62){
  const tex=grain(),hide=new THREE.MeshPhysicalMaterial({color:0x1b1410,roughness:.52,bumpMap:tex,bumpScale:.9,roughnessMap:null,sheen:.35,sheenRoughness:.55,sheenColor:new THREE.Color(0x4a3a2e),envMapIntensity:.9}),
    alu=new THREE.MeshStandardMaterial({color:0xb9bdc0,metalness:1,roughness:.27,envMapIntensity:.8}),dark=new THREE.MeshStandardMaterial({color:0x101112,metalness:.3,roughness:.5}),tyre=new THREE.MeshStandardMaterial({color:0x0c0c0d,roughness:.7}),thread=new THREE.MeshStandardMaterial({color:0x6b5a4a,roughness:.9});
  wear(alu,.07,.12,.14,.06);wear(dark,.2,.15,.5,.2);
  /* side view of the sheet, from the front of the seat to the top of the back: [z, y] */
  const line=[[-.298,.446],[-.318,.470],[-.300,.503],[-.16,.512],[.02,.497],[.145,.494],[.222,.520],[.262,.600],[.272,.72],[.280,.86],[.300,1.0],[.332,1.12],[.352,1.185]],
    C=new THREE.CatmullRomCurve3(line.map(([z,y])=>V(0,y,z)),false,'centripetal'),L=C.getLength(),key=[[0,.232],[.06,.256],[.3,.260],[.46,.246],[.6,.240],[.8,.244],[.94,.232],[1,.205]],
    half=t=>{let i=0;while(i<key.length-2&&t>key[i+1][0])i++;const [a,p]=key[i],[c,q]=key[i+1],k=clamp((t-a)/(c-a));return mix(p,q,k*k*(3-2*k))},
    pads=[[.004,.198,.040],[.198,.385,.040],[.430,.548,.036],[.548,.664,.036],[.664,.778,.036],[.778,.890,.036],[.890,.996,.038]],at=t=>{const p=C.getPointAt(t),T=C.getTangentAt(t);return {p,n:V(0,T.z,-T.y)}};
  /* height of the leather above the sheet: full in the middle of a pad, pulled down at the seams, with small folds running out of them */
  const fold=(u,s)=>Math.sin(u*31+s*3.1)*.5+Math.sin(u*53+s*7.7+1.3)*.32+Math.sin(u*89+s*1.9)*.18,
    soft=(u,t)=>{const e=Math.pow(Math.max(0,1-Math.abs(u)**7),.5);for(let i=0;i<pads.length;i++){const [a,c,h]=pads[i];if(t<a||t>c)continue;const s=(t-a)/(c-a),v=Math.abs(2*s-1),d=Math.min(s,1-s)*(c-a)*L,edge=(1-Math.abs(u))*half(t);
        return .004+h*e*Math.pow(Math.max(0,1-v**3.4),.52)*(1-.10*Math.exp(-u*u*5))+fold(u,i+(s>.5?9:0))*.0026*Math.exp(-d/.020)*clamp(d/.004)*e+Math.sin(t*70+i*2+u*4)*.0009*e+fold(t*9,i)*.0016*Math.exp(-edge/.016)*e}return .004*e+.001},
    back=(u,t)=>{let k=0;for(const [a,c] of pads.slice(2))for(const s of [a,c])k=Math.max(k,Math.exp(-(((t-s)*L/.0055)**2)));return .010+.007*(1-Math.abs(u)**5)*(1-k)-.004*k};
  const sheet=(f,side,nu,nt)=>{const P=[],U=[],I=[],w=nu+1;for(let j=0;j<=nt;j++){const t=j/nt,{p,n}=at(t),W=half(t);for(let i=0;i<=nu;i++){const a=i/nu*2-1,u=Math.sin(a*Math.PI/2)*.35+a*.65,h=f(u,t)*side;P.push(X+u*W,p.y+n.y*h,Z+p.z+n.z*h);U.push(u*W*5.2,t*L*5.2)}}
    for(let j=0;j<nt;j++)for(let i=0;i<nu;i++){const a=j*w+i,q=[a,a+1,a+w,a+1,a+w+1,a+w];I.push(...(side>0?q.reverse():q))}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
  b.add(hide,sheet(soft,1,44,230)).add(hide,sheet(back,-1,22,150));
  /* sewn seams: short stitches on both sides of every joint, front and back */
  {const P=[],N=[],I=[],st=(f,side)=>{for(const s of [...new Set(pads.flatMap(p=>[p[0],p[1]]))])for(const o of [-1,1]){const t=clamp(s+o*(side>0?.0085:.0075),.002,.998);if(side>0&&!pads.some(([a,c])=>t>a&&t<c))continue;const {p,n}=at(t),T=C.getTangentAt(t),W=half(t)*.955;for(let u=-W;u<W;u+=.0105){const k=P.length/3,h=(f(u/half(t),t)+.0012)*side;for(const [q,r] of [[0,-1],[.0066,-1],[.0066,1],[0,1]])P.push(X+u+q,p.y+n.y*h+T.y*r*.0008,Z+p.z+n.z*h+T.z*r*.0008),N.push(0,n.y*side,n.z*side);I.push(...(side>0?[k,k+1,k+2,k,k+2,k+3]:[k,k+2,k+1,k,k+3,k+2]))}}};st(soft,1);st(back,-1);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);thread.side=THREE.DoubleSide;b.add(thread,g)}
  /* rails along both edges, flat bars that hold the sheet, and rolled leather at both ends */
  for(const s of [-1,1]){const pts=[];for(let i=0;i<=22;i++){const t=i/22,{p,n}=at(t);pts.push([X+s*(half(t)+.007),p.y+n.y*.004,Z+p.z+n.z*.004])}b.add(alu,sweep(pts,()=>[.0085,.0145],{n:12,steps:70,e:3,up:V(s,0,0)}));
    for(const t of [.13,.29,.49,.604,.72,.834,.945]){const {p,n}=at(t);b.cyl(dark,.0052,.0052,.003,X+s*(half(t)+.0218),p.y+n.y*.004,Z+p.z+n.z*.004,0,0,90*D,12)}}
  for(const t of [.004,.996]){const {p,n}=at(t),W=half(t);b.cyl(hide,.0125,.0125,W*2,X,p.y-n.y*.002,Z+p.z-n.z*.002,0,0,90*D,16)}
  for(const [t,bow] of [[.515,.030],[.835,.026]]){const {p,n}=at(t),W=half(t);b.add(alu,sweep([-1,-.6,0,.6,1].map(u=>[X+u*W,p.y-n.y*(.018+bow*(1-u*u)),Z+p.z-n.z*(.018+bow*(1-u*u))]),u=>[.0065,.017-.005*Math.abs(2*u-1)],{n:12,steps:22,e:3}))}
  /* arms: one loop of metal on each side with a leather pad */
  for(const s of [-1,1]){b.add(alu,sweep([[.268,.492,-.120],[.300,.505,-.152],[.314,.560,-.172],[.316,.640,-.168],[.316,.688,-.130],[.316,.700,-.050],[.314,.700,.090],[.304,.698,.190],[.262,.690,.268]].map(([x,y,z])=>[X+s*x,y,Z+z]),()=>[.0095,.0125],{n:12,steps:54,e:2.6,up:V(s,0,0)}));
    const pad=new RoundedBoxGeometry(.054,.026,.250,5,.0125),q=pad.attributes.position,u=pad.attributes.uv;for(let i=0;i<q.count;i++){const k=1-.16*(2*q.getZ(i)/.25)**2;q.setX(i,q.getX(i)*k);u.setXY(i,q.getX(i)*5.2,q.getZ(i)*5.2+q.getY(i)*5.2)}pad.computeVertexNormals();b.add(hide,pad,X+s*.316,.7235,Z-.005)}
  /* tilt mechanism, gas lift and lever */
  b.box(dark,.150,.040,.205,X,.448,Z+.02,0,.012).box(dark,.090,.026,.110,X,.424,Z+.02,0,.010);
  for(const s of [-1,1])for(const z of [-.085,.110])b.add(alu,sweep([[X+s*.060,.455,Z+z*.6],[X+s*.150,.462,Z+z*.9],[X+s*.256,z<0?.492:.482,Z+z]],t=>[.017-.006*t,.009-.002*t],{n:12,steps:14}));
  b.bar(alu,[X+.07,.440,Z+.05],[X+.215,.436,Z+.06],.0042).cyl(dark,.0085,.0075,.05,X+.236,.4355,Z+.0613,0,0,90*D,14);
  b.cyl(alu,.0140,.0140,.150,X,.355,Z,0,0,0,24).add(dark,lathe([[0,.300],[.0245,.300],[.0265,.294],[.0265,.150],[.030,.146],[.030,.128]],28),X,0,Z);
  /* base: five cast arms, a hub, and casters with two wheels each */
  b.add(alu,lathe([[0,.150],[.036,.150],[.043,.144],[.050,.118],[.048,.092],[.040,.084],[0,.084]],32),X,0,Z);
  for(let i=0;i<5;i++){const a=(i*72+17)*D,c=Math.sin(a),d=Math.cos(a),p=(r,y)=>[X+c*r,y,Z+d*r];b.add(alu,sweep([p(.030,.120),p(.110,.121),p(.200,.110),p(.285,.092),p(.318,.086)],t=>[mix(.0285,.0165,t),mix(.0185,.0105,t)],{n:14,steps:18,e:3}));
    const x=X+c*.306,z=Z+d*.306,y=a+(i*47%60-30)*D;b.cyl(dark,.0065,.0065,.032,x,.070,z,0,0,0,10);const tr=new THREE.Vector3(Math.cos(y),0,-Math.sin(y));
    for(const s of [-1,1])b.cyl(tyre,.0270,.0270,.0150,x+tr.x*s*.0135,.0275,z+tr.z*s*.0135,0,y,90*D,26).cyl(dark,.0205,.0190,.0030,x+tr.x*s*.0222,.0275,z+tr.z*s*.0222,0,y,-s*90*D,22).cyl(alu,.0045,.0045,.0030,x+tr.x*s*.0240,.0275,z+tr.z*s*.0240,0,y,90*D,10);
    b.add(dark,new THREE.CylinderGeometry(.0300,.0300,.0105,24,1,false,-90*D,200*D).rotateZ(90*D).rotateX(-100*D),x,.0275,z,0,y)}}
