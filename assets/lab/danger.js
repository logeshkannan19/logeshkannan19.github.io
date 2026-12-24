/* The danger button beside the light switches: a heavy red push button that stays down. While it is down every lamp of the hall is red, and all of them sink and rise together, slowly. */
import {THREE,V,D,M,Batch,lathe,paint,mix,clamp} from './kit.js';
import {PANEL} from './switches.js';
import {soft} from './cabinet.js';
const W=.340,H=.420,DEEP=.082,R=.082;
export const DANGER={x:PANEL.x-PANEL.w/2-.40,y:PANEL.y,z:PANEL.z,w:W,h:H},/* one breath of the light: seconds */BEAT=3.6;
export function danger(scene,light){
  const g=new THREE.Group(),b=new Batch();g.position.set(DANGER.x,DANGER.y,DANGER.z);g.rotation.y=180*D;scene.add(g);
  /* the case on the wall, and a short pipe to the panel of the switches */
  b.box(M.steelDark,W+.034,H+.034,.010,0,0,.006,0,.003).box(M.iron,W,H,DEEP,0,0,DEEP/2+.004,0,.010);
  {const x=-W/2,to=-(PANEL.w/2+.40-PANEL.w/2);for(const [q,s] of [[x-.012,1],[to+.012,-1]])b.cyl(M.steelDark,.0235,.0235,.018,q,0,.030,0,0,90*D,6).cyl(M.steel,.0185,.0185,.026,q-s*.018,0,.030,0,0,90*D,28);b.cyl(M.steel,.0125,.0125,Math.abs(to-x),(x+to)/2,0,.030,0,0,90*D,20)}
  for(const x of [-1,1])for(const y of [-1,1])b.cyl(M.steel,.0085,.0085,.005,x*(W/2-.024),y*(H/2-.024),DEEP+.0065,90*D,0,0,20).box(M.black,.0125,.0022,.0016,x*(W/2-.024),y*(H/2-.024),DEEP+.0092,0,0,0,(x*y*37+15)*D);
  /* the collar the button sits in */
  const up=.045,ring=lathe([[R+.012,0],[R+.040,0],[R+.040,.010],[R+.036,.014],[R+.018,.016],[R+.014,.026],[R+.004,.030],[R-.004,.028],[R-.004,0]],64);ring.rotateX(90*D);b.add(M.steel,ring,0,up,DEEP+.004);
  /* a low guard on both sides, so nobody leans on it */
  for(const s of [-1,1]){const a=[];for(let i=0;i<=16;i++){const k=(-42+84*i/16)*D;a.push([s*Math.cos(k)*(R+.058),up+Math.sin(k)*(R+.058),DEEP+.004+.052*Math.sin(Math.PI*i/16)**.55])}b.tube(M.steelDark,a,.0062,12,64)}
  b.build(g,{cast:false,lamps:light});
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(W+.36,H+.40),new THREE.MeshBasicMaterial({map:soft(),transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));sh.position.set(0,-.035,.004);sh.renderOrder=2;g.add(sh);
  /* the face: a painted warning band round the button, worn at the edges, and the word below it */
  const face=paint(680,840,(x,w,h)=>{x.clearRect(0,0,w,h);const k=w/W,cx=w/2,cy=h/2-up*k,r0=(R+.041)*k,r1=(R+.066)*k;x.save();x.beginPath();x.arc(cx,cy,r1,0,7);x.arc(cx,cy,r0,0,7,true);x.clip();x.fillStyle='#b98a1c';x.fillRect(0,0,w,h);x.fillStyle='#0b0b0b';for(let i=0;i<24;i++){x.beginPath();const a=i*15*D;for(const [q,s] of [[r0-9,0],[r1+9,8],[r1+9,15.5],[r0-9,7.5]])x.lineTo(cx+Math.cos(a+s*D)*q,cy+Math.sin(a+s*D)*q);x.fill()}
      /* rubbed off here and there */x.globalCompositeOperation='destination-out';let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<240;i++){const a=rnd()*7,q=rnd()>.5?r1-rnd()*4:r0+rnd()*4;x.globalAlpha=.25+rnd()*.6;x.beginPath();x.arc(cx+Math.cos(a)*q,cy+Math.sin(a)*q,1+rnd()*3.4,0,7);x.fill()}x.restore();
      x.fillStyle='#e6ecec';x.textAlign='center';x.textBaseline='middle';x.font='600 96px "Saira Condensed","Arial Narrow",sans-serif';try{x.letterSpacing='9px'}catch{}x.fillText('DANGER',cx+4,h-118)},{text:true});
  const words=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:face,transparent:true,depthWrite:false,color:new THREE.Color(.72,.72,.72)}));words.position.z=DEEP+.0048;g.add(words);
  /* the button itself: a red mushroom of hard plastic on a steel stem */
  const knob=new THREE.Group(),cap=new THREE.MeshPhysicalMaterial({color:0x8d0b07,roughness:.34,clearcoat:.55,clearcoatRoughness:.22,envMapIntensity:.9,emissive:0xff1206,emissiveIntensity:0}),top=lathe([[.034,.0195],[.050,.0200],[.071,.0215],[.0765,.0260],[.0775,.0340],[.073,.0440],[.062,.0525],[.044,.0578],[.020,.0598],[0,.060]],72);top.rotateX(90*D);
  const stem=new THREE.CylinderGeometry(.034,.034,.040,40);stem.rotateX(90*D);stem.translate(0,0,.004);const hat=new THREE.Mesh(top,cap),post=new THREE.Mesh(stem,light?light.on(M.chrome):M.chrome);hat.receiveShadow=post.receiveShadow=true;knob.add(hat,post);knob.position.set(0,up,DEEP+.022);g.add(knob);
  /* a thin ring of light round the collar. It glows a little all the time, so the button is found in the dark */
  const halo=new THREE.MeshBasicMaterial({color:0xffffff}),band=new THREE.Mesh(new THREE.TorusGeometry(R+.0265,.0022,8,96),halo);band.position.set(0,up,DEEP+.0205);g.add(band);
  g.updateMatrixWorld(true);let on=false,k=0,down=0,p=1,time=0,said=-1;
  const api={group:g,get on(){return on},/* how red it is, 0 to 1 */get k(){return k},/* where the light is in its breath, 1 is bright */get p(){return p},/* the middle of the button in the hall */at:g.localToWorld(V(0,up,DEEP+.03)),
    set(v,now){if(v===on)return on;on=v;if(v){time=0;said=-1}if(now)k=v?1:0;return on},
    /* beat: called every time the light begins to rise */
    tick(dt,still,beat){const q=on?1:0;down+=clamp(q-down,-dt/.09,dt/.09);k+=clamp(q-k,-dt/1.5,dt/1.1);if(on||k>0){time+=dt;/* bright for a moment, then it sinks and comes back, always soft */const a=time/BEAT%1,s=a<.42?a/.42:a<.55?1:1-(a-.55)/.45;p=still?.72:s*s*(3-2*s);const n=Math.floor(time/BEAT);if(on&&n!==said){said=n;if(!still)beat?.()}}else p=1;
      knob.position.z=DEEP+.022-.0135*down;cap.emissiveIntensity=k*mix(.10,.55,p);halo.color.setRGB(mix(.34,2.9,k*mix(.45,1,p)),mix(.018,.20,k),mix(.012,.12,k))}};
  api.tick(0);return api}
