/* The switch panel on the desk: eight heavy toggle switches, one for every group of lamps in the hall. Each lever moves its own lamps, a small light above it shows the state. */
import {THREE,V,D,M,Batch,lathe,paint} from './kit.js';
import {DESK} from './desk.js';
/* key of the lamps, legend on the panel, name for people */
export const LAMPS=[['ceil','CEILING','Ceiling lamps'],['key','DESK','Desk lamp'],['cars','CARS','Car lamps'],['shop','WORKSHOP','Workshop lamps'],['bench','BENCH','Bench lamp'],['bays','SUITS','Suit lamps'],['wall','WALLS','Wall lamps'],['tun','TUNNEL','Tunnel lamps']];
export const PANEL={x:-1.90,z:1.13,ry:3,w:.60,d:.37};
const W=PANEL.w,DP=PANEL.d,LOW=.026,HIGH=.135,TILT=Math.atan2(HIGH-LOW,DP),DX=.142,DZ=.172;
const spot=i=>[(i%4-1.5)*DX,((i>>2)-.5)*DZ+.004];

export function switches(scene){
  const g=new THREE.Group(),b=new Batch();g.position.set(PANEL.x,DESK,PANEL.z);g.rotation.y=PANEL.ry*D;scene.add(g);
  /* the case: a wedge on four rubber feet */
  const s=new THREE.Shape();s.moveTo(-DP/2,.006);s.lineTo(DP/2,.006);s.lineTo(DP/2,LOW);s.lineTo(-DP/2,HIGH);s.closePath();
  const body=new THREE.ExtrudeGeometry(s,{depth:W-.012,bevelEnabled:true,bevelThickness:.006,bevelSize:.004,bevelSegments:3,curveSegments:1});body.translate(0,0,-(W-.012)/2);body.rotateY(-90*D);b.add(M.iron,body,0,0,0);
  for(const x of [-1,1])for(const z of [-1,1])b.cyl(M.rubber,.014,.014,.008,x*(W/2-.04),.004,z*(DP/2-.03),0,0,0,16);
  /* the cable leaves at the back and goes over the edge of the desk */
  b.tube(M.rubber,[[-.12,.045,-DP/2],[-.14,.020,-DP/2-.05],[-.26,.007,-DP/2-.09],[-.46,.007,-DP/2-.03],[-.555,.004,-DP/2+.02],[-.585,-.05,-DP/2+.03],[-.590,-.30,-DP/2+.03]],.0055,8,48).cyl(M.steelDark,.011,.011,.022,-.12,.045,-DP/2-.008,90*D,0,0,16);b.build(g);
  /* the face, everything on it stands square to the slope */
  const face=new THREE.Group(),f=new Batch();face.position.set(0,(LOW+HIGH)/2+.004,0);face.rotation.x=TILT;g.add(face);
  const len=DP/Math.cos(TILT);f.box(M.black,W-.026,.005,len-.024,0,.002,0,0,.002);
  for(const x of [-1,1])for(const z of [-1,1])f.cyl(M.steel,.0065,.0065,.004,x*(W/2-.026),.0055,z*(len/2-.026),0,0,0,18).box(M.black,.0095,.0012,.0018,x*(W/2-.026),.0078,z*(len/2-.026),(x*z*31+12)*D);
  const nut=new THREE.CylinderGeometry(.0205,.0205,.0075,6);nut.translate(0,.00375,0);
  for(let i=0;i<8;i++){const [x,z]=spot(i);f.cyl(M.steelDark,.025,.025,.0022,x,.0052,z,0,0,0,32).add(M.steel,nut,x,.0060,z,0,(17+i*23)*D).cyl(M.chrome,.0135,.0145,.010,x,.0180,z,0,0,0,28).cyl(M.steelDark,.0098,.0098,.0045,x+.036,.0060,z-.020,0,0,0,24)}
  f.build(face);
  /* legends are lit from behind, so they can be read in the dark */
  const map=paint(1200,680,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#dfe9ea';x.textAlign='center';x.textBaseline='middle';const k=w/W,q=h/len;x.font='600 41px "Saira Condensed","Arial Narrow",sans-serif';try{x.letterSpacing='2px'}catch{}
    LAMPS.forEach(([,t],i)=>{const [a,c]=spot(i);x.fillText(t,w/2+a*k,h/2+(c+.041)*q)});x.strokeStyle='rgba(223,233,234,.35)';x.lineWidth=2;x.strokeRect(w*.040,h*.075,w*.92,h*.85);x.beginPath();x.moveTo(w*.06,h/2+.012*q);x.lineTo(w*.94,h/2+.012*q);x.stroke()},{text:true});
  const words=new THREE.Mesh(new THREE.PlaneGeometry(W,len).rotateX(-90*D),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,color:new THREE.Color(.72,.76,.77)}));words.position.y=.0052;face.add(words);
  /* levers and lights: one mesh each, so eight switches cost two draws */
  const lever=lathe([[.0065,0],[.0058,.010],[.0057,.020],[.0074,.036],[.0100,.046],[.0110,.052],[.0102,.058],[.0068,.0622],[0,.0635]],28),arm=new THREE.InstancedMesh(lever,M.chrome,8),dome=new THREE.InstancedMesh(new THREE.SphereGeometry(.0074,18,9,0,7,0,90*D),new THREE.MeshBasicMaterial({color:0xffffff}),8);arm.castShadow=true;arm.receiveShadow=true;arm.frustumCulled=dome.frustumCulled=false;face.add(arm,dome);
  const at=new THREE.Matrix4(),turn=new THREE.Quaternion(),one=V(1,1,1),X=V(1,0,0),p=V(0,0,0),on=new THREE.Color(.42,2.0,2.35),off=new THREE.Color(.020,.040,.045),c=new THREE.Color(),now=new Float32Array(8).fill(-9);
  for(let i=0;i<8;i++){const [x,z]=spot(i);at.makeTranslation(x+.036,.0080,z-.020);dome.setMatrixAt(i,at);dome.setColorAt(i,off)}
  const put=(i,k)=>{const [x,z]=spot(i);now[i]=k;arm.setMatrixAt(i,at.compose(p.set(x,.021,z),turn.setFromAxisAngle(X,(-k*2+1)*23*D),one));dome.setColorAt(i,c.copy(off).lerp(on,k));arm.instanceMatrix.needsUpdate=dome.instanceColor.needsUpdate=true};
  for(let i=0;i<8;i++)put(i,1);g.updateMatrixWorld(true);
  return {group:g,/* where a switch stands in the hall, for the click */at:i=>face.localToWorld(V(spot(i)[0],.035,spot(i)[1]-.006)),tilt:TILT,
    /* state: is each switch on. Returns true while a lever moves */
    tick(dt,state){let moved=false;for(let i=0;i<8;i++){const w=state(LAMPS[i][0])?1:0;if(now[i]===w)continue;const d=w-now[i],s=dt/.075;put(i,Math.abs(d)<=s?w:now[i]+Math.sign(d)*s);moved=true}return moved}}}
