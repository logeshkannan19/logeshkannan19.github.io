/* The visitor's own arm for the flight, modelled close up: a glove with hinged fingers, a palm light, a cuff and the plates of the forearm. An original design.
   It is worked out here, not loaded. Every plate is a sheet laid over a smooth body, with a rounded edge and a thin gold border that shows from under the red.
   While it is built: x to the little finger, y out of the back of the hand, z to the finger tips. At the end it is turned to where the arm of a suit hangs. */
import {THREE,V,D,clamp,mix} from './kit.js';
const RED=0,GOLD=1,CLOTH=2,STEEL=3,LAMP=4,EDGE=6,RUBBER=7,sm=k=>{k=clamp(k);return k*k*(3-2*k)},sp=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x),e),
  /* a value that follows a row of points softly */line=l=>x=>{let i=0;while(i<l.length-2&&x>l[i+1][0])i++;const [a,p]=l[i],[b,q]=l[i+1];return mix(p,q,sm((x-a)/(b-a)))};
const at=(x,y,z,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),V(1,1,1));

class Metal{
  constructor(){this.p=[];this.a=[];this.i=[]}
  /* a net of points. row and column give the place, the shade and the edge of each. closed: the last column joins the first */
  net(nu,nv,f,mat,closed=false){const o=this.p.length/3,w=closed?nv:nv+1;for(let i=0;i<=nu;i++)for(let j=0;j<w;j++){const [q,shade,edge]=f(i,j);this.p.push(q.x,q.y,q.z);this.a.push(mat+8*Math.round(clamp(shade)*31),Math.round(clamp(edge)*63),0,0)}
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=o+i*w+j,b=a+w,c=o+i*w+(j+1)%w,d=c+w;this.i.push(a,b,c,b,d,c)}return this}
  /* the plain body under the plates */
  body(S,u0,u1,mat,nu,nv,shade=.55,ribs=0){return this.net(nu,nv,(i,j)=>{const u=mix(u0,u1,i/nu),v=j/nv*Math.PI*2,q=S(u,v);if(ribs)q.addScaledVector(out(S,u,v),Math.sin((u-u0)*ribs)*.0012);return [q,shade,.5]},mat,true)}
  /* a sheet over the body. where: from a square to the body. t: how thick, b: how round its edge, grow: wider than asked for, on every side, lift: how high it lies on another sheet */
  sheet(S,where,mat,{t=.002,b=.0008,grow=0,nu=4,nv=10,ring=false,lift=0}={}){
    const len=(a,c)=>{let d=0,p=null;for(let k=0;k<=8;k++){const q=S(...where(mix(a[0],c[0],k/8),mix(a[1],c[1],k/8)));if(p)d+=q.distanceTo(p);p=q}return d},LU=len([0,.5],[1,.5]),LV=len([.5,0],[.5,1]),down=.0009+lift;
    const side=[[0,t+down],[0,b],[.134*b,.5*b],[.5*b,.134*b],[b,0]],rows=(L,n)=>{const T=L+2*grow,m=[];for(const [d,l] of side)m.push([d,l]);for(let k=1;k<n;k++)m.push([mix(b,T-b,k/n),0]);for(const [d,l] of [...side].reverse())m.push([T-d,l]);return m.map(([d,l])=>[(d-grow)/L,l])},
      U=rows(LU,nu),W=ring?Array.from({length:nv},(_,k)=>[k/nv,0]):rows(LV,nv);
    return this.net(U.length-1,ring?nv:W.length-1,(i,j)=>{const [s,a]=U[i],[r,c]=W[j%W.length],l=Math.min(t+down,Math.hypot(a,c)),[u,v]=where(s,r),q=S(u,v).addScaledVector(out(S,u,v),lift+t-l);return [q,l>t?.30:l>b*.9?.62:1,l>t?.36:l>0&&l<=b?.565:.5]},mat,ring)}
  /* red over a gold border */
  plate(S,where,{t=.0022,g=.0011,b=.0009,mat=RED,rim=EDGE,...o}={}){return this.sheet(S,where,rim,{t:t*.52,b:t*.30,grow:g,...o}).sheet(S,where,mat,{t,b,...o})}
  /* something turned on a lathe, around the x axis of m. Every step of the outline keeps its own hard edge */
  turn(m,outline,mat,n=26,shade=.95){for(let k=0;k<outline.length-1;k++){const l=[outline[k],outline[k+1]];this.net(1,n,(i,j)=>{const [x,r]=l[i],v=j/n*Math.PI*2;return [V(x,r*Math.cos(v),-r*Math.sin(v)).applyMatrix4(m),shade,.5]},mat,true)}return this}
  done(){const g=new THREE.BufferGeometry(),n=this.p.length/3,q=new Float32Array(n*3);/* to where the arm of a suit hangs: the palm towards the body, the fingers down */for(let i=0;i<n;i++){q[i*3]=.326+this.p[i*3+1];q[i*3+1]=.905-this.p[i*3+2];q[i*3+2]=.065-this.p[i*3]}
    g.setAttribute('position',new THREE.BufferAttribute(q,3));g.setAttribute('aux',new THREE.BufferAttribute(new Uint8Array(this.a),4));g.setIndex(n<65536?new THREE.BufferAttribute(new Uint16Array(this.i),1):new THREE.BufferAttribute(new Uint32Array(this.i),1));g.computeVertexNormals();return g}}
/* which way is out of the body */
const e1=1e-3,out=(S,u,v)=>{const a=S(u+e1,v).sub(S(u-e1,v)),b=S(u,v+e1).sub(S(u,v-e1)),n=a.cross(b);return n.lengthSq()<1e-20?V(0,0,1):n.normalize()};

/* one finger: parts that turn against each other in hinges. l: length, a: half its width, curl: degrees */
function finger(M,m,parts,k){m=m.clone();parts.forEach(({l,a,curl},n)=>{const tip=n===parts.length-1,b=a*.94,a1=tip?a*.90:(parts[n+1].a+a)/2;m.multiply(at(0,0,0,curl*D));const R=m.clone(),S=(u,v)=>{const w=tip?Math.max(0,(u-.52)/.48):0,c=Math.sqrt(Math.max(0,1-w*w)),q=mix(a,a1,clamp(u))*c;return V(q*sp(Math.sin(v),.80),q*b/a*sp(Math.cos(v),.80)-(tip?w*w*b*.22:0),u*l).applyMatrix4(R)};
    M.body(S,-.04,tip?.999:1.04,CLOTH,tip?k(12):3,k(22),.5);
    const j=clamp(b*1.05/l,.10,.42),z0=j+.03,z1=tip?.93:1-parts[n+1].a*.95/l-.03,half=tip?1.55:1.72,over=(s,r)=>[mix(z0,z1,s),mix(-half,half,r)];
    if(n===parts.length-2)M.plate(S,over,{t:.0019,mat:GOLD,rim:RED,g:.0009,nu:k(4),nv:k(12)});else M.plate(S,over,{t:.0021,g:.0011,nu:k(tip?9:4),nv:k(12)});
    /* a grip on the inside */M.sheet(S,(s,r)=>[mix(tip?.30:z0+.04,tip?.86:z1-.04,s),Math.PI+mix(-.78,.78,r)],RUBBER,{t:.0009,b:.0004,nu:k(3),nv:k(5)});
    /* the hinge: a gold drum with two grooves, and a steel pin through it */
    const r=b*1.03+(n?.0004:.0026),w=a+(n?.0002:0),g=w*.42,d=.0006,q=m.clone();M.turn(q,[[-w,r*.52],[-w,r-.0011],[-w+.0011,r],[-g-d,r],[-g-d,r-.0008],[-g+d,r-.0008],[-g+d,r],[g-d,r],[g-d,r-.0008],[g+d,r-.0008],[g+d,r],[w-.0011,r],[w,r-.0011],[w,r*.52]],GOLD,k(26));
    for(const s of [-1,1]){const o=[[s*(w-.0004),r*.34],[s*(w+.0004),r*.31],[s*(w+.0006),r*.25],[s*(w+.0006),0]];M.turn(q,s>0?o:o.reverse(),STEEL,k(16))}
    m.multiply(at(0,0,l))})}

/* fine: 1 for a computer, less for a phone */
export function gauntlet(fine=1){
  const k=n=>Math.max(2,Math.round(n*fine)),H=new Metal(),A=new Metal();
  /* ---------- the hand ---------- */
  const L=.092,hw=line([[-.3,.0325],[0,.0330],[.30,.0365],[.65,.0425],[1,.0425]]),hh=line([[-.3,.0255],[0,.0250],[.35,.0225],[.75,.0180],[1,.0140]]),cx=u=>-.012*sm(u),P=(u,v)=>V(cx(u)+hw(u)*sp(Math.sin(v),.74),hh(u)*sp(Math.cos(v),.80),u*L);
  H.body(P,-.30,.12,RUBBER,k(26),k(40),.55,150).body(P,.12,1,CLOTH,k(10),k(40),.5);H.net(3,k(40),(i,j)=>{const q=P(1,j/k(40)*Math.PI*2),c=[1,.93,.6,0][i];return [V(mix(cx(1),q.x,c),q.y*c,L+[0,.002,.0035,.004][i]),.4,.5]},CLOTH,true);
  /* a gold ring at the wrist */H.sheet(P,(s,r)=>[mix(.085,.150,s),r*Math.PI*2],EDGE,{t:.0026,b:.0011,nu:2,nv:k(44),ring:true});
  /* the back: a wide plate, and on it a raised shield that gets narrower towards the wrist */
  H.plate(P,(s,r)=>{const x=r*2-1;return [mix(.205,.965-.050*x*x,s),x*mix(.92,1.10,s)]},{t:.0026,g:.0013,b:.0011,nu:k(8),nv:k(16)});
  H.plate(P,(s,r)=>{const x=r*2-1;return [mix(.265+.03*Math.abs(x),.800-.080*Math.abs(x),s),x*mix(.24,.60,sm(s))]},{t:.0028,g:.0014,b:.0012,nu:k(8),nv:k(12),lift:.0024});
  /* the outer edge of the hand and the ball of the thumb */H.plate(P,(s,r)=>[mix(.21,.82,s),mix(1.32,2.05,r)],{t:.0022,nu:k(6),nv:k(6)}).plate(P,(s,r)=>[mix(.60,.86,s),-mix(2.02,1.32,r)],{t:.0020,nu:k(4),nv:k(6)});
  /* pads and the light in the palm */H.sheet(P,(s,r)=>[mix(.80,.96,s),Math.PI+mix(-.95,.95,r)],RUBBER,{t:.0014,b:.0006,nu:2,nv:k(12)});
  const palm=V(cx(.5),-hh(.5)+.0006,L*.50),pm=at(palm.x,palm.y,palm.z,0,0,-90*D);H.turn(pm,[[.0000,.0205],[.0022,.0205],[.0034,.0192],[.0034,.0160],[.0014,.0146]],EDGE,k(40)).turn(pm,[[.0014,.0146],[.0026,.0140],[.0026,.0118],[.0016,.0112]],STEEL,k(40)).turn(pm,[[.0016,.0112],[.0021,.0060],[.0022,0]],LAMP,k(32));
  /* four fingers, from the index finger to the little one, and the thumb */
  [[-1.5,.0900,-3,[.0370,.0255,.0235],.0095,[5,10,8]],[-.5,.0935,0,[.0405,.0280,.0245],.0098,[6,12,9]],[.5,.0905,3,[.0375,.0265,.0240],.0094,[8,14,10]],[1.5,.0820,7,[.0300,.0210,.0215],.0084,[11,17,12]]].forEach(([x,z,turn,l,a,c])=>finger(H,at(cx(1)+x*.0213,-.0010,z,0,turn*D),l.map((q,i)=>({l:q,a:a*[1,.95,.90][i],curl:c[i]})),k));
  finger(H,at(-.0325,-.0050,.0215,4*D,-47*D,34*D),[{l:.0430,a:.0128,curl:2},{l:.0335,a:.0110,curl:7},{l:.0290,a:.0102,curl:9}],k);

  /* ---------- the forearm, from the elbow to the wrist ---------- */
  const N=.455,fw=line([[0,.0375],[.07,.0385],[.32,.0485],[.62,.0575],[1,.0600]]),fh=line([[0,.0315],[.07,.0325],[.32,.0425],[.62,.0520],[1,.0550]]),F=(u,v)=>{const q=1-u;return V(.003+.110*q+fw(q)*sp(Math.sin(v),.88),-.061*q+fh(q)*sp(Math.cos(v),.88),-q*N)};
  A.body(F,0,1.0,CLOTH,k(20),k(40),.45);
  /* the cuff: a wide gold band with a lip, a dark gap and a second, thin ring */
  A.sheet(F,(s,r)=>[mix(.938,1.012,s),r*Math.PI*2],EDGE,{t:.0060,b:.0020,nu:k(4),nv:k(64),ring:true}).sheet(F,(s,r)=>[mix(.992,1.016,s),r*Math.PI*2],GOLD,{t:.0078,b:.0019,nu:2,nv:k(64),ring:true}).sheet(F,(s,r)=>[mix(.916,.927,s),r*Math.PI*2],GOLD,{t:.0046,b:.0014,nu:2,nv:k(64),ring:true});
  A.net(3,k(56),(i,j)=>{const v=j/k(56)*Math.PI*2,q=F(1.010,v),c=[1.12,.99,.94,.90][i];return [V(.003+(q.x-.003)*c,q.y*c,[.0050,.0040,.0010,-.012][i]),[.8,.6,.35,.15][i],.5]},EDGE,true);
  /* six small bolts around it */for(let i=0;i<6;i++){const v=(i+.5)/6*Math.PI*2,q=F(.965,v),n=out(F,.965,v),b=new THREE.Matrix4().compose(q.addScaledVector(n,.0057),new THREE.Quaternion().setFromUnitVectors(V(1,0,0),n),V(1,1,1));A.turn(b,[[0,.0036],[.0009,.0036],[.0014,.0030],[.0014,.0016],[.0008,.0016],[.0008,0]],STEEL,k(18))}
  /* on top: two shells, the one at the wrist lies over the one behind it. Each carries a raised panel */
  const top=(a,b,h0,h1,o)=>A.plate(F,(s,r)=>{const x=r*2-1;return [mix(a,b,s),x*mix(h0,h1,s)]},o);
  top(.02,.585,1.26,1.26,{t:.0030,g:.0014,b:.0012,nu:k(12),nv:k(22)});top(.560,.902,1.24,1.16,{t:.0036,g:.0018,b:.0014,nu:k(9),nv:k(22),lift:.0028});
  A.plate(F,(s,r)=>{const x=r*2-1;return [mix(.610+.018*Math.abs(x),.862-.030*Math.abs(x),s),x*mix(.60,.36,s)]},{t:.0032,g:.0017,b:.0015,nu:k(9),nv:k(14),lift:.0062}).plate(F,(s,r)=>{const x=r*2-1;return [mix(.06,.530-.028*Math.abs(x),s),x*mix(.70,.58,s)]},{t:.0030,g:.0017,b:.0014,nu:k(12),nv:k(14),lift:.0028});
  /* a gold line down the middle of the front panel */A.sheet(F,(s,r)=>[mix(.655,.835,s),mix(-.052,.052,r)],GOLD,{t:.0012,b:.0006,nu:k(7),nv:2,lift:.0093});
  /* the sides with three vents, and below */
  for(const e of [-1,1]){const y=(a,b)=>r=>e>0?mix(a,b,r):-mix(b,a,r);A.plate(F,(s,r)=>[mix(.545,.902,s),y(1.38,2.34)(r)],{t:.0034,g:.0014,b:.0012,nu:k(9),nv:k(10)}).plate(F,(s,r)=>[mix(.02,.520,s),y(1.42,2.34)(r)],{t:.0030,g:.0014,b:.0012,nu:k(12),nv:k(10)});
    for(let i=0;i<3;i++)A.sheet(F,(s,r)=>{const v=y(1.62,2.08)(r);return [.660+i*.045+mix(0,.018,s)+.030*(Math.abs(v)-1.85),v]},EDGE,{t:.0041,b:.0006,grow:.0012,nu:2,nv:k(6)}).sheet(F,(s,r)=>{const v=y(1.62,2.08)(r);return [.660+i*.045+mix(0,.018,s)+.030*(Math.abs(v)-1.85),v]},CLOTH,{t:.0044,b:.0003,nu:2,nv:k(6)})}
  A.plate(F,(s,r)=>[mix(.02,.902,s),Math.PI+mix(-.68,.68,r)],{t:.0028,g:.0014,b:.0012,nu:k(16),nv:k(14)});
  return {arm:A.done(),hand:H.done(),/* the light in the palm, seen from the wrist */palm:V(palm.y,-palm.z,-palm.x)}}
