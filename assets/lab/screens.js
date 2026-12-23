/* What the monitors show. Every line and number comes from data.js. Each screen redraws a few times a second. */
import {THREE,clamp,mix} from './kit.js';
import {data,live} from '../os/core.js';
const C='#7fe9f6',W='#e6f8fb',S='#a9d6dd',G='rgba(127,233,246,',F='"Saira Condensed","Arial Narrow",sans-serif',MONO='"JetBrains Mono",ui-monospace,monospace';
const face=new Image();face.src=new URL('../../media/logesh.webp',import.meta.url).href;
export const clock=()=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(new Date());
const today=()=>{const d=new Date(),y=d.getFullYear();return y+(d-new Date(y,0,1))/31557600000};
function pen(x,w,h){
  const o={x,w,h,
    text(s,a,b,size=20,col=W,{font=F,weight=500,align='left',sp=0,max}={}){x.fillStyle=col;x.font=`${weight} ${size}px ${font}`;x.textAlign=align;x.textBaseline='alphabetic';try{x.letterSpacing=sp+'px'}catch{}x.fillText(s,a,b,max)},
    wrap(s,a,b,wid,size,lh,col=W,opt={}){x.font=`${opt.weight||400} ${size}px ${opt.font||F}`;let l='';for(const q of s.split(' ')){if(x.measureText(l+q).width>wid){o.text(l,a,b,size,col,{weight:400,...opt});b+=lh;l=''}l+=q+' '}o.text(l,a,b,size,col,{weight:400,...opt});return b+lh},
    line(a,b,c,d,al=.35,lw=1.2){x.strokeStyle=G+al+')';x.lineWidth=lw;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()},
    box(a,b,c,d,al=.3,fill=0){x.strokeStyle=G+al+')';x.lineWidth=1.2;if(fill){x.fillStyle=G+fill+')';x.fillRect(a,b,c,d)}x.strokeRect(a,b,c,d)},
    fill(a,b,c,d,col){x.fillStyle=col;x.fillRect(a,b,c,d)},
    arc(a,b,r,s=0,e=Math.PI*2,al=.6,lw=2){x.strokeStyle=typeof al==='string'?al:G+al+')';x.lineWidth=lw;x.beginPath();x.arc(a,b,r,s,e);x.stroke()}};
  return o}
function base(p,title,file){const {x,w,h}=p;x.clearRect(0,0,w,h);
  const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(5,24,31,.86)');g.addColorStop(1,'rgba(3,12,17,.8)');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(127,233,246,.055)';x.lineWidth=1;x.beginPath();for(let i=0;i<w;i+=32){x.moveTo(i,0);x.lineTo(i,h)}for(let i=0;i<h;i+=32){x.moveTo(0,i);x.lineTo(w,i)}x.stroke();
  p.fill(0,0,w,44,G+'.12)');p.text(title,24,31,24,W,{weight:600,sp:1});p.text(file,w-24,30,19,C,{align:'right',sp:1})}
const draw={
  identity(p,t){const {w,h,x}=p;base(p,data.name,'IDENTITY.EXE');
    p.box(24,68,300,400,.35);
    if(face.complete&&face.naturalWidth){const s=Math.max(296/face.naturalWidth,396/face.naturalHeight),a=face.naturalWidth*s,b=face.naturalHeight*s;x.save();x.beginPath();x.rect(26,70,296,396);x.clip();x.drawImage(face,26+(296-a)/2,70+(396-b),a,b);x.restore()}
    const y=70+((t*46)%396);p.fill(26,y,296,2,G+'.55)');for(const [a,b] of [[24,68],[324,68],[24,468],[324,468]]){p.line(a-8,b,a+8,b,.9,2);p.line(a,b-8,a,b+8,.9,2)}
    p.text(data.role,356,112,40,W,{weight:600});let b=p.wrap(data.about,356,156,w-392,27,34,'#b9dde3');
    b+=14;for(const c of data.creed){p.text(c,356,b,24,C);b+=31}
    b+=10;p.line(356,b,w-24,b);data.counts.forEach(([n,l],i)=>{p.text(n,356+i*170,b+66,60);p.text(l,356+i*170,b+94,20,C)});
    p.box(726,b+18,w-750,84,.3,.05);p.text('Your local time',742,b+46,18,C);p.text(clock(),742,b+86,38);
    p.line(24,h-104,w-24,h-104,.25);for(let i=0;i<120;i++){const v=Math.abs(Math.sin(i*.31+t*1.4)*Math.sin(i*.07-t*.6));p.fill(24+i*8.15,h-40-v*46,4,v*46+3,G+(.2+v*.45)+')')}},
  career(p,t){const {w,h}=p,now=today();base(p,'Experience and education','CAREER.EXE');const X=y=>40+(y-2014)/14*(w-80);
    for(let y=2014;y<=2027;y++){p.line(X(y),84,X(y),h-52,y%2?.08:.18);p.text(y,X(y)+4,h-28,17,C)}
    const seg=(a,b,y,H,l,s,hot)=>{const x0=X(a),x1=X(b);p.fill(x0,y,x1-x0,H,G+(hot?'.3)':'.13)'));p.fill(x0,y,4,H,C);const left=x1-x0<290&&x0>w*.55,o={align:left?'right':'left'},q=left?x0-12:x0+16;p.text(l,q,y+H/2-3,25,W,{weight:600,...o});p.text(s,q,y+H/2+23,19,S,o)};
    data.career.forEach((c,i)=>seg(+c.from_,c.to==='present'?now:+c.to+.97,96+i*78,62,c.place,c.role+', '+c.from_+' to '+c.to,i===2));p.line(24,340,w-24,340,.4);
    [...data.education].reverse().forEach((e,i)=>seg(+e[1],+e[2]+.97,356+i*66,54,e[0].split(',')[0],e[1]+' to '+e[2],i===2));
    const s=X(2014)+((t*.09)%1)*(X(now)-X(2014));p.line(s,84,s,h-52,.55,2);p.line(X(now),84,X(now),h-52,.9,1.5);p.text('today',X(now)-6,80,17,W,{align:'right'})},
  analytics(p,t){const {w}=p,r=data.projects.find(q=>q.id==='retainiq'),m=r.layers.find(l=>l.name==='Model');base(p,'Churn study, 7,500 synthetic customers','ANALYTICS.EXE');
    p.text('Share who left, by group',28,82,22,C);
    r.looks.forEach(([l],i)=>{const v=parseInt(l),y=98+i*58,k=clamp(t*.6-i*.15);p.text(l.replace(/^\d+% /,''),28,y+24,24);p.fill(210,y+4,330,26,G+'.09)');p.fill(210,y+4,330*v/45*k,26,i?G+'.45)':C);p.text(v+'%',210+330*v/45*k+10,y+25,24,W,{weight:600})});
    p.text('27% left overall',28,352,20,S);p.line(210+330*27/45,96,210+330*27/45,332,.8,1.5);
    p.text('Model score, ROC-AUC',620,82,22,C);m.facts.forEach(([l,v],i)=>{const y=98+i*72;p.text(l,620,y+22,24);p.text(v,w-28,y+22,26,W,{weight:600,align:'right'});p.fill(620,y+34,w-648,8,G+'.1)');p.fill(620,y+34,(w-648)*(v-.5)/.5*clamp(t*.6-i*.2),8,i?G+'.45)':C)});p.text('0.5 is a coin toss, 1 is perfect',620,336,19,S);
    p.line(24,376,w-24,376,.4);p.text('DropAgent, how a product is scored',28,412,22,C);
    const L=data.projects.find(q=>q.id==='dropagent').looks;let a=28;L.forEach(([l],i)=>{const v=parseInt(l),n=(w-56)*v/100;p.fill(a,430,n-5,70,i?G+(.3-i*.05)+')':G+'.62)');p.text(l.split(' ')[0],a+14,476,34,i?W:'#032027',{weight:600});p.text(l.split(' ').slice(1).join(' '),a+4,528,22);a+=n});p.text('Weights in the public code',28,570,19,S)},
  skills(p,t){const {w,x}=p;base(p,'Skills','SKILLS.EXE');const cx=250,cy=330,cur=Math.floor(t/3.2)%5;let n=0;
    data.skills.forEach((g,i)=>{const a0=-Math.PI/2+i/5*Math.PI*2+.04,a1=-Math.PI/2+(i+1)/5*Math.PI*2-.04,on=i===cur;p.arc(cx,cy,104,a0,a1,on?C:.35,on?14:8);
      g[1].forEach((s,k)=>{const a=mix(a0,a1,(k+.5)/4),R=134+(on?66:40),c=Math.cos(a),q=Math.sin(a);p.line(cx+c*116,cy+q*116,cx+c*R,cy+q*R,on?.9:.35,on?2.4:1.4);p.arc(cx+c*(R+5),cy+q*(R+5),4,0,7,on?C:.4,2);n++})});
    p.arc(cx,cy,226,t*.12,t*.12+2.2,.5,2);p.arc(cx,cy,226,t*.12+3.1,t*.12+4.6,.25,2);p.arc(cx,cy,78,-t*.2,-t*.2+4.6,.3,1.5);p.text(n,cx,cy+14,64,W,{align:'center'});p.text('skills',cx,cy+42,22,C,{align:'center'});
    data.skills.forEach((g,i)=>{const y=74+i*102,on=i===cur;if(on)p.fill(520,y,w-544,92,G+'.13)');p.fill(520,y,4,92,on?C:G+'.3)');p.text(g[0],540,y+32,27,W,{weight:600});p.wrap(g[1].join(', '),540,y+60,w-580,21,24,on?'#d3f1f5':'#9cc7ce')})},
  terminal(p,t){const {w,h}=p;p.fill(0,0,w,h,'#02090c');p.fill(0,0,w,40,G+'.12)');p.text('TERMINAL.EXE',20,28,22,W,{weight:600,sp:1});
    const L=live.term.length?live.term.slice(-14):['logesh@lab:~$ whoami',data.name+'. '+data.role+'.','logesh@lab:~$ projects',...data.projects.map((q,i)=>`  ${i+1}  ${q.name}`),'logesh@lab:~$ help'],k=live.term.length?99:Math.floor(t*2.2)%(L.length+8);
    L.slice(0,k+1).forEach((s,i)=>p.text(s.slice(0,74),24,78+i*31,20,s.includes('$')?W:C,{font:MONO,weight:400}));if(t%1<.55)p.fill(24,64+Math.min(L.length,k+1)*31,12,22,C)},
  status(p,t){base(p,'Laboratory status',clock());const u=Math.floor((performance.now()-live.started)/1000),rows=[['Frames per second',live.fps||'measuring'],['Graphics',live.mode],['Assistant',live.state],['Projects online',data.projects.length],['On this visit',`${u/60|0} min ${u%60} s`]];
    rows.forEach(([a,b],i)=>{const y=100+i*62;p.text(a,28,y,25,S);p.text(String(b),500,y,30,W,{align:'right',weight:600});p.line(28,y+18,500,y+18,.2)});
    const cx=740,cy=290;for(let i=0;i<4;i++){const a=t*(i%2?-.3:.24)+i;p.arc(cx,cy,60+i*36,a,a+3.6-i*.4,.7-i*.13,i===1?8:2)}for(let i=0;i<60;i++){const a=i/60*Math.PI*2,c=Math.cos(a),s=Math.sin(a),r=i%5?198:206;p.line(cx+c*192,cy+s*192,cx+c*r,cy+s*r,.5)}p.text(live.fps||'--',cx,cy+18,56,W,{align:'center'})},
  contact(p,t){const {w,h}=p;base(p,'Communication terminal','CONTACT.EXE');p.text('Get in touch',28,126,54,W,{weight:600});p.text(data.open,28,166,27,C);p.box(28,196,w-56,70,.5,.07);p.text(data.email,48,241,31);
    data.links.forEach(([n,u],i)=>{const y=316+i*52;p.text(n,28,y,27,W,{weight:600});p.text(u.replace(/https:\/\/(www\.)?/,''),200,y,24,S);p.line(28,y+16,w-28,y+16,.2)});
    for(let i=0;i<116;i++){const v=Math.abs(Math.sin(i*.22+t*2.2)*Math.cos(i*.05+t))*Math.exp(-Math.pow((i-58)/34,2));p.fill(28+i*7.8,h-46-v*34,4,v*68+2,G+(.25+v*.7)+')')}},
  archive(p,t){const {w}=p;base(p,'Project archive','PROJECTS.EXE');const cur=Math.floor(t/2.6)%6;data.projects.forEach((q,i)=>{const y=62+i*78,on=i===cur;if(on)p.fill(20,y,w-40,70,G+'.15)');p.fill(20,y,4,70,on?C:G+'.25)');p.text(q.name,42,y+44,32,W,{weight:600});p.text(q.line,240,y+42,21,on?'#d3f1f5':'#8fb9c0',{max:w-280})})}
};
export function screens(){const list=Object.keys(draw),out={},pens={},T={};let i=0;
  for(const k of list){const glass=['identity','career','analytics','skills'].includes(k),c=document.createElement('canvas');c.width=glass?1024:960;c.height=glass?608:540;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;out[k]=t;pens[k]=pen(c.getContext('2d'),c.width,c.height)}
  const one=(k,now)=>{T[k]??=now;pens[k].x.save();draw[k](pens[k],now-T[k]);pens[k].x.restore();out[k].needsUpdate=true};
  return {tex:out,restart(k,now){T[k]=now},all(now){list.forEach(k=>one(k,now))},next(now){i=(i+1)%list.length;one(list[i],now)}}}
