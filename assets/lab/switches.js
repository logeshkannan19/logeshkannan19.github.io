/* The switch panel under the screen: eight heavy toggle switches, one for every group of lamps in the hall. Each lever moves its own lamps, a small light above it shows the state. */
import {THREE,V,D,M,Batch,lathe,paint} from './kit.js';
import {TV} from './wall.js';
import {soft} from './cabinet.js';
/* key of the lamps, legend on the panel, name for people */
export const LAMPS=[['ceil','CEILING','Ceiling lamps'],['key','DESK','Desk lamp'],['cars','CARS','Car lamps'],['shop','WORKSHOP','Workshop lamps'],['bench','BENCH','Bench lamp'],['bays','SUITS','Suit lamps'],['wall','WALLS','Wall lamps'],['tun','TUNNEL','Tunnel lamps']];
/* on the wall under the screen, in the middle, where the cables come down */
const S=1.3,W=.60,LEN=.38,DEEP=.056,DX=.142,DZ=.172;
export const PANEL={x:TV.x,y:1.86,z:7,w:W*S,h:LEN*S,s:S};
const spot=i=>[(i%4-1.5)*DX,((i>>2)-.5)*DZ+.004];

/* light: the lamps of the strip above it, see cabinet.js */
export function switches(scene,light){
  const g=new THREE.Group(),b=new Batch(),{w,h}=PANEL;g.position.set(PANEL.x,PANEL.y,PANEL.z);g.rotation.y=180*D;scene.add(g);
  /* the case: a back plate on the concrete and a deep box, with a gland above and below for the pipe */
  b.box(M.steelDark,w+.034,h+.034,.010,0,0,.006,0,.003).box(M.iron,w,h,DEEP,0,0,DEEP/2+.004,0,.009);
  for(const y of [-1,1])b.cyl(M.steelDark,.0235,.0235,.016,0,y*(h/2+.026),.030,0,0,0,6).cyl(M.steel,.0185,.0185,.026,0,y*(h/2+.042),.030,0,0,0,28);
  b.build(g,{cast:false,lamps:light});
  /* it is dark behind it, where the wall gets no light */
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(w+.40,h+.44),new THREE.MeshBasicMaterial({map:soft(),transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));sh.position.set(0,-.035,.004);sh.renderOrder=2;g.add(sh);
  /* the face: up is out of the wall, and the near side of the legends is down */
  const face=new THREE.Group(),f=new Batch(),len=LEN;face.position.z=DEEP+.004;face.rotation.x=90*D;face.scale.setScalar(S);g.add(face);
  f.box(M.black,W-.026,.005,len-.024,0,.002,0,0,.002);
  for(const x of [-1,1])for(const z of [-1,1])f.cyl(M.steel,.0065,.0065,.004,x*(W/2-.026),.0055,z*(len/2-.026),0,0,0,18).box(M.black,.0095,.0012,.0018,x*(W/2-.026),.0078,z*(len/2-.026),(x*z*31+12)*D);
  const nut=new THREE.CylinderGeometry(.0205,.0205,.0075,6);nut.translate(0,.00375,0);
  for(let i=0;i<8;i++){const [x,z]=spot(i);f.cyl(M.steelDark,.025,.025,.0022,x,.0052,z,0,0,0,32).add(M.steel,nut,x,.0060,z,0,(17+i*23)*D).cyl(M.chrome,.0135,.0145,.010,x,.0180,z,0,0,0,28).cyl(M.steelDark,.0098,.0098,.0045,x+.036,.0060,z-.020,0,0,0,24)}
  f.build(face,{cast:false,lamps:light});
  /* legends are lit from behind, so they can be read in the dark */
  const map=paint(1200,680,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#dfe9ea';x.textAlign='center';x.textBaseline='middle';const k=w/W,q=h/len;x.font='600 41px "Saira Condensed","Arial Narrow",sans-serif';try{x.letterSpacing='2px'}catch{}
    LAMPS.forEach(([,t],i)=>{const [a,c]=spot(i);x.fillText(t,w/2+a*k,h/2+(c+.041)*q)});x.strokeStyle='rgba(223,233,234,.35)';x.lineWidth=2;x.strokeRect(w*.040,h*.075,w*.92,h*.85);x.beginPath();x.moveTo(w*.06,h/2+.012*q);x.lineTo(w*.94,h/2+.012*q);x.stroke()},{text:true});
  const words=new THREE.Mesh(new THREE.PlaneGeometry(W,len).rotateX(-90*D),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,color:new THREE.Color(.72,.76,.77)}));words.position.y=.0052;face.add(words);
  /* levers and lights: one mesh each, so eight switches cost two draws */
  const lever=lathe([[.0065,0],[.0058,.010],[.0057,.020],[.0074,.036],[.0100,.046],[.0110,.052],[.0102,.058],[.0068,.0622],[0,.0635]],28),arm=new THREE.InstancedMesh(lever,light?light.on(M.chrome):M.chrome,8),dome=new THREE.InstancedMesh(new THREE.SphereGeometry(.0074,18,9,0,7,0,90*D),new THREE.MeshBasicMaterial({color:0xffffff}),8);arm.receiveShadow=true;arm.frustumCulled=dome.frustumCulled=false;face.add(arm,dome);
  const at=new THREE.Matrix4(),turn=new THREE.Quaternion(),one=V(1,1,1),X=V(1,0,0),p=V(0,0,0),on=new THREE.Color(.42,2.0,2.35),off=new THREE.Color(.020,.040,.045),c=new THREE.Color(),now=new Float32Array(8).fill(-9);
  for(let i=0;i<8;i++){const [x,z]=spot(i);at.makeTranslation(x+.036,.0080,z-.020);dome.setMatrixAt(i,at);dome.setColorAt(i,off)}
  const put=(i,k)=>{const [x,z]=spot(i);now[i]=k;arm.setMatrixAt(i,at.compose(p.set(x,.021,z),turn.setFromAxisAngle(X,(-k*2+1)*23*D),one));dome.setColorAt(i,c.copy(off).lerp(on,k));arm.instanceMatrix.needsUpdate=dome.instanceColor.needsUpdate=true};
  for(let i=0;i<8;i++)put(i,1);g.updateMatrixWorld(true);
  return {group:g,/* where a switch stands in the hall, for the click */at:i=>face.localToWorld(V(spot(i)[0],.035,spot(i)[1]-.006)),
    /* state: is each switch on. Returns true while a lever moves */
    tick(dt,state){let moved=false;for(let i=0;i<8;i++){const w=state(LAMPS[i][0])?1:0;if(now[i]===w)continue;const d=w-now[i],s=dt/.075;put(i,Math.abs(d)<=s?w:now[i]+Math.sign(d)*s);moved=true}return moved}}}
