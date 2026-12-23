/* The front wall: thousands of square tiles that can turn over, with the name standing on them in blocks.
   Every letter throws a shadow in the color of one project. Plain WebGL 2, drawn only when something changes.
   World units are CSS pixels of the opening layout; z points at the viewer. */
function makeWall(canvas, palette){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance',failIfMajorPerformanceCaveat:true});
  if(!gl) return null;
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
  const PAL=palette.map(rgb).flat();

  const HEAD=`#version 300 es
precision highp float; precision highp int;
uniform vec4 view; uniform vec4 cam; uniform vec3 grid; uniform vec3 pal[6]; uniform float push;
vec3 letterColor(float i){return pal[int(mod(floor(i/6.),6.))];}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
`;
  const PROJECT=`
vec4 project(vec3 p){
  vec3 v=vec3((p.xy-cam.xy)*view.z,p.z*view.z); float a=cam.z,b=cam.w;
  v=vec3(v.x,v.y*cos(a)-v.z*sin(a),v.y*sin(a)+v.z*cos(a));
  v=vec3(v.x*cos(b)+v.z*sin(b),v.y,-v.x*sin(b)+v.z*cos(b)); v.z-=push;
  return vec4(2.*v.x/view.x,-2.*v.y/view.y,-v.z/view.w,1.-v.z/view.w);
}`;
  /* What is printed on the wall: a photo, the six stripes, or nothing */
  const PAGES=`
uniform sampler2D texA,texB; uniform vec4 rectA,rectB; uniform vec3 baseA,baseB; uniform vec3 look; uniform vec2 zoom; uniform float low[36];
vec3 photo(sampler2D t,vec4 r,vec3 base,float z,vec2 w){
  vec2 u=((w-r.xy)/r.zw-.5)/z+.5; vec3 c=texture(t,u).rgb; vec2 o=step(vec2(0.),u)*step(u,vec2(1.)); return mix(base,c,o.x*o.y);
}
vec3 stripes(vec2 w,vec3 base){
  vec2 c=floor((w-grid.xy)/grid.z); if(c.x<0.||c.x>35.) return base;
  return c.y<=low[int(c.x)]?letterColor(c.x):base;
}
vec3 pageA(vec2 w){vec3 p=photo(texA,rectA,baseA,zoom.x,w); if(look.x>1.5)p=baseA; else if(look.x>.5)p=stripes(w,baseA); return mix(p,baseA,look.z);}
vec3 pageB(vec2 w){return look.y>1.5?baseB:photo(texB,rectB,baseB,zoom.y,w);}
`;

  const TILE_V=HEAD+PROJECT+`
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 cell;
uniform vec4 wave; uniform vec2 axis; uniform float relief; uniform vec4 rip[4]; uniform vec4 ptr;
uniform sampler2D texA,texB; uniform vec4 rectA,rectB; uniform vec3 look; uniform vec2 lod;
uniform vec3 blockA,blockB;
out vec2 w,loc; out vec3 nn; flat out float face,block; flat out vec2 id;
const float TAU=6.2831853;
bool inside(vec3 b,vec2 c){float j=c.y-b.y; return b.z>.5&&j>=0.&&(c.x<b.x-2.*max(0.,3.-j)||b.x>30.&&j>=3.);}
vec3 turn(vec3 v,vec2 a,float t){vec3 k=vec3(a,0.); return v*cos(t)+cross(k,v)*sin(t)+k*dot(k,v)*(1.-cos(t));}
float light(sampler2D t,vec4 r,vec2 c,float l){vec2 u=(c-r.xy)/r.zw; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return 0.; return textureLod(t,u,l).r;}
void main(){
  float c=grid.z; vec2 mid=grid.xy+(cell+.5)*c;
  float late=distance(mid,wave.xy)/wave.z*.86+hash(cell)*.14;
  float f=clamp((wave.w*1.3-late)/.3,0.,1.); f=f*f*(3.-2.*f);
  float side=f<.5?0.:1.;
  bool blk=side<.5?inside(blockA,cell):inside(blockB,cell);
  /* bright parts of a photo stand up when the wall moves, or under the pointer */
  float near=ptr.w*exp(-dot(mid-ptr.xy,mid-ptr.xy)/(ptr.z*ptr.z));
  float up=near*c*(.9+1.5*hash(cell+7.));   // blocks rise under the pointer
  if(relief>.002&&!blk){
    float a=look.x<.5?light(texA,rectA,mid,lod.x)*(1.-look.z):0., b=look.y<.5?light(texB,rectB,mid,lod.y):0.;
    up+=(side<.5?a:b)*relief*1.5*c; up*=1.-smoothstep(0.,.12,f)*(1.-smoothstep(.88,1.,f));
  }
  float th=c*.12; vec3 o=vec3(p.xy*c,p.z>-.5?up:-th), v=turn(o,axis,TAU*f), m=turn(n,axis,TAU*f);
  float lift=sin(f*3.1415927)*c*.95; bool rest=(f<=0.||f>=1.)&&up<.05;
  for(int i=0;i<4;i++) if(rip[i].w>0.){
    vec2 d=mid-rip[i].xy; float l=length(d)+.001, g=clamp((rip[i].z-l)/(c*7.),0.,1.); g=g*g*(3.-2.*g);
    if(g>0.&&g<1.){rest=false; vec2 a=vec2(-d.y,d.x)/l; v=turn(v,a,-TAU*g); m=turn(m,a,-TAU*g); lift+=sin(g*3.1415927)*c*1.5;}
  }
  /* tiles at rest share exact corners, so no seams open between them */
  vec3 q=vec3(grid.xy+(cell+p.xy+.5)*c+(v.xy-p.xy*c),v.z+lift);
  gl_Position=rest&&n.z<.5?vec4(2.,2.,2.,1.):project(q); w=grid.xy+(cell+p.xy+.5)*c; loc=p.xy; nn=m; id=cell; block=blk?1.:0.;
  face=n.z>.5?side:n.z<-.5?2.:3.;
}`;
  const TILE_F=HEAD+PAGES+`
in vec2 w,loc; in vec3 nn; flat in float face,block; flat in vec2 id;
uniform vec4 back; uniform vec4 edge; uniform vec3 inkA,inkB; uniform vec3 sun; uniform float seam;
out vec4 o;
void main(){
  vec3 c; vec3 a=pageA(w), b=pageB(w);
  if(face<.5) c=block>.5?inkA:a; else if(face<1.5) c=block>.5?inkB:b;
  else if(face<2.5) c=back.a>.5?letterColor(id.x+720.):back.rgb;
  else c=edge.a>.5?letterColor(id.x+720.):edge.rgb;
  if(face<2.5){
    vec2 e=(.5-abs(loc))*grid.z*view.z; float l=1.-smoothstep(.2,1.3,min(e.x,e.y));
    c=mix(c,dot(c,vec3(.33))>.3?c*.86:c+.09,l*seam);
  }
  vec3 m=normalize(nn);
  if(face>2.5) c*=.62+.38*max(0.,dot(m,normalize(vec3(sun.xy,.4))));
  else{float k=dot(m,sun)/sun.z; c*=clamp(mix(1.,k,.75),.3,1.12); vec3 h=normalize(sun+vec3(0.,0.,1.)); float g=pow(max(dot(m,h),0.),60.), g0=pow(max(h.z,0.),60.); c+=max(g-g0,0.)*.4;}
  o=vec4(c,1.);
}`;

  /* The name, one block per square of the letter */
  const RISE=`
uniform float rise; uniform float ext[6];
float up(vec2 c){float t=clamp(rise*1.7-hash(c)*.7,0.,1.); return 1.-pow(1.-t,3.);}
`;
  const CUBE_V=HEAD+PROJECT+RISE+`
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 cell; uniform float tallness;
out vec3 nn; out vec2 loc; flat out float k;
void main(){
  float c=grid.z, u=up(cell.xy); int i=int(cell.z); float h=tallness*u*(1.+ext[i]*1.3); vec2 s=p.xy*smoothstep(0.,.25,u);
  gl_Position=u<=.001?vec4(2.,2.,2.,1.):project(vec3(grid.xy+(cell.xy+.5+s)*c,p.z>-.5?h:0.)); nn=n; loc=p.xy; k=cell.z;
}`;
  const CUBE_F=HEAD+`
in vec3 nn; in vec2 loc; flat in float k; out vec4 o;
void main(){
  int i=int(k); vec3 c=pal[i];
  if(nn.z>.5){vec2 e=(.5-abs(loc))*grid.z*view.z; float l=1.-smoothstep(.4,1.6,min(e.x,e.y)); o=vec4(mix(vec3(0.),vec3(.17),l),1.);}
  else o=vec4(c*(nn.y<-.5?1.:nn.y>.5?.45:.72),1.);
}`;
  /* Shadows are geometry too: each square swept away from a light at the foot of the wall */
  const SHADE_V=HEAD+PROJECT+RISE+`
layout(location=0) in vec3 q; layout(location=2) in vec3 cell; uniform vec4 lamp; // x, spread, length, tip
out vec2 w; flat out float k; out float t;
void main(){
  float c=grid.z, u=up(cell.xy); int i=int(cell.z); float a=q.x>1.5?(grid.x+(cell.x+.5)*c>lamp.x?1.:0.):q.x;
  w=grid.xy+(cell.xy+vec2(a,q.y))*c; float far=u*(1.+ext[i]*lamp.w);
  w+=q.z*vec2((w.x-lamp.x)*lamp.y,-lamp.z)*far; k=cell.z; t=(grid.y+(cell.y)*c-w.y)/max(lamp.z,1.);
  gl_Position=project(vec3(w,.2));
}`;
  const SHADE_F=HEAD+PAGES+`
in vec2 w; flat in float k; in float t; out vec4 o;
void main(){vec3 a=pageA(w); o=vec4(pal[int(k)]*mix(vec3(1.),a,.92),1.);}`;

  let prog={}, vao={}, count={tile:0,cube:0}, buf={}, made=[], dead=false;
  function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(s));return s}
  function build(v,f){
    const p=gl.createProgram(); gl.attachShader(p,shader(gl.VERTEX_SHADER,v)); gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f)); gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u={}; for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;i<n;i++){const a=gl.getActiveUniform(p,i), name=a.name.replace('[0]','');u[name]={at:gl.getUniformLocation(p,a.name),type:a.type}}
    return {p,u};
  }
  const SET={[gl.FLOAT]:'uniform1fv',[gl.FLOAT_VEC2]:'uniform2fv',[gl.FLOAT_VEC3]:'uniform3fv',[gl.FLOAT_VEC4]:'uniform4fv'};
  function put(pr,vals){for(const k in vals){const u=pr.u[k]; if(!u||vals[k]==null) continue; if(u.type===gl.SAMPLER_2D) gl.uniform1i(u.at,vals[k]); else gl[SET[u.type]](u.at,typeof vals[k]==='number'?[vals[k]]:vals[k])}}
  function box(){ // unit box: x and y -.5 to .5, z -1 to 0
    const v=[], idx=[], F=[[[0,0,1],[[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]]],[[0,0,-1],[[-1,-1,-2],[-1,1,-2],[1,1,-2],[1,-1,-2]]],[[1,0,0],[[1,-1,0],[1,-1,-2],[1,1,-2],[1,1,0]]],[[-1,0,0],[[-1,-1,0],[-1,1,0],[-1,1,-2],[-1,-1,-2]]],[[0,1,0],[[-1,1,0],[1,1,0],[1,1,-2],[-1,1,-2]]],[[0,-1,0],[[-1,-1,0],[-1,-1,-2],[1,-1,-2],[1,-1,0]]]];
    F.forEach(([n,c],i)=>{c.forEach(a=>v.push(a[0]/2,a[1]/2,a[2]/2,...n)); idx.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});
    return [new Float32Array(v),new Uint16Array(idx)];
  }
  function init(){
    prog={tile:build(TILE_V,TILE_F),cube:build(CUBE_V,CUBE_F),shade:build(SHADE_V,SHADE_F)};
    const [v,i]=box(), vb=gl.createBuffer(), ib=gl.createBuffer(); buf={tile:gl.createBuffer(),cube:gl.createBuffer(),sweep:gl.createBuffer()};
    gl.bindBuffer(gl.ARRAY_BUFFER,vb); gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
    for(const k of ['tile','cube']){
      vao[k]=gl.createVertexArray(); gl.bindVertexArray(vao[k]); gl.bindBuffer(gl.ARRAY_BUFFER,vb);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib); if(k==='tile') gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,i,gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER,buf[k]); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2,k==='tile'?2:3,gl.FLOAT,false,0,0); gl.vertexAttribDivisor(2,1);
    }
    /* sweep of one square: its top edge, its outer side edge, and the far end */
    const quad=(a,b,c,d)=>[...a,...b,...c,...a,...c,...d];
    const s=new Float32Array([...quad([0,0,0],[1,0,0],[1,0,1],[0,0,1]),...quad([2,0,0],[2,1,0],[2,1,1],[2,0,1]),...quad([0,0,1],[1,0,1],[1,1,1],[0,1,1])]);
    vao.shade=gl.createVertexArray(); gl.bindVertexArray(vao.shade); gl.bindBuffer(gl.ARRAY_BUFFER,buf.sweep); gl.bufferData(gl.ARRAY_BUFFER,s,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,buf.cube); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2,3,gl.FLOAT,false,0,0); gl.vertexAttribDivisor(2,1);
    gl.bindVertexArray(null); gl.enable(gl.CULL_FACE); gl.frontFace(gl.CW); gl.depthFunc(gl.LEQUAL);
    blank=texture(null);
  }
  let blank=null;
  function texture(src){
    const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t);
    if(src){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D)}
    else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,src?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    return t;
  }
  init();

  let L=null, scale=1;
  const api={
    rgb,
    /* L: {W,H,c,x0,y0, span:[x0,y0,x1,y1] in world pixels, cells:[[i,j,letter]], low:[36]} */
    layout(l){
      L=l; const c=l.c, [x0,y0,x1,y1]=l.span, i0=Math.floor((x0-l.x0)/c), i1=Math.ceil((x1-l.x0)/c), j0=Math.floor((y0-l.y0)/c), j1=Math.ceil((y1-l.y0)/c), t=new Float32Array((i1-i0)*(j1-j0)*2); let n=0;
      for(let j=j0;j<j1;j++) for(let i=i0;i<i1;i++){t[n++]=i;t[n++]=j}
      count={tile:n/2,cube:l.cells.length};
      gl.bindBuffer(gl.ARRAY_BUFFER,buf.tile); gl.bufferData(gl.ARRAY_BUFFER,t,gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER,buf.cube); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(l.cells.flat()),gl.STATIC_DRAW);
      api.quality(scale);
    },
    quality(s){
      scale=s; const d=Math.min(devicePixelRatio||1,2,Math.sqrt(4.6e6/(L.W*L.H)))*s, w=Math.round(L.W*d), h=Math.round(L.H*d);
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    },
    /* A printed page: draws a picture into the rectangle the camera will frame */
    page(rect,paint,base,px){
      const r=Math.min(1,px/Math.max(rect[2],rect[3])*1), c=document.createElement('canvas'); c.width=Math.max(1,Math.round(rect[2]*r)); c.height=Math.max(1,Math.round(rect[3]*r));
      const g=c.getContext('2d'); g.scale(r,r); g.imageSmoothingQuality='high'; paint(g,rect[2],rect[3]);
      const t=texture(c), p={tex:t,rect,base:rgb(base),kind:0,lod:Math.log2(Math.max(1,L.c*r))}; made.push(t); return p;
    },
    solid:base=>({tex:null,rect:[0,0,1,1],base:rgb(base),kind:2,lod:0}),
    stripes:base=>({tex:null,rect:[0,0,1,1],base:rgb(base),kind:1,lod:0}),
    forget(){made.forEach(t=>gl.deleteTexture(t));made=[]},
    draw(s){
      if(!L||dead||gl.isContextLost()) return;
      gl.viewport(0,0,canvas.width,canvas.height); gl.clearColor(...s.floor,1); gl.enable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const A=s.A,B=s.B||A, off=[0,0,0];
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,A.tex||blank); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,B.tex||blank);
      const common={view:[L.W,L.H,s.k,s.d],cam:[s.cx,s.cy,s.rx,s.ry],push:s.push||0,grid:[L.x0,L.y0,L.c],pal:PAL,
        texA:0,texB:1,rectA:A.rect,rectB:B.rect,baseA:A.base,baseB:B.base,look:[A.kind,B.kind,s.fade||0],zoom:[s.zoomA||1,s.zoomB||1],low:L.low,lod:[A.lod,B.lod],rise:s.rise,ext:s.ext};
      const rip=[]; for(let i=0;i<4;i++) rip.push(...(s.ripples[i]||[0,0,0,0]));
      let p=prog.tile; gl.useProgram(p.p); put(p,common);
      put(p,{wave:[s.ox,s.oy,s.far||1,s.m||0],axis:s.axis||[0,1],relief:s.relief||0,rip,ptr:s.ptr,blockA:A.block||off,blockB:B.block||off,inkA:A.ink||off,inkB:B.ink||off,back:s.back?[...s.back,0]:[0,0,0,1],edge:s.edge?[...s.edge,0]:[0,0,0,1],sun:s.sun,seam:s.seam});
      gl.bindVertexArray(vao.tile); gl.drawElementsInstanced(gl.TRIANGLES,36,gl.UNSIGNED_SHORT,0,count.tile);
      if(s.rise>0){
        if(s.len>0){
          p=prog.shade; gl.useProgram(p.p); put(p,common); if(s.under) put(p,{texA:1,rectA:B.rect,baseA:B.base,look:[B.kind,B.kind,0],zoom:[1,1]}); put(p,{lamp:[s.lx,s.fan,s.len,s.reach||0]});
          gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.bindVertexArray(vao.shade); gl.drawArraysInstanced(gl.TRIANGLES,0,18,count.cube); gl.enable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST);
        }
        p=prog.cube; gl.useProgram(p.p); put(p,common); put(p,{tallness:s.tall}); gl.bindVertexArray(vao.cube); gl.drawElementsInstanced(gl.TRIANGLES,36,gl.UNSIGNED_SHORT,0,count.cube);
      }
      gl.bindVertexArray(null);
    },
    onback:null
  };
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true});
  canvas.addEventListener('webglcontextrestored',()=>{dead=false;made=[];init();if(api.onback)api.onback()});
  return api;
}
