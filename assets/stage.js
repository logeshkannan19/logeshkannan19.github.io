/* The stage: one WebGL canvas with three things in it.
   A tunnel made of squares, a wire box, and a crowd of squares inside the box that can stand as the portrait, as words or as solid shapes. */
(()=>{
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), noise=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};

/* ---------- Solids: each is a list of pieces, each piece a list of flat faces. The same list draws the wire shapes and fills the crowd. ---------- */
const box=(x,y,z,w,h,d)=>{
  const p=(i,j,k)=>[x+i*w/2,y+j*h/2,z+k*d/2];
  return [[p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1)],[p(1,-1,-1),p(-1,-1,-1),p(-1,1,-1),p(1,1,-1)],[p(1,-1,1),p(1,-1,-1),p(1,1,-1),p(1,1,1)],[p(-1,-1,-1),p(-1,-1,1),p(-1,1,1),p(-1,1,-1)],[p(-1,-1,-1),p(1,-1,-1),p(1,-1,1),p(-1,-1,1)],[p(-1,1,1),p(1,1,1),p(1,1,-1),p(-1,1,-1)]];
};
const gem=()=>{
  const t=(1+Math.sqrt(5))/2, k=.31/Math.hypot(1,t), v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(q=>q.map(n=>n*k));
  return [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]].map(f=>f.map(i=>v[i]));
};
const loop=(n=9,m=4,R=.25,r=.095)=>{
  const at=(i,j)=>{const a=i/n*6.2832,b=j/m*6.2832+.7854,q=R+r*Math.cos(b);return[Math.cos(a)*q,Math.sin(a)*q,Math.sin(b)*r]}, o=[];
  for(let i=0;i<n;i++) o.push(Array.from({length:m},(_,j)=>[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)])); return o;
};
const diamond=()=>{
  const a=.33,b=.24,top=[0,-a,0],low=[0,a,0],r=[[b,0,b],[b,0,-b],[-b,0,-b],[-b,0,b]],o=[];
  r.forEach((p,i)=>{const q=r[(i+1)%4];o.push([top,p,q],[low,q,p])}); return o;
};
const SOLIDS={
  cube:()=>[box(0,0,0,.42,.42,.42)], gem:()=>[gem()], loop:()=>loop(), diamond:()=>[diamond()],
  bars:()=>[[-.22,.2],[0,.36],[.22,.56]].map(([x,h])=>box(x,.28-h/2,0,.15,h,.15)),
  layers:()=>[-.28,-.14,0,.14,.28].map(y=>box(0,y,0,.5,.035,.5))
};
const normal=f=>{
  const [a,b,c]=f, u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]], n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]], l=Math.hypot(...n)||1; return n.map(q=>q/l);
};
/* Every normal is made to point away from the middle of its piece */
const middle=p=>[0,1,2].map(k=>p.reduce((a,q)=>a+q[k],0)/p.length);
const faced=name=>SOLIDS[name]().flatMap(piece=>{const m=middle(piece.flat());return piece.map(f=>{const n=normal(f),c=middle(f),out=(c[0]-m[0])*n[0]+(c[1]-m[1])*n[1]+(c[2]-m[2])*n[2];return{f,n:out<0?n.map(q=>-q):n}})});

/* ---------- Shaders ---------- */
const QUAD='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const TUNNEL=`precision highp float;
uniform vec2 C;uniform float H,T,cell,flat_;uniform vec3 ink;uniform float amt;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 g=floor(gl_FragCoord.xy/cell),q=(g+.5)*cell,f=abs(gl_FragCoord.xy-q)/cell;
  vec2 p=(q-C)/H;float d=max(abs(p.x),abs(p.y)),z=log(max(d,.02))*-1.55;
  float k=z+T,ring=.5+.5*sin(k*3.4);
  float deep=ring*(.5+.5*n(p*2.3+vec2(T*.21,-T*.13)))*smoothstep(.03,.55,d);
  vec2 s=q/H*2.6;float sheet=smoothstep(.35,.95,n(s+vec2(T*.35,T*.2))*.62+n(s*2.1-vec2(T*.3,0.))*.38+.12);
  float v=h(g)<flat_?sheet:deep;
  v=.16+.62*clamp(v,0.,1.);float a=clamp((.5*v-max(f.x,f.y))*cell+.5,0.,1.)*amt;
  gl_FragColor=vec4(ink*a,a);
}`;
const CROWD=`attribute vec4 p;uniform vec2 R,C;uniform vec4 rot;uniform float W,D,cell;
void main(){
  vec3 q=vec3(p.x*rot.x+p.z*rot.y,p.y,p.z*rot.x-p.x*rot.y);
  q=vec3(q.x,q.y*rot.z-q.z*rot.w,q.z*rot.z+q.y*rot.w);
  float s=D/(D-q.z);vec2 a=C+q.xy*s*W;
  gl_Position=p.w<.02?vec4(9.,9.,9.,1.):vec4(a.x/R.x*2.-1.,1.-a.y/R.y*2.,-q.z*.3,1.);
  gl_PointSize=max(1.,p.w*cell*s);
}`;
const FLATV='attribute vec2 p;uniform vec2 R;void main(){gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);}';
const FILL='precision mediump float;uniform vec4 col;void main(){gl_FragColor=vec4(col.rgb*col.a,col.a);}';
const hex=(s,k)=>[1,3,5].map(i=>parseInt(s.getPropertyValue(k).trim().slice(i,i+2),16)/255);

class Stage{
  constructor(canvas,{still=false,onbox=null}={}){
    Object.assign(this,{cv:canvas,still,onbox,F:window.FACE,raf:0,last:0,T:0,rush:0,flat:0,wantFlat:0,tunnel:0,rx:0,ry:0,wx:0,wy:0,base:[0,0],turn:0,spinning:false,power:0,hit:null,name:'',on:true,seen:true});
    const {c,r}=this.F, N=this.N=c*r; this.asp=r/c;
    this.P=new Float32Array(N*4); this.V=new Float32Array(N*4); this.G=new Float32Array(N*4); this.O=null;
    this.K=Float32Array.from({length:N},(_,i)=>46+noise(i+.3)*92); this.A=Float32Array.from({length:N},(_,i)=>noise(i+7.7));
    for(let i=0;i<N;i++){this.G[i*4]=(i%c+.5)/c-.5;this.G[i*4+1]=((i/c|0)+.5)/c-this.asp/2}
    this.P.set(this.G); this.start();
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.gl=null});
    canvas.addEventListener('webglcontextrestored',()=>{this.start();this.resize();this.wake()});
    document.addEventListener('visibilitychange',()=>this.wake());
  }
  start(){
    const gl=this.gl=this.cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true}); if(!gl) return;
    const make=(v,f)=>{
      const p=gl.createProgram(); [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(([t,s])=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)});
      gl.linkProgram(p); const u={}; for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)} return {p,u};
    };
    this.tun=make(QUAD,TUNNEL); this.pts=make(CROWD,FILL); this.fil=make(FLATV,FILL);
    this.bq=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,this.bq); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    this.bp=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,this.bp); gl.bufferData(gl.ARRAY_BUFFER,this.P.byteLength,gl.DYNAMIC_DRAW);
    this.bf=gl.createBuffer(); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  }
  /* Where things stand. place() gets the size of the canvas and gives back the middle and width of the box. */
  resize(place){
    if(place) this.place=place; const w=this.cv.clientWidth,h=this.cv.clientHeight; if(!w||!h||!this.gl||!this.place) return;
    const D=this.D=Math.min(devicePixelRatio||1,2); this.W=w; this.H=h;
    if(this.cv.width!==Math.round(w*D)||this.cv.height!==Math.round(h*D)){this.cv.width=Math.round(w*D);this.cv.height=Math.round(h*D)}
    this.box=this.place(w,h); this.wake();
  }
  paint(){const s=getComputedStyle(this.cv);this.ink=hex(s,'--ink');this.paper=hex(s,'--paper');this.dots=hex(s,'--dots');if(this.name==='face') this.show('face',true);this.wake()}

  /* What the crowd stands as: "face", "t:first|second" for words, "s:cube" for a solid, or "" for nothing */
  show(name,again){
    if(name===this.name&&!again) return; this.name=name; const {G,N,F}=this, {c,r}=F; this.O=null; this.spinning=false;
    if(name==='face'){
      const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', dark=Look.dark;
      for(let i=0;i<N;i++){
        const v=A.indexOf(F.d[i]), t=(v-1)/62, e=clamp((t-.16)/.7), l=dark?1-t:e*e*(3-2*e)*.9+t*.1; G[i*4]=(i%c+.5)/c-.5; G[i*4+1]=((i/c|0)+.5)/c-this.asp/2;
        G[i*4+2]=v?(t-.5)*.07:0; G[i*4+3]=v?clamp((dark?l**.8:l**.62)*1.02,.22,.97):0;
      }
    }else if(name.startsWith('t:')) this.words(name.slice(2).split('|'));
    else if(name.startsWith('s:')) this.solid(name.slice(2));
    else for(let i=0;i<N;i++) G[i*4+3]=0;
    if(this.still){this.settle()} this.wake();
  }
  words(lines){
    const {c,r}=this.F,{G,N}=this, k=this.pad||(this.pad=document.createElement('canvas')); k.width=c; k.height=r;
    const x=k.getContext('2d',{willReadFrequently:true}), font=s=>x.font=`500 ${s}px "Inter Tight",system-ui,sans-serif`, room=r/lines.length; x.clearRect(0,0,c,r); x.textAlign='center'; x.textBaseline='alphabetic';
    let s=200; font(s); const m=lines.map(l=>x.measureText(l)), wide=Math.max(...m.map(q=>q.width)); s=Math.min(200*(c*.92)/wide,(room*1.18)); font(s);
    const cap=s*.73, gap=Math.min(r*.06,s*.16), all=lines.length*cap+(lines.length-1)*gap; lines.forEach((l,i)=>x.fillText(l,c/2,(r-all)/2+cap*(i+1)+gap*i));
    const d=x.getImageData(0,0,c,r).data, cells=[]; for(let i=0;i<N;i++) if(d[i*4+3]>120) cells.push(i);
    const M=cells.length||1, L=Math.max(1,Math.min(4,Math.floor(N/M)));                      // several sheets deep, so the word has a body when it turns
    for(let i=0;i<N;i++){
      const at=Math.floor(i/N*M), j=cells[at], first=i-Math.ceil(at*N/M); G[i*4]=(j%c+.5)/c-.5; G[i*4+1]=((j/c|0)+.5)/c-this.asp/2; G[i*4+2]=.1-first*.07; G[i*4+3]=first<L?(first?.34:.92):0;
    }
  }
  solid(name){
    const N=this.N, O=this.O=new Float32Array(N*6), faces=faced(name); let area=0; this.spinning=!this.still; if(this.still) this.turn=.6;
    const size=f=>{let s=0;for(let i=1;i<f.length-1;i++){const a=f[0],b=f[i],c=f[i+1],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];s+=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])/2}return s};
    faces.forEach(q=>area+=size(q.f)); const h=Math.max(1.02/this.F.c,Math.sqrt(area/N)*1.03); let i=0;
    for(const {f,n} of faces){
      const a=f[0], b=f[1], l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]), u=[(b[0]-a[0])/l,(b[1]-a[1])/l,(b[2]-a[2])/l], v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
      const flat=f.map(p=>{const w=[p[0]-a[0],p[1]-a[1],p[2]-a[2]];return[w[0]*u[0]+w[1]*u[1]+w[2]*u[2],w[0]*v[0]+w[1]*v[1]+w[2]*v[2]]});
      const xs=flat.map(p=>p[0]), ys=flat.map(p=>p[1]);
      for(let y=Math.min(...ys)+h/2;y<Math.max(...ys);y+=h) for(let x=Math.min(...xs)+h/2;x<Math.max(...xs);x+=h){
        let sign=0, ok=true; for(let e=0;e<flat.length&&ok;e++){const p=flat[e],q=flat[(e+1)%flat.length],c=(q[0]-p[0])*(y-p[1])-(q[1]-p[1])*(x-p[0]);if(Math.abs(c)>1e-9){if(!sign) sign=Math.sign(c);else if(Math.sign(c)!==sign) ok=false}}
        if(!ok||i>=N) continue; O.set([a[0]+u[0]*x+v[0]*y,a[1]+u[1]*x+v[1]*y,a[2]+u[2]*x+v[2]*y,n[0],n[1],n[2]],i++*6);
      }
    }
    this.M=i; this.G.fill(0); this.pose();
  }
  /* A solid is lit from the upper left. Faces that look away are left out. */
  pose(){
    const {O,G,M}=this, c=Math.cos(this.turn), s=Math.sin(this.turn), a=Math.cos(-.42), b=Math.sin(-.42), dark=Look.dark, big=1.02;
    for(let i=0;i<M;i++){
      const j=i*6,k=i*4,x=O[j],y=O[j+1],z=O[j+2],p=O[j+3],q=O[j+4],r=O[j+5], X=x*c+z*s, Z=z*c-x*s, P=p*c+r*s, R=r*c-p*s, Q=q*a-R*b, S=R*a+q*b;
      G[k]=X; G[k+1]=y*a-Z*b; G[k+2]=Z*a+y*b; const l=clamp(.5-P*.34-Q*.42+S*.26); G[k+3]=S<-.02?0:big*(.24+.7*(dark?l:1-l));
    }
  }
  settle(){this.P.set(this.G);this.V.fill(0)}
  /* The crowd comes in from all around */
  scatter(far=1.1){const {P,V,A,N}=this;for(let i=0;i<N;i++){const a=A[i]*6.283,f=far*(.5+noise(i+3.1)),k=i*4;P[k]+=Math.cos(a)*f;P[k+1]+=Math.sin(a)*f;P[k+2]+=(noise(i+9.4)-.5)*1.6;V[k]=V[k+1]=V[k+2]=0}this.wake()}
  point(x,y,force,near){
    const b=this.box; if(!b||this.still) return; this.wy=clamp((x-b.x)/this.W*1.5,-1,1)*.5; this.wx=clamp((b.y-y)/this.H*1.5,-1,1)*.34;
    this.hit=near?[(x-b.x)/b.w,(y-b.y)/b.w]:null; this.power=Math.min(1,this.power+force); this.wake();
  }
  leave(){this.wx=this.wy=0;this.hit=null;this.wake()}
  speed(v){this.rush=clamp(this.rush+v,-2.6,2.6);this.wake()}
  mode(flat){this.wantFlat=flat?1:0;if(this.still) this.flat=this.wantFlat;this.wake()}
  see(v){this.seen=v;this.wake()}
  wake(){if(!this.raf&&this.gl&&this.box&&this.ink&&this.seen&&!document.hidden){this.last=performance.now();this.raf=requestAnimationFrame(t=>this.frame(t))}}
  frame(t){
    this.raf=0; if(!this.gl||!this.box) return; const dt=Math.min((t-this.last)/1000,.034)||.016; this.last=t; let busy=false;
    if(!this.still){
      const near=(k,to,f)=>{const v=this[k]+(to-this[k])*(1-Math.exp(-dt*f));if(Math.abs(to-v)<.0006){this[k]=to}else{this[k]=v;busy=true}}, lean=1-this.wantFlat;
      near('rx',(this.wx+this.base[0])*lean,5); near('ry',(this.wy+this.base[1])*lean,5); near('flat',this.wantFlat,4); near('rush',0,2.4); near('power',0,2.2);
      if(this.tunnel){this.T+=dt*(.16+this.rush);busy=true}
      if(this.spinning){this.turn+=dt*(.5+this.rush*1.6);this.pose();busy=true}
      if(this.name||this.moving) busy=this.step(dt)||busy;
    }
    this.draw(); if(busy) this.wake();
  }
  /* Every square is on its own spring, so a new shape can take over at any moment */
  step(dt){
    const {P,V,G,K,A,N}=this, hit=this.power>.02&&this.hit, r2=.034, push=this.power*30; let most=0;
    for(let i=0;i<N;i++){
      const k=i*4, q=K[i], c=2*Math.sqrt(q)*.92; let ax=(G[k]-P[k])*q-V[k]*c, ay=(G[k+1]-P[k+1])*q-V[k+1]*c, az=(G[k+2]-P[k+2])*q-V[k+2]*c;
      if(hit){const dx=P[k]-hit[0],dy=P[k+1]-hit[1],d=dx*dx+dy*dy;if(d<r2){const f=1-d/r2,g=f*f*push*(.35+A[i]),l=Math.sqrt(d)+.02;ax+=dx/l*g+(A[i]-.5)*g;ay+=dy/l*g;az+=(A[i]-.3)*g*1.6}}
      V[k]+=ax*dt; V[k+1]+=ay*dt; V[k+2]+=az*dt; P[k]+=V[k]*dt; P[k+1]+=V[k+1]*dt; P[k+2]+=V[k+2]*dt; P[k+3]+=(G[k+3]-P[k+3])*Math.min(1,dt*(4+A[i]*9));
      const m=Math.abs(V[k])+Math.abs(V[k+1])+Math.abs(V[k+2])+Math.abs(G[k+3]-P[k+3]); if(m>most) most=m;
    }
    return this.moving=most>.006;
  }
  draw(){
    const {gl,D,W,H,box:b}=this, w=this.cv.width, h=this.cv.height; gl.viewport(0,0,w,h); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
    if(this.tunnel){
      const {p,u}=this.tun; gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER,this.bq); const a=gl.getAttribLocation(p,'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
      gl.uniform2f(u.C,(b.x+this.ry*W*.16)*D,h-(b.y-this.rx*H*.16)*D); gl.uniform1f(u.H,Math.max(W,H)*.56*D); gl.uniform1f(u.T,this.T); gl.uniform1f(u.cell,Math.round(6*D)); gl.uniform1f(u.flat_,this.flat); gl.uniform1f(u.amt,1); gl.uniform3fv(u.ink,this.dots); gl.drawArrays(gl.TRIANGLES,0,3);
    }
    if(!this.name) return;
    const cy=Math.cos(this.ry),sy=Math.sin(this.ry),cx=Math.cos(this.rx),sx=Math.sin(this.rx), far=2.6, d=b.d;
    const see=(x,y,z)=>{const X=x*cy+z*sy,Z=z*cy-x*sy,Y=y*cx-Z*sx,q=Z*cx+y*sx,s=far/(far-q);return[b.x+X*s*b.w,b.y+Y*s*b.w]};
    const hw=.5*(b.wide||1), hh=b.tall/2, c=[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1],[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1]].map(([i,j,k])=>see(i*hw,j*hh,k*d/2));
    const tri=[], quad=(i,j,k,l)=>tri.push(...c[i],...c[j],...c[k],...c[i],...c[k],...c[l]);
    quad(4,5,6,7);quad(0,1,5,4);quad(3,2,6,7);quad(0,3,7,4);quad(1,2,6,5);quad(0,1,2,3); const faces=tri.length/2;
    const line=(i,j)=>{const [x,y]=c[i],[X,Y]=c[j],l=Math.hypot(X-x,Y-y)||1,nx=(y-Y)/l*.5,ny=(X-x)/l*.5;tri.push(x+nx,y+ny,X+nx,Y+ny,X-nx,Y-ny,x+nx,y+ny,X-nx,Y-ny,x-nx,y-ny)};
    [[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7],[0,1],[1,2],[2,3],[3,0]].forEach(e=>line(...e));
    const F=this.fil; gl.useProgram(F.p); gl.bindBuffer(gl.ARRAY_BUFFER,this.bf); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(tri),gl.DYNAMIC_DRAW); const fp=gl.getAttribLocation(F.p,'p'); gl.enableVertexAttribArray(fp); gl.vertexAttribPointer(fp,2,gl.FLOAT,false,0,0);
    gl.uniform2f(F.u.R,W,H); gl.uniform4f(F.u.col,...this.paper,1); gl.drawArrays(gl.TRIANGLES,0,faces); gl.uniform4f(F.u.col,...this.ink,.34); gl.drawArrays(gl.TRIANGLES,faces,tri.length/2-faces);
    const S=this.pts; gl.useProgram(S.p); gl.bindBuffer(gl.ARRAY_BUFFER,this.bp); gl.bufferSubData(gl.ARRAY_BUFFER,0,this.P); const sp=gl.getAttribLocation(S.p,'p'); gl.enableVertexAttribArray(sp); gl.vertexAttribPointer(sp,4,gl.FLOAT,false,0,0);
    gl.uniform2f(S.u.R,W,H); gl.uniform2f(S.u.C,b.x,b.y); gl.uniform4f(S.u.rot,cy,sy,cx,sx); gl.uniform1f(S.u.W,b.w); gl.uniform1f(S.u.D,far); gl.uniform1f(S.u.cell,b.w/this.F.c*D); gl.uniform4f(S.u.col,...this.ink,1); gl.drawArrays(gl.POINTS,0,this.N);
    this.onbox&&this.onbox(c);
  }
}
window.Stage=Stage;

/* ---------- Wire shapes: the same solids as thin lines, turning on a small canvas ---------- */
window.Wire=class{
  constructor(cv,name,still){
    const seen=new Map(), pts=[], id=p=>{const k=p.map(n=>n.toFixed(3)).join();if(!seen.has(k)){seen.set(k,pts.length);pts.push(p)}return seen.get(k)}, edges=new Set();
    SOLIDS[name]().flat().forEach(f=>f.forEach((p,i)=>{const a=id(p),b=id(f[(i+1)%f.length]);edges.add(a<b?a+','+b:b+','+a)}));
    Object.assign(this,{cv,x:cv.getContext('2d'),pts,edges:[...edges].map(e=>e.split(',').map(Number)),a:.6,v:.5,want:.5,raf:0,on:false,still}); this.fit();
  }
  fit(){const D=this.D=Math.min(devicePixelRatio||1,2);this.w=this.cv.clientWidth;this.h=this.cv.clientHeight;this.cv.width=this.w*D;this.cv.height=this.h*D;this.ink=getComputedStyle(this.cv).color;this.draw()}
  run(on){this.on=on;if(on&&!this.raf&&!this.still){this.last=performance.now();this.raf=requestAnimationFrame(t=>this.frame(t))}}
  frame(t){this.raf=0;const dt=Math.min((t-this.last)/1000,.05);this.last=t;this.v+=(this.want-this.v)*(1-Math.exp(-dt*5));this.a+=dt*this.v;this.draw();if(this.on&&!document.hidden) this.run(true)}
  draw(){
    const {x,D,w,h,a}=this,c=Math.cos(a),s=Math.sin(a),p=Math.cos(-.42),q=Math.sin(-.42),k=Math.min(w,h)*1.25;
    const o=this.pts.map(([X,Y,Z])=>{const i=X*c+Z*s,z=Z*c-X*s,j=Y*p-z*q,l=z*p+Y*q,m=2.6/(2.6-l);return[w/2+i*m*k,h/2+j*m*k]});
    x.setTransform(D,0,0,D,0,0); x.clearRect(0,0,w,h); x.strokeStyle=this.ink; x.lineWidth=1; x.beginPath(); this.edges.forEach(([i,j])=>{x.moveTo(...o[i]);x.lineTo(...o[j])}); x.stroke();
  }
};
})();
