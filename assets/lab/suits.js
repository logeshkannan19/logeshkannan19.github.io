/* Six armor suits in lit glass bays, one for each project. An original design: closed helm with a single visor band, layered plates, a vertical chest light. */
import {THREE,V,D,M,Batch,loft,decal,glow,paint,mix,rand} from './kit.js';
import {mergeGeometries,toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
function shapes(){
  const P={a:[],b:[],u:[],l:[],k:[]},put=(k,g,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{g=g.index?g.toNonIndexed():g;if(k==='a'||k==='b')g=toCreasedNormals(g,.5);const m=new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),Array.isArray(s)?V(...s):V(s,s,s));g.applyMatrix4(m);
    if(m.determinant()<0){const p=g.attributes;for(const q of Object.values(p))for(let i=0;i<q.count;i+=3)for(let c=0;c<q.itemSize;c++){const t=q.array[(i+1)*q.itemSize+c];q.array[(i+1)*q.itemSize+c]=q.array[(i+2)*q.itemSize+c];q.array[(i+2)*q.itemSize+c]=t}}P[k].push(g)};
  const both=(k,f,x,y,z,rx=0,ry=0,rz=0)=>{for(const s of [-1,1])put(k,f(),s*x,y,z,rx,s*ry,s*rz,[s,1,1])};
  /* a plate: straight runs between sections, squared-off corners, crisp edges */
  const pl=(secs,sq=5)=>loft(secs.map(q=>[q[0],q[1],q[2],Math.max(q[3]??0,sq),q[4]??0,q[5]??0]),{n:32,steps:1});
  /* a plate cut from an outline and folded round the body: [x,y] points, thickness, curve radius */
  const cut=(pts,t,R,bevel=.006)=>{const s=new THREE.Shape(pts.map(q=>new THREE.Vector2(...q))),g=new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:1,steps:1});const d=sub(g.index?g.toNonIndexed():g,.035),p=d.attributes.position;if(R)for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=x/R,r=R+z;p.setXYZ(i,Math.sin(a)*r,p.getY(i),Math.cos(a)*r-R)}d.computeVertexNormals();return d};
  const mir=pts=>[...pts,...pts.slice().reverse().filter(q=>q[0]!==0).map(q=>[-q[0],q[1]])];
  /* ---- undersuit ---- */
  put('u',loft([[.88,.125,.09,2.6],[1.0,.112,.084,2.5],[1.12,.12,.088,2.5],[1.3,.165,.108,2.6],[1.44,.15,.1,2.6],[1.53,.07,.065,2.2],[1.6,.058,.06,2.1]]));
  /* ---- chest: two faceted breast plates, sternum keel, collar, ribs ---- */
  both('a',()=>cut([[.012,.085],[.07,.112],[.135,.1],[.168,.04],[.15,-.045],[.095,-.092],[.03,-.108],[.012,-.09]],.03,.2),0,1.365,.112,-.1);
  both('b',()=>cut([[.045,.052],[.115,.062],[.135,.03],[.12,-.02],[.06,-.036],[.045,-.02]],.012,.23,.004),0,1.365,.146,-.1);
  put('k',cut(mir([[.0,-.17],[.02,-.13],[.03,-.06],[.03,.06],[.018,.1],[0,.105]]),.022,0),0,1.362,.142,-.09);
  put('a',cut(mir([[0,.028],[.06,.04],[.13,.03],[.15,-.012],[.085,-.03],[.03,-.012],[0,-.022]]),.022,.15),0,1.485,.082,-.42);
  put('b',pl([[-.03,.09,.07],[0,.1,.078],[.04,.082,.068],[.055,.066,.058]],3.2),0,1.51,-.01);
  both('a',()=>cut([[-.04,.05],[.05,.045],[.055,0],[.03,-.05],[-.03,-.045]],.02,.12),.1,1.52,-.02,-.9,.2,.5);
  both('b',()=>cut([[-.045,.07],[.05,.055],[.045,-.05],[.0,-.085],[-.05,-.05]],.018,.11),.118,1.235,.035,-.02,1.05,.04);
  put('a',cut(mir([[0,.13],[.11,.12],[.17,.06],[.15,-.06],[.09,-.15],[0,-.18]]),.03,.19),0,1.36,-.085,.04,Math.PI);
  for(let i=0;i<8;i++)put('k',new THREE.CylinderGeometry(.018,.03,.034,6),0,1.02+i*.05,-.128+Math.abs(i-4)*.005,-.1);
  both('b',()=>cut([[-.03,.07],[.035,.075],[.04,-.05],[0,-.08],[-.035,-.05]],.02,0),.09,1.36,-.15,.05,Math.PI);
  /* belly bands, each one overlapping the next */
  for(let i=0;i<4;i++){const w=.094-.005*i,y=1.232-i*.05;put(i%2?'b':'a',cut(mir([[0,.024],[w*.55,.03],[w,.018],[w*.96,-.02],[w*.5,-.028],[0,-.036]]),.016,.105),0,y,.082-(i===3?.002:0),.05);both('k',()=>new THREE.BoxGeometry(.012,.03,.07),.103-.003*i,y,.03,0,.1)}
  /* hips and seat */
  put('a',cut(mir([[0,.06],[.05,.065],[.085,.045],[.05,-.02],[.026,-.085],[0,-.1]]),.024,.12),0,.985,.082,.08);
  both('b',()=>cut([[-.05,.06],[.045,.05],[.06,-.02],[.03,-.1],[-.03,-.075],[-.055,-.01]],.022,.1),.108,.965,.028,.02,1.1,-.05);
  put('a',cut(mir([[0,.06],[.09,.065],[.125,.02],[.09,-.06],[.02,-.04],[0,-.05]]),.024,.14),0,.965,-.08,0,Math.PI);put('b',pl([[-.018,.128,.1],[.018,.126,.098]],3.4),0,1.035,-.004);
  /* ---- helm ---- */
  put('u',loft([[-.02,.05,.055,2.2],[.05,.066,.08,2.2,0,.004],[.16,.07,.088,2.2,0,.002],[.2,.05,.065,2.1]]),0,1.585,.004);
  put('a',loft([[.086,.079,.098,2.7,0,-.004],[.13,.084,.104,2.7,0,-.004],[.17,.083,.103,2.6,0,-.004],[.21,.072,.09,2.5,0,-.01],[.24,.05,.064,2.4,0,-.016],[.254,.02,.028,2.2,0,-.02]],{n:36,steps:3}),0,1.58,.006);
  put('b',cut([[-.075,-.012],[.075,-.01],[.09,.02],[.06,.05],[-.055,.052],[-.09,.022]],.008,0,.003),0,1.79,-.006,0,90*D,0,[1,1,1]);
  put('a',cut(mir([[0,.052],[.034,.05],[.066,.04],[.074,.0],[.06,-.045],[.034,-.082],[0,-.09]]),.016,.082),0,1.617,.094,.09);
  put('b',cut(mir([[0,.03],[.016,.026],[.026,-.04],[.016,-.072],[0,-.076]]),.012,0,.003),0,1.612,.113,.1);
  put('b',cut(mir([[0,-.012],[.05,-.018],[.078,-.006],[.07,.04],[.03,.062],[0,.07]]),.012,.088),0,1.692,.1,-.16);
  both('b',()=>cut([[-.052,.055],[.03,.07],[.055,.03],[.036,-.055],[-.01,-.075],[-.05,-.03]],.014,0),.074,1.65,.004,0,90*D,-.05);both('k',()=>new THREE.CylinderGeometry(.018,.018,.014,20),.092,1.655,-.004,0,0,90*D);
  {const g=new THREE.CylinderGeometry(.0955,.0955,.0125,40,1,true,-56*D,112*D);put('l',g,0,1.6665,.0215,0,0,0,[.92,1,1.06]);const h=new THREE.CylinderGeometry(.094,.094,.03,40,1,true,-62*D,124*D);put('k',h,0,1.6665,.021,0,0,0,[.92,1,1.06])}
  for(let i=0;i<3;i++)both('k',()=>new THREE.BoxGeometry(.022,.004,.01),.043,1.594+i*.013,.108-.002*i,0,.5,.18);
  /* ---- arms ---- */
  const arm=(k,g,y,dx=0,dz=0,ry=0,rx=0)=>both(k,g,.253+dx,y,dz,rx,ry,.055);
  both('a',()=>pl([[-.075,.05,.062,4,.014],[-.05,.074,.086,4,.012],[.02,.076,.088,4,.002],[.055,.056,.07,4,-.014],[.07,.03,.04,4,-.024]],3.6),.222,1.43,-.004,0,0,.28);
  both('b',()=>cut([[-.07,.05],[.07,.05],[.082,-.01],[.055,-.05],[0,-.066],[-.055,-.05],[-.082,-.01]],.016,.1),.305,1.42,-.004,0,90*D,.0);both('a',()=>cut([[-.05,.03],[.05,.03],[.055,-.01],[0,-.034],[-.055,-.01]],.012,.1,.004),.322,1.428,-.004,0,90*D,0);
  both('b',()=>cut([[-.06,.02],[.06,.02],[.066,-.012],[0,-.04],[-.066,-.012]],.014,.09),.316,1.344,-.004,0,90*D,.1);
  arm('u',()=>loft([[-.17,.036,.04,2.2],[0,.045,.05,2.2],[.1,.04,.045,2.2]]),1.25);
  arm('a',()=>pl([[-.09,.044,.05],[-.075,.052,.058],[.03,.058,.066],[.06,.05,.056]],3.4),1.24,.002);arm('b',()=>cut([[-.03,.06],[.03,.06],[.036,-.03],[0,-.07],[-.036,-.03]],.01,.07,.004),1.235,.058,0,90*D);
  arm('k',()=>loft([[-.034,.03,.03,2],[-.022,.048,.05,2.2],[.022,.048,.05,2.2],[.034,.03,.03,2]]),1.118,.008,.002);both('b',()=>new THREE.CylinderGeometry(.028,.034,.02,8),.322,1.118,.002,0,0,90*D);both('a',()=>cut([[-.03,.034],[.03,.034],[.03,-.02],[0,-.04],[-.03,-.02]],.014,.06),.27,1.12,-.042,0,Math.PI);
  arm('a',()=>pl([[-.125,.04,.044],[-.105,.047,.052],[-.02,.057,.065],[.06,.066,.075],[.088,.058,.064]],3.8),.978,.018,.012);
  arm('b',()=>cut([[-.028,.1],[.03,.1],[.042,.03],[.026,-.09],[-.022,-.09],[-.04,.03]],.014,0),.982,.076,.014,90*D);arm('a',()=>cut([[-.014,.05],[.016,.05],[.018,-.04],[-.012,-.05]],.01,0,.003),.985,.092,.014,90*D);
  arm('b',()=>cut([[-.03,.05],[.03,.05],[.034,0],[.02,-.09],[-.02,-.09],[-.034,0]],.012,.07,.004),.99,.018,.078,0);both('l',()=>new THREE.BoxGeometry(.012,.004,.004),.284,.93,.092);
  /* hands */
  both('u',()=>loft([[-.05,.022,.034,3],[0,.026,.042,3],[.05,.024,.036,3]]),.288,.81,.016);both('a',()=>cut([[-.036,.045],[.036,.04],[.038,-.03],[.0,-.042],[-.038,-.03]],.01,0,.004),.306,.815,.016,0,90*D);
  for(let i=0;i<4;i++){both('a',()=>pl([[-.022,.008,.008],[0,.0098,.0098],[.02,.0092,.0092]],4),.294,.742,.046-i*.0205,-.05);both('b',()=>pl([[-.022,.0065,.0065],[0,.0088,.0088],[.016,.008,.008]],4),.287,.703,.05-i*.02,-.12,0,.14)}both('a',()=>pl([[-.03,.007,.007],[0,.0105,.0105],[.026,.0095,.0095]],4),.268,.782,.064,-.35);
  /* ---- legs ---- */
  const leg=(k,g,y,dx=0,dz=0,ry=.06,rx=0)=>both(k,g,.108+dx,y,dz,rx,ry,.02);
  leg('u',()=>loft([[-.02,.05,.056,2.3],[.35,.056,.062,2.3],[.44,.062,.066,2.4],[.8,.082,.09,2.4],[.86,.06,.07,2.3]]),.1);
  leg('a',()=>pl([[-.17,.058,.064],[-.15,.068,.076],[-.02,.082,.094],[.09,.089,.102],[.14,.076,.088]],3.5),.72,.004,.004);
  leg('b',()=>cut([[-.045,.12],[.045,.12],[.066,.05],[.05,-.09],[.02,-.13],[-.02,-.13],[-.05,-.09],[-.066,.05]],.016,.1),.735,.004,.092,.1,.05);leg('a',()=>cut([[-.022,.06],[.022,.06],[.03,0],[.014,-.07],[-.014,-.07],[-.03,0]],.01,.1,.004),.74,.006,.112,.1,.05);
  both('b',()=>cut([[-.05,.09],[.04,.1],[.062,.03],[.04,-.1],[-.02,-.12],[-.056,-.03]],.014,.11),.19,.74,.0,0,90*D,.03);
  leg('b',()=>cut(mir([[0,.055],[.03,.05],[.056,.02],[.05,-.02],[.026,-.05],[0,-.062]]),.022,.07),.528,.002,.062,.06,-.05);leg('a',()=>cut(mir([[0,.028],[.02,.024],[.03,0],[.016,-.026],[0,-.032]]),.012,.07,.004),.53,.002,.086,.06,-.05);
  leg('k',()=>loft([[-.05,.05,.05,2.3],[.05,.052,.054,2.3]]),.52,0,-.012);both('b',()=>new THREE.CylinderGeometry(.03,.038,.022,8),.17,.52,-.004,0,0,90*D);
  leg('a',()=>pl([[-.2,.05,.06,4,0,.004],[-.18,.056,.066,4,0,.002],[-.03,.068,.08,4,0,-.004],[.07,.074,.087,4,0,-.01],[.105,.062,.072,4,0,-.008]],3.6),.33,.002,.004);
  leg('b',()=>cut([[-.034,.12],[.034,.12],[.046,.05],[.034,-.12],[.018,-.165],[-.018,-.165],[-.034,-.12],[-.046,.05]],.016,.09),.335,.002,.078,.06,-.02);
  both('b',()=>cut([[-.04,.09],[.03,.1],[.05,.03],[.03,-.12],[-.02,-.13],[-.046,-.02]],.012,.09),.178,.34,-.012,0,90*D,.02);both('b',()=>cut([[-.03,.09],[.03,.09],[.04,.02],[.02,-.1],[-.02,-.1],[-.04,.02]],.014,.08),.11,.35,-.09,.04,Math.PI);
  leg('k',()=>loft([[-.03,.042,.046,2.3],[.03,.046,.05,2.3]]),.12);
  both('a',()=>{const g=pl([[-.115,.042,.026,4,0,0],[-.1,.049,.033,4,0,0],[-.02,.052,.046,4,0,-.012],[.06,.056,.032,4,0,.003],[.13,.053,.022,4,0,.012],[.158,.038,.013,4,0,.016]],3.8);g.rotateX(90*D);return g},.114,.052,.03,0,.12);
  both('b',()=>cut([[-.03,.05],[.03,.05],[.042,.0],[.034,-.05],[-.034,-.05],[-.042,0]],.012,.06),.118,.108,.066,-.62,.12);both('b',()=>cut([[-.05,.018],[.05,.014],[.056,-.012],[-.056,-.012]],.012,0,.004),.163,.05,.03,0,90*D+.12);
  /* chest light: a vertical slot between two short bars */
  put('l',new THREE.CapsuleGeometry(.0062,.05,6,16),0,1.372,.172,-.09);both('l',()=>new THREE.CapsuleGeometry(.0034,.03,4,10),.0,1.372,.172);
  const done=l=>{const g=mergeGeometries(l.map(x=>{for(const k of Object.keys(x.attributes))if(!['position','normal','uv'].includes(k))x.deleteAttribute(k);return x}));g.computeBoundingSphere();return g};
  return Object.fromEntries(Object.entries(P).map(([k,l])=>[k,done(l)]))}
/* split long triangles so a flat plate can be folded round the body */
function sub(g,max){let p=[...g.attributes.position.array],u=[...g.attributes.uv.array];for(let pass=0;pass<5;pass++){const P=[],U=[];let hit=false;for(let i=0;i<p.length/9;i++){const v=[0,1,2].map(k=>[p[i*9+k*3],p[i*9+k*3+1],p[i*9+k*3+2],u[i*6+k*2],u[i*6+k*2+1]]),L=[0,1,2].map(k=>Math.abs(v[k][0]-v[(k+1)%3][0])),k=L.indexOf(Math.max(...L));if(L[k]>max){hit=true;const a=v[k],b=v[(k+1)%3],c=v[(k+2)%3],m=a.map((x,j)=>(x+b[j])/2);for(const t of [[a,m,c],[m,b,c]])for(const q of t){P.push(q[0],q[1],q[2]);U.push(q[3],q[4])}}else for(const q of v){P.push(q[0],q[1],q[2]);U.push(q[3],q[4])}}p=P;u=U;if(!hit)break}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));return o}

/* fine panel lines, screws and wear shared by every plate */
function seams(){const line=(x,w,h,ink)=>{x.lineWidth=2;x.strokeStyle=ink;for(const v of [.2,.5,.8]){x.beginPath();x.moveTo(0,h*v);x.lineTo(w*.18,h*v);x.lineTo(w*.22,h*(v-.05));x.lineTo(w*.42,h*(v-.05));x.lineTo(w*.46,h*v);x.lineTo(w,h*v);x.stroke()}for(const u of [.12,.38,.62,.88]){x.beginPath();x.moveTo(w*u,h*.2);x.lineTo(w*u,h*.8);x.stroke()}x.fillStyle=ink;for(const u of [.16,.34,.66,.84])for(const v of [.25,.45,.55,.75]){x.beginPath();x.arc(w*u,h*v,3,0,7);x.fill()}};
  return {bump:paint(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);line(x,w,h,'#000')},{srgb:false}),rough:paint(512,512,(x,w,h)=>{x.fillStyle='rgb(0,235,255)';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=`rgba(0,${120+rand()*135|0},255,.16)`;x.fillRect(rand()*w,rand()*h,rand()*60,1+rand())}},{srgb:false})}}
export const strips=(r,gain=1)=>{const s=new THREE.Scene(),add=(c,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(...c).multiplyScalar(gain),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  s.background=new THREE.Color(.012,.016,.018);add([15,18,19],.5,7,-3.2,0,2.2);add([15,18,19],.5,7,3.2,0,2.2);add([5,6,6.6],.3,6,-3,0,-2.4);add([5,6,6.6],.3,6,3,0,-2.4);add([4,4.6,5],3,.5,0,4,1.5);add([1.4,1.7,1.8],3,1.4,0,-3,2);add([.9,.7,.5],3,2,1,1.2,5);add([.16,.2,.22],7,3,0,0,-5);
  const p=new THREE.PMREMGenerator(r),t=p.fromScene(s,.015).texture;p.dispose();return t};
/* Finishes, kept to metal greys with one deep red */
export const FINISH={veloxa:[0x3a3f43,0xa4aaae],sovereign:[0x9da3a7,0x3f4549],personax:[0x5c0a08,0x8f9599],retainiq:[0x101214,0x6d100d],dropagent:[0x223342,0x87919a],narrateai:[0x82796b,0x232527]};
export function suits(scene,renderer,list,{R=10.3,from=17,step=10.2,cz=-4.4}={}){
  const env=strips(renderer,.55),S=shapes(),seam=seams(),all=[],root=new THREE.Group();scene.add(root);
  const metal=(c,r)=>new THREE.MeshPhysicalMaterial({color:c,metalness:.95,roughness:r,envMap:env,envMapIntensity:1,clearcoat:.35,clearcoatRoughness:.2,roughnessMap:seam.rough}),dark=new THREE.MeshStandardMaterial({color:0x0b0c0d,metalness:.5,roughness:.55,envMap:env,envMapIntensity:.55}),pin=new THREE.MeshStandardMaterial({color:0x24282b,metalness:1,roughness:.35,envMap:env}),back=new THREE.MeshStandardMaterial({color:0x0f1214,metalness:.4,roughness:.55,envMap:env,envMapIntensity:.4});
  const pane=new THREE.MeshPhysicalMaterial({color:0x9fd4de,roughness:.02,transparent:true,opacity:.035,envMap:env,envMapIntensity:.35,specularIntensity:.35,depthWrite:false});
  list.forEach((p,i)=>{const a=-(from+step*i)*D,g=new THREE.Group(),x=Math.sin(a)*R,z=cz-Math.cos(a)*R;g.position.set(x,0,z);g.rotation.y=-a;root.add(g);const [c1,c2]=FINISH[p.id],w=1.78,q=new Batch();
    /* case: plinth, back slats, side posts with strip lights, header */
    q.box(M.iron,w,.16,1.15,0,.08,-.1,0,.01).box(back,w,2.75,.06,0,1.5,-.62);for(let k=0;k<5;k++)for(const s of [-1,1])q.box(back,.8,.5,.05,s*.42,.42+k*.52,-.575,0,.012);
    q.box(M.iron,w+.1,.34,1.2,0,2.76,-.08,0,.012).box(M.iron,w+.1,.5,.9,0,3.15,-.25,0,.01);
    for(const s of [-1,1]){q.box(M.iron,.1,2.6,1.1,s*(w/2+.02),1.4,-.1).box(M.white,.035,2.36,.03,s*(w/2-.05),1.36,.4).box(M.cool,.016,2.3,.02,s*(w/2-.05),1.36,-.52)}
    q.box(M.white,w-.24,.012,.04,0,.17,.4).box(M.white,w-.24,.012,.04,0,2.58,.36).cyl(M.steelDark,.46,.5,.06,0,.19,-.1,0,0,0,48).cyl(M.cyan,.465,.465,.008,0,.205,-.1,0,0,0,64,true).box(pane,w-.14,2.42,.01,0,1.38,.46);
    q.build(g);
    const m={a:metal(c1,.42),b:metal(c2,.36),u:dark,k:pin,l:new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,2.7,2.9)})},man=new THREE.Group();man.position.set(0,.22,-.1);man.scale.set(1.2,1.13,1.2);
    for(const k in S){const o=new THREE.Mesh(S[k],m[k]);o.castShadow=k!=='l';o.receiveShadow=true;man.add(o)}g.add(man);
    const chest=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:0xa8f0ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.2}));chest.position.set(0,1.77,.16);chest.scale.setScalar(.3);g.add(chest);
    /* wash of light down the back wall and on the floor in front */
    const f1=decal(glow,0x9fdbe6,2.3,3,.07);f1.position.set(0,1.5,-.54);const f2=decal(glow,0xbfeaf2,2.6,2.1,.16);f2.rotation.x=-90*D;f2.position.set(0,.012,1.05);g.add(f1,f2);
    const t=paint(512,96,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#d9f4f8';c.font='600 52px "Saira Condensed","Arial Narrow",sans-serif';c.textAlign='center';c.textBaseline='middle';try{c.letterSpacing='6px'}catch{}c.fillText(p.name.toUpperCase(),W/2,H/2)}),sign=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.262),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));sign.position.set(0,2.76,.531);g.add(sign);
    all.push({id:p.id,group:g,man,mats:m,chest,on:0})});
  return {group:root,all,light(i,v){const s=all[i];s.on=v;s.mats.a.envMapIntensity=s.mats.b.envMapIntensity=.04+v*.95;s.mats.l.color.setRGB(1.1*v,2.1*v,2.3*v);s.chest.material.opacity=.2*v}}}
