/* The way in. A visitor sits beside the driver's seat of the black Bentley: it stands in the rain in front of the steel shutter, the shutter rises, the car follows the bend of the drive and stops with its nose at the entrance line. It never goes further into the hall. Afterwards it stands in its own place in the row again. */
import {THREE,V,D,M,Batch,clamp,mix,rand} from './kit.js';
import {way,road,GATE,START} from './room.js';
const NOSE=2.36,AXLE=1.42;
/* where the middle of the car is at the start and at the end, as a distance along the drive */
const S0=GATE+4.1+NOSE,S1=START+NOSE+.06,SEAT=V(-.36,1.14,-.31),smooth=k=>{k=clamp(k);return k*k*(3-2*k)};

/* rain in the light of the lamps, only outside */
function drops(){
  const n=1700,p=new Float32Array(n*6),e=new Float32Array(n*2),q=new Float32Array(n*4);
  for(let i=0;i<n;i++){const [x,z]=road(GATE+3.2+rand()*8.5),u=(rand()-.5)*6.3,y=rand()*4.6,s=6.4+rand()*2.6,l=.10+rand()*.16;for(const k of [0,1]){p.set([x-.052*u,y,z+u],(i*2+k)*3);e[i*2+k]=k;q.set([s,l],(i*2+k)*2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('e',new THREE.BufferAttribute(e,1));g.setAttribute('q',new THREE.BufferAttribute(q,2));
  const u={t:{value:0},on:{value:0},at:{value:V()},to:{value:V(-1,0,0)}},m=new THREE.LineSegments(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`attribute float e;attribute vec2 q;uniform float t,on;uniform vec3 at,to;varying float a;void main(){vec3 p=position;p.y=mod(p.y-t*q.x,4.6)+e*q.y;p.x+=e*.012;
vec3 d=p-at;float r=length(d),f=dot(d/r,to);/* drops shine where the lamps reach them, and a little everywhere *//* and none falls inside the car */float back=dot(d,to),side=length(d.xz-to.xz*back);a=(1.-step(back,.35)*step(side,1.08)*step(p.y,1.42))*(1.-e*.75)*(.05+on*1.5*smoothstep(.72,.98,f)/(1.+r*r*.10)*smoothstep(1.9,.4,p.y));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:'varying float a;void main(){gl_FragColor=vec4(vec3(.72,.82,.92)*a,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
  m.frustumCulled=false;m.userData.half=true;m.visible=false;return {mesh:m,u}}

/* a strip of trim along a curve: wide across the view of the passenger, thin towards them */
function trim(pts,wide,deep,n=44,m=26){const c=new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),P=[],I=[],p=V(),t=V(),b=V(),u=V(),w=(a,k)=>{const x=k*(a.length-1),i=Math.min(a.length-2,x|0);return mix(a[i],a[i+1],x-i)};
  for(let i=0;i<=n;i++){const k=i/n;c.getPointAt(k,p);c.getTangentAt(k,t);b.set(clamp(p.x*.8,-.30,.30),1.10,-.40).sub(p);b.addScaledVector(t,-b.dot(t)).normalize();u.crossVectors(t,b);for(let j=0;j<m;j++){const a=j/m*Math.PI*2,x=Math.cos(a)*w(wide,k),y=Math.sin(a)*w(deep,k);P.push(p.x+u.x*x+b.x*y,p.y+u.y*x+b.y*y,p.z+u.z*x+b.z*y)}}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,q=i*m+(j+1)%m;I.push(a,q,a+m,q,q+m,a+m)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();return g}
/* what a passenger has around them: covers on the windscreen pillars, the edge of the roof, a mirror, and a display with the real speed and the way that is left */
function cabin(){
  const g=new THREE.Group(),b=new Batch(),cloth=new THREE.MeshStandardMaterial({color:0x37342f,roughness:.96,side:THREE.DoubleSide}),shell=new THREE.MeshStandardMaterial({color:0x17181a,roughness:.55}),glass=new THREE.MeshStandardMaterial({color:0x50575b,metalness:1,roughness:.20});
  for(const s of [-1,1])b.add(cloth,trim([[s*.705,.995,.62],[s*.672,1.055,.49],[s*.622,1.150,.305],[s*.585,1.222,.150],[s*.590,1.256,.010],[s*.603,1.260,-.20],[s*.600,1.254,-.60],[s*.575,1.235,-1.0]],[.020,.032,.052,.074,.076,.056,.046,.046],[.014,.020,.024,.026,.026,.024,.022,.022],90),0,0,0).add(cloth,trim([[s*.690,.990,.640],[s*.728,.980,.420],[s*.750,.973,.150],[s*.755,.968,-.20],[s*.745,.962,-.80]],[.016,.024,.026,.026],[.012,.014],60),0,0,0);
  b.add(cloth,trim([[-.62,1.262,.062],[-.40,1.286,.104],[-.18,1.297,.126],[0,1.300,.132],[.18,1.297,.126],[.40,1.286,.104],[.62,1.262,.062]],[.034,.036],[.022,.022],60),0,0,0);
  for(const s of [-1,1])b.add(cloth,trim([[s*.530,1.262,.090],[s*.546,1.232,.140],[s*.552,1.200,.200],[s*.566,1.165,.275],[s*.612,1.095,.405],[s*.668,1.020,.560]],[.008,.024,.034,.032,.026,.018],[.010,.012],60),0,0,0);
  /* a dark lip where the dashboard meets the windscreen */b.add(shell,trim([[-.728,1.000,.390],[-.713,1.008,.515],[-.678,1.011,.650],[-.588,1.020,.748],[-.390,1.030,.826],[-.140,1.036,.860],[.140,1.036,.860],[.390,1.030,.826],[.588,1.020,.748],[.678,1.011,.650],[.713,1.008,.515],[.728,1.000,.390]],[.014,.014],[.006,.006],110),0,0,0);
  /* the mirror under the roof */b.bar(shell,[0,1.285,.12],[0,1.232,.105],.007).box(shell,.235,.066,.022,0,1.212,.094,-10*D,.010,.10).box(glass,.217,.050,.003,-.0022,1.211,.0815,-10*D,.001,.10);
  /* the display on the dashboard */b.box(shell,.264,.114,.014,0,1.052,.470,-6*D,.006,.20);b.build(g,{cast:false});
  const c=document.createElement('canvas');c.width=640;c.height=256;const x=c.getContext('2d'),map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;const face=new THREE.Mesh(new THREE.PlaneGeometry(.250,.100),new THREE.MeshBasicMaterial({map,color:new THREE.Color(.92,.92,.92)}));face.rotation.set(-.20,Math.PI-6*D,0,'YXZ');face.position.set(.0008,1.0535,.4618);g.add(face);
  let seen='';const show=(v,m,lamps)=>{const k=v+'|'+m+'|'+lamps;if(k===seen)return;seen=k;x.fillStyle='#04080a';x.fillRect(0,0,640,256);x.textBaseline='alphabetic';x.fillStyle='#e9f4f5';x.textAlign='right';x.font='600 176px "Saira Condensed","Arial Narrow",sans-serif';x.fillText(v,228,190);x.textAlign='left';x.fillStyle='#8fa4a8';x.font='500 42px "Saira Condensed","Arial Narrow",sans-serif';x.fillText('km/h',246,190);x.fillStyle='rgba(127,233,246,.28)';x.fillRect(356,44,2,168);x.fillStyle='#7fe9f6';x.font='600 64px "Saira Condensed","Arial Narrow",sans-serif';x.fillText(m>0?m+' m':'Arrived',388,112);x.fillStyle='#8fa4a8';x.font='500 38px "Saira Condensed","Arial Narrow",sans-serif';x.fillText(m>0?'to the entrance':'at the entrance',388,160);x.fillText(lamps?'Headlights on':'Headlights off',388,208);map.needsUpdate=true};show(0,15,false);
  g.visible=false;return {group:g,show,mats:[cloth,shell,glass]}}

/* lent: a small lamp of the hall that is dark at that time. It gives the cabin its reading light, so no new lamp is needed */
export function ride(scene,R,Cx,lent){
  const own={at:lent.position.clone(),c:lent.color.clone(),d:lent.distance};
  const box=cabin();
  const rain=drops(),st={s:S0,gate:0,out:0,cabin:0},view=new THREE.Frustum(),pv=new THREE.Matrix4(),ball=new THREE.Sphere(V(),3.1),eye=V(),look=V(),q=V(),f=V();scene.add(rain.mesh);
  let on=false,car=null,was=S0,speed=0,roll=0,pitch=0,path=null,e0=null,l0=null,back=false;
  const back2=()=>{lent.position.copy(own.at);lent.color.copy(own.c);lent.distance=own.d},place=()=>{if(api.hold){st.s=api.hold.s;st.gate=api.hold.gate}const a=road(st.s-AXLE),b=road(st.s+AXLE),m=car.man;m.position.set((a[0]+b[0])/2,0,(a[1]+b[1])/2);m.rotation.y=Math.atan2(a[0]-b[0],a[1]-b[1]);
      /* the wheel turns by itself, as far as the front wheels have to */const c=road(st.s-AXLE-.5);let t=Math.atan2(c[0]-a[0],c[1]-a[1])-m.rotation.y;t-=Math.round(t/6.28318)*6.28318;const w=car.v.nodes.wheel;if(w)w.rotation.z=-t*5.2;
      m.rotation.x=pitch;m.updateMatrixWorld(true);car.v.place();Cx.shine(car)},
    /* home into its own place in the row, without anybody seeing it go */
    home=()=>{if(back||!car)return false;back=true;box.group.visible=false;car.man.rotation.x=0;if(car.v.nodes.wheel)car.v.nodes.wheel.rotation.z=0;Cx.giveBack(car);return true},
    hidden=(cam,x,z)=>{view.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));ball.center.set(x,.7,z);return !view.intersectsSphere(ball)};
  const api={rain,st,S0,S1,SEAT,fov:60,hold:null,get on(){return on},get seated(){return on&&st.out===0},get speed(){return speed},
    begin(){if(!on){on=true;car=Cx.lease('bent')}car.v.group.add(box.group);box.group.visible=true;back=false;Object.assign(st,{s:S0,gate:0,out:0,cabin:0});was=S0;speed=pitch=0;path=null;R.yard.visible=rain.mesh.visible=true;R.shut.position.y=0;place()},
    /* everything as it was: car in the row, shutter down */
    end(){if(!on)return false;home();st.cabin=0;back2();on=false;car=null;box.group.visible=false;R.yard.visible=rain.mesh.visible=false;R.shut.position.y=0;return true},
    /* one step. Moves the car and the eyes of the visitor. Tells when shadows have to be drawn again */
    tick(dt,t,cam,rig,goal,sx,sy){if(!on)return false;let redraw=false;
      if(!back){const v=(was-st.s)/Math.max(dt,.004);was=st.s;const a=(v-speed)/Math.max(dt,.004);speed+=(v-speed)*Math.min(1,dt*6);/* the nose dips when it brakes */pitch+=(clamp(-a*.0011,-.010,.012)-pitch)*Math.min(1,dt*3);place()}
      box.show(Math.max(0,Math.round(speed*3.6)),Math.max(0,Math.round(st.s-S1)),car.v.st.beam>.4);R.shut.position.y=3.32*st.gate;rain.u.t.value=t;rain.u.on.value=back?0:car.v.st.beam;
      if(!back){const o=car.man;rain.u.at.value.copy(o.localToWorld(q.set(0,.62,2.2)));rain.u.to.value.copy(f.set(0,-.05,1).transformDirection(o.matrixWorld));
        eye.copy(SEAT);eye.y+=Math.sin(t*2.3)*.0018*Math.min(1,speed)+Math.sin(st.s*5.1)*.0035*Math.min(1,speed*.6);o.localToWorld(eye);
        /* the eyes go where the drive goes */const [ax,az]=road(Math.max(9,st.s-6.4));look.set(ax,1.10,az).sub(eye).normalize();/* a narrow screen turns a little to the middle, so the speed stays in view */f.set(cam.aspect<.9?.24:.05,-.02,1).transformDirection(o.matrixWorld);look.lerp(f,.45).normalize().multiplyScalar(6).add(eye)}
      if(st.out<=0){rig.pos.copy(eye);rig.look.copy(look);rig.fov=api.fov;return redraw}
      /* out through the windscreen, up over the hall and round the desk */
      if(!path){e0=rig.pos.clone();l0=rig.look.clone();const d=l0.clone().sub(e0).normalize();path=new THREE.CatmullRomCurve3([e0,e0.clone().addScaledVector(d,2.6).setY(1.24),V(1.55,1.75,-10.6),V(2.35,2.55,-5.2),V(3.0,2.95,-.4),V(2.5,2.70,2.9),goal.pos.clone()],false,'centripetal')}
      const k=smooth(st.out);path.getPointAt(clamp(k),rig.pos);rig.look.lerpVectors(l0,goal.look,smooth(st.out*1.7));rig.fov=mix(api.fov,goal.fov,k);rig.sx=mix(0,sx,k);rig.sy=mix(0,sy,k);
      if(!back&&hidden(cam,car.man.position.x,car.man.position.z)&&hidden(cam,car.b.x,car.b.z)){home();redraw=true}return redraw},
    /* the display and the lamps outside give the cabin a little light, even while the hall is dark */glow(){if(!on||back)return;for(const m of car.v.mats)m.envMapIntensity=Math.max(m.envMapIntensity,m.userData.env*.34);for(const m of box.mats)m.envMapIntensity=.34;if(st.cabin>0){car.v.group.localToWorld(lent.position.set(-.05,1.235,-.20));lent.color.setRGB(1,.86,.68);lent.distance=1.9;lent.intensity=st.cabin*1.35}else if(lent.distance!==own.d)back2()},box:box.group};return api}
