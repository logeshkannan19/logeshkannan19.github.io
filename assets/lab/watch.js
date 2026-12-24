/* Sound and sight of the hall: four black loudspeakers high on the walls, and one camera over the tunnel that turns slowly towards the visitor.
   The camera only shows this room. It has nothing to do with the camera of the visitor's device. */
import {THREE,V,D,M,Batch,lathe,clamp} from './kit.js';
import {HALL} from './room.js';
const Z=HALL.z1;
/* place in the hall, turn and tilt: two beside the tunnel, two beside the screen and over the printer */
export const SPEAKERS=[[-2.45,4.22,Z+.42,12,13],[2.45,4.22,Z+.42,-12,13],[-5.86,4.02,HALL.z0-.42,164,12],[4.28,4.14,HALL.z0-.42,196,12]],BOX=[.42,.68,.36],EYE=V(0,3.62,Z+.62);
export function watch(scene){
  const g=new THREE.Group(),[w,h,d]=BOX;scene.add(g);
  const shell=new THREE.MeshStandardMaterial({color:0x17191b,roughness:.46,metalness:.08}),/* pale paper cones, so they are seen from the far end of the hall */cone=new THREE.MeshStandardMaterial({color:0xb4b1a8,roughness:.86}),edge=new THREE.MeshStandardMaterial({color:0x101112,roughness:.7}),b=new Batch(),led=new THREE.MeshBasicMaterial({color:0xffffff}),dots=[];
  /* one loudspeaker: a rounded case, a front plate, a large cone with its rubber edge and a small horn above it */
  const big=lathe([[.119,-.002],[.112,-.008],[.080,-.028],[.050,-.043],[.046,-.0445],[.043,-.040],[.034,-.030],[.020,-.0245],[0,-.023]],72),roll=lathe([[.143,-.002],[.139,.0035],[.131,.0060],[.123,.0040],[.118,-.0025]],72),rim=lathe([[.168,0],[.166,.006],[.160,.010],[.146,.010],[.141,.006],[.141,-.004]],72),horn=lathe([[.073,0],[.071,.003],[.066,.004],[.052,.0005],[.030,-.010],[.018,-.022],[.014,-.024],[.010,-.019],[.000,-.020]],56);
  for(const q of [big,roll,rim,horn])q.rotateX(90*D);
  /* the front has real openings, so the cones lie deep inside */
  const FACE=(()=>{const s=new THREE.Shape(),a=w/2-.004,c=h/2-.004,r=.020;s.moveTo(-a+r,-c).lineTo(a-r,-c).absarc(a-r,-c+r,r,-90*D,0).lineTo(a,c-r).absarc(a-r,c-r,r,0,90*D).lineTo(-a+r,c).absarc(-a+r,c-r,r,90*D,180*D).lineTo(-a,-c+r).absarc(-a+r,-c+r,r,180*D,270*D);for(const [y,q] of [[-.115,.1425],[.185,.0725]]){const o=new THREE.Path();o.absarc(0,y,q,0,7,true);s.holes.push(o)}return new THREE.ExtrudeGeometry(s,{depth:.050,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:2,curveSegments:40})})();
  for(const [x,y,z,ry,rx] of SPEAKERS){const o=new THREE.Group(),q=new Batch(),f=d/2;o.position.set(x,y,z);o.rotation.set(rx*D,ry*D,0,'YXZ');
    q.box(shell,w,h,d-.046,0,0,-.023,0,.016).add(shell,FACE,0,0,f-.046).add(cone,big,0,-.115,f+.010).add(edge,roll,0,-.115,f+.010).add(M.steel,rim,0,-.115,f+.008).add(M.black,horn,0,.185,f+.0085).box(M.black,w*.52,.030,.004,0,.292,f+.006,0,.002);
    for(let i=0;i<8;i++){const a=(i*45+22.5)*D;q.cyl(M.steelDark,.0048,.0048,.004,Math.cos(a)*.1535,-.115+Math.sin(a)*.1535,f+.0195,90*D,0,0,12)}
    /* the fork that holds it, and the arm to the wall */
    for(const s of [-1,1])q.box(M.iron,.008,.050,.250,s*(w/2+.010),0,-.055,0,.003).cyl(M.steelDark,.021,.021,.016,s*(w/2+.018),0,.040,0,0,90*D,24);q.box(M.iron,w+.028,.050,.008,0,0,-f-.012,0,.003);q.build(o,{cast:false});g.add(o);o.updateMatrixWorld(true);
    const back=o.localToWorld(V(0,0,-f-.014)),wall=z<0?Z+.012:HALL.z0-.012;b.bar(M.iron,[back.x,back.y,back.z],[x,y+.02,wall],.019,20).cyl(M.steelDark,.062,.062,.014,x,y+.02,wall,90*D,0,0,36);
    const p=o.localToWorld(V(w/2-.040,-h/2+.034,f+.011));dots.push(p.x,p.y,p.z)}
  const lamp=new THREE.InstancedMesh(new THREE.SphereGeometry(.0062,14,10),led,SPEAKERS.length),at=new THREE.Matrix4();for(let i=0;i<SPEAKERS.length;i++)lamp.setMatrixAt(i,at.makeTranslation(dots[i*3],dots[i*3+1],dots[i*3+2]));lamp.frustumCulled=false;g.add(lamp);
  /* the camera: a round foot on the wall, an arm, a head that turns and nods, and a hood over the lens */
  const neck=new THREE.Group(),head=new THREE.Group(),n=new Batch(),c=new Batch(),white=new THREE.MeshStandardMaterial({color:0x9da3a5,roughness:.42,metalness:.10});
  b.cyl(M.steelDark,.088,.092,.022,EYE.x,EYE.y+.16,Z+.012,90*D,0,0,48).tube(white,[[EYE.x,EYE.y+.16,Z+.02],[EYE.x,EYE.y+.175,Z+.22],[EYE.x,EYE.y+.175,EYE.z-.09],[EYE.x,EYE.y+.150,EYE.z-.005],[EYE.x,EYE.y+.105,EYE.z]],.023,20,60);b.build(g,{cast:false});
  n.cyl(white,.044,.052,.050,0,.080,0,0,0,0,40).cyl(M.black,.0525,.0525,.006,0,.053,0,0,0,0,40);for(const s of [-1,1])n.box(white,.014,.120,.050,s*.078,.004,0,0,.005).cyl(M.steelDark,.017,.017,.010,s*.088,-.030,0,0,0,90*D,20);n.box(white,.170,.014,.052,0,.056,0,0,.005);n.build(neck,{cast:false});
  const can=lathe([[0,-.115],[.040,-.114],[.054,-.106],[.060,-.092],[.060,.070],[.057,.078],[.048,.080],[.046,.072],[.030,.070]],56);can.rotateX(90*D);
  const hood=new THREE.CylinderGeometry(.070,.070,.235,48,1,true,-68*D,136*D);hood.rotateX(90*D);hood.rotateZ(180*D);const glass=new THREE.SphereGeometry(.036,32,14,0,7,0,58*D);glass.rotateX(90*D);glass.scale(1,1,.55);
  const eye=new THREE.MeshPhysicalMaterial({color:0x05070a,roughness:.05,metalness:.2,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.8}),shade=white.clone();shade.side=THREE.DoubleSide;
  c.add(white,can).add(shade,hood,0,.004,.020).add(eye,glass,0,0,.060).cyl(M.black,.047,.047,.004,0,0,.0715,90*D,0,0,40);c.build(head,{cast:false});
  const red=new THREE.MeshBasicMaterial({color:new THREE.Color(2.3,.13,.08)}),dot=new THREE.Mesh(new THREE.SphereGeometry(.0034,12,8),red);dot.position.set(.026,-.030,.0745);head.add(dot);head.position.y=-.030;neck.add(head);neck.position.copy(EYE);g.add(neck);
  let yaw=0,nod=-.42;const on=new THREE.Color(.42,2.0,2.35),off=new THREE.Color(.30,.024,.016),to=V();
  return {group:g,/* seen from the lens itself, the camera would stand in the way */show(v){neck.visible=v},
    /* it follows the eyes of the visitor, a little late, like a motor does. playing: is there music */
    tick(dt,cam,playing,still){led.color.copy(playing?on:off);if(!neck.visible||still)return;to.copy(cam.position).sub(EYE);const a=clamp(Math.atan2(to.x,to.z),-1.35,1.35),e=clamp(Math.atan2(to.y+.03,Math.hypot(to.x,to.z)),-1.0,.12),s=dt*.55;yaw+=clamp(a-yaw,-s,s);nod+=clamp(e-nod,-s*.7,s*.7);neck.rotation.y=yaw;head.rotation.x=-nod}}}
