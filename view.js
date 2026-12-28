'use strict';
/* Графичният двигател от демото, захранен с истински данни от OpenStreetMap. */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const PAL={
night:{sky0:'#02050d',sky1:'#153058',ground:'#08101d',f0:'#0a1524',f1:'#0c1a27',f2:'#0d1530',road:'#1b2a46',edge:'#4a648f',side:'#152238',water:'#0b3a66',bTop:'#1c2c4b',bL:'#14213a',bR:'#0f1a2e',bEdge:'#3b5c94',tree:'#0f2b34',tree2:'#14414a',label:'#9db8e6',win:'#6fdcff',car:'#d7e6ff'},
day:{sky0:'#8fc3ff',sky1:'#e8f3ff',ground:'#dfe8ee',f0:'#d3e6d6',f1:'#e8e9da',f2:'#d8e2f0',road:'#ffffff',edge:'#9aabc4',side:'#f8fafc',water:'#8fcaf5',bTop:'#f7f9fd',bL:'#cbd6e8',bR:'#b7c4da',bEdge:'#93a5c4',tree:'#7fb996',tree2:'#9bd0ab',label:'#31496f',win:'#7d93b8',car:'#2a3b5c'}};
const C={};let mix=0,lastMix=-1;
function palette(){if(mix===lastMix)return;lastMix=mix;for(const k in PAL.night){const a=hex(PAL.night[k]),b=hex(PAL.day[k]);C[k]=`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*mix)).join()})`}}

const cv=$('#view'),g=cv.getContext('2d');let W,H,F;
function resize(){const d=Math.min(devicePixelRatio||1,1.6);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);F=Math.max(H,W*.8)*.9}
addEventListener('resize',resize);resize();
const cam={x:0,z:0,h:0,pitch:.34,y:52,back:82,cy:.46,sin:0,cos:1,sp:0,cp:1,yaw:0};
const VIEWS={'3d':{pitch:.34,y:52,back:82,cy:.46},'2d':{pitch:1.45,y:470,back:35,cy:.54},over:{pitch:1.5,y:2600,back:0,cy:.5},intro:{pitch:.22,y:34,back:90,cy:.4}};
const NEAR=4;
function tc(x,y,z){const dx=x-cam.x,dz=z-cam.z,r=dx*cam.cos-dz*cam.sin,f=dx*cam.sin+dz*cam.cos,u=y-cam.y;return[r,u*cam.cp+f*cam.sp,f*cam.cp-u*cam.sp]}
const pr=c=>[W/2+F*c[0]/c[2],H*cam.cy-F*c[1]/c[2]];
function poly(pts,fill,stroke,lw){ // pts: [x,y,z]
 let c=pts.map(p=>tc(p[0],p[1],p[2])),o=[];
 for(let i=0;i<c.length;i++){const a=c[i],b=c[(i+1)%c.length],ai=a[2]>NEAR,bi=b[2]>NEAR;if(ai)o.push(a);if(ai!==bi){const t=(NEAR-a[2])/(b[2]-a[2]);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,NEAR])}}
 if(o.length<3)return;g.beginPath();o.forEach((p,i)=>{const[x,y]=pr(p);i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();
 if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||1;g.stroke()}}
const flat=(q,y)=>q.map(p=>[p[0],y,p[1]]);
function strip(a,b,d,w,y,fill,step){step=step||14;let prev=null;const list=[];for(let s=a;;s+=step){const e=Math.min(s,b),p=at(e),c=Math.cos(p.h),n=Math.sin(p.h);
 const L=[p.x+c*(d-w),y,p.z-n*(d-w)],R=[p.x+c*(d+w),y,p.z-n*(d+w)];if(prev)list.push([prev[0],L,R,prev[1]]);prev=[L,R];if(e>=b)break}
 if(!list.length)return;for(let i=list.length-1;i>=0;i--)poly(list[i],fill,fill,.6)}
function box(x,z,h,w,l,y0,y1,top,side,side2,edge){
 const q=quad(x,z,h,w,l);const faces=[];
 for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
  if((mx-x)*(cam.x-mx)+(mz-z)*(cam.z-mz)>0)faces.push({a,b,d:(mx-cam.x)**2+(mz-cam.z)**2,i})}
 faces.sort((p,q)=>q.d-p.d);
 for(const f of faces)poly([[f.a[0],y0,f.a[1]],[f.b[0],y0,f.b[1]],[f.b[0],y1,f.b[1]],[f.a[0],y1,f.a[1]]],f.i%2?side:side2,edge,.7);
 poly(q.map(p=>[p[0],y1,p[1]]),top,edge,.8)}
function vehicle(s,d,truck,colors,dir,k){
 const p=at(s),h=p.h+(dir<0?Math.PI:0),[x,z]=off(s,d);const pos=(ds)=>{const q=at(s+ds*dir),c=Math.cos(q.h),n=Math.sin(q.h);return[q.x+c*d,q.z-n*d,q.h+(dir<0?Math.PI:0)]};
 poly(flat(quad(x,z,h,2.3*k,(truck?9:3.8)*k),.3),'rgba(0,0,0,.3)');
 if(truck){const t=pos(-3.6*k),c=pos(5.6*k);
  box(t[0],t[1],t[2],1.7*k,6*k,1.4*k,5.2*k,colors[0],colors[1],colors[2],colors[3]);
  box(c[0],c[1],c[2],1.7*k,2*k,.8*k,4.4*k,colors[4],colors[1],colors[2],colors[3]);}
 else{box(x,z,h,1.8*k,3.6*k,.5*k,1.8*k,colors[0],colors[1],colors[2],colors[3]);
  const c=pos(-.4*k);box(c[0],c[1],c[2],1.45*k,1.8*k,1.8*k,3*k,colors[4],'#1d3356','#152744',colors[3])}
 /* стопове */
 for(const sx of[-1,1]){const b=pos((truck?-9.7:-3.7)*k),c=Math.cos(b[2]),n=Math.sin(b[2]),u=sx*1.2*k;const lx=b[0]+c*u,lz=b[1]-n*u;
  if((x-cam.x)*Math.sin(h)+(z-cam.z)*Math.cos(h)>0)poly([[lx-c*.4*k,1.7*k,lz+n*.4*k],[lx+c*.4*k,1.7*k,lz-n*.4*k],[lx+c*.4*k,2.2*k,lz-n*.4*k],[lx-c*.4*k,2.2*k,lz+n*.4*k]],'#ff4566')}}
const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};

function glow(x,z,r){const c=tc(x,.5,z);if(c[2]<NEAR)return;const[px,py]=pr(c),pr_=F*r/c[2];const gr=g.createRadialGradient(px,py,0,px,py,pr_);gr.addColorStop(0,'rgba(85,220,255,.55)');gr.addColorStop(1,'rgba(85,220,255,0)');g.fillStyle=gr;g.beginPath();g.ellipse(px,py,pr_,pr_*.65,0,0,7);g.fill()}

function quad(cx,cz,h,w,l){const c=Math.cos(h),s=Math.sin(h);return[[-w,-l],[w,-l],[w,l],[-w,l]].map(([u,v])=>[cx+u*c+v*s,cz-u*s+v*c])}
const icache={};function ICON(n){if(!icache[n]){const p=new Path2D();const doc=new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${I[n]}</svg>`,'image/svg+xml');for(const e of doc.documentElement.children){if(e.tagName==='path')p.addPath(new Path2D(e.getAttribute('d')));else{const a=k=>+e.getAttribute(k);const q=new Path2D();q.arc(a('cx'),a('cy'),a('r'),0,7);p.addPath(q)}}icache[n]=p}return icache[n]}
/* ---------- свят в метри ---------- */
const DEG=Math.PI/180,ER=6371000;let org=null,kx=1;
const loc=p=>[(p[0]-org[0])*DEG*ER*kx,(p[1]-org[1])*DEG*ER];
const W3={roads:[],builds:[],trees:[],water:[],green:[],labels:[],at:null,time:0};
let RL=null,RLfor=null;
function setOrigin(p){org=p.slice();kx=Math.cos(p[1]*DEG);W3.at=null;RLfor=null}
function at(s){if(!RL)return{x:0,z:0,h:0};const c=RL.cum,P=RL.pts;s=Math.max(0,Math.min(s,RL.total-.01));let a=0,b=c.length-1;while(b-a>1){const m=(a+b)>>1;c[m]<=s?a=m:b=m}
 const f=(s-c[a])/((c[b]-c[a])||1),p=P[a],q=P[b]||p;return{x:p[0]+(q[0]-p[0])*f,z:p[1]+(q[1]-p[1])*f,h:Math.atan2(q[0]-p[0],q[1]-p[1])}}
const off=(s,d)=>{const p=at(s);return[p.x+Math.cos(p.h)*d,p.z-Math.sin(p.h)*d]};
const WIDTH={motorway:10,trunk:9,primary:8,secondary:7,tertiary:6,minor:4.5,service:2.6,track:2};
const hash=(x,y)=>{const v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v)};
function inside(p,r){let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){if((r[i][1]>p[1])!==(r[j][1]>p[1])&&p[0]<(r[j][0]-r[i][0])*(p[1]-r[i][1])/(r[j][1]-r[i][1])+r[i][0])c=!c}return c}
/* чете заредените векторни плочки около позицията */
function harvest(center){
 const layer=(map.getStyle&&map.getStyle()||{}).layers;if(!layer)return;const src=(layer.find(l=>l['source-layer']==='building'||l['source-layer']==='transportation')||{}).source;if(!src)return;
 const q=n=>{try{return map.querySourceFeatures(src,{sourceLayer:n})}catch(e){return[]}};
 const c=loc(center),R=650,near=p=>Math.abs(p[0]-c[0])<R&&Math.abs(p[1]-c[1])<R,seen=new Set();
 const lines=g=>g.type==='LineString'?[g.coordinates]:g.type==='MultiLineString'?g.coordinates:[];
 const rings=g=>g.type==='Polygon'?[g.coordinates[0]]:g.type==='MultiPolygon'?g.coordinates.map(p=>p[0]):[];
 const roads=[];for(const f of q('transportation')){const w=WIDTH[f.properties.class];if(!w||f.properties.brunnel==='tunnel')continue;for(const l of lines(f.geometry)){let a=loc(l[0]);for(let i=1;i<l.length;i++){const b=loc(l[i]);if(near(a)||near(b)){const k=(a[0]|0)+','+(a[1]|0)+','+(b[0]|0)+','+(b[1]|0);if(!seen.has(k)){seen.add(k);roads.push({a,b,w,x:(a[0]+b[0])/2,z:(a[1]+b[1])/2})}}a=b}}}
 const builds=[];for(const f of q('building'))for(const r of rings(f.geometry)){const p=r.slice(0,-1).map(loc);if(p.length<3||p.length>24)continue;const x=p.reduce((s,v)=>s+v[0],0)/p.length,z=p.reduce((s,v)=>s+v[1],0)/p.length;if(!near([x,z]))continue;const k='b'+(x|0)+','+(z|0);if(seen.has(k))continue;seen.add(k);builds.push({p,x,z,H:Math.min(60,+f.properties.render_height||7)})}
 const area=(name,test)=>{const out=[];for(const f of q(name)){if(test&&!test(f.properties))continue;for(const r of rings(f.geometry)){const p=r.map(loc);if(p.some(near))out.push(p)}}return out};
 const green=area('landcover',p=>/wood|grass/.test(p.class)).concat(area('park')),water=area('water');
 /* дървета в горите и парковете */
 const trees=[];for(let x=Math.floor((c[0]-420)/26)*26;x<c[0]+420&&trees.length<420;x+=26)for(let z=Math.floor((c[1]-420)/26)*26;z<c[1]+420;z+=26){const h=hash(x,z);if(h<.45)continue;const p=[x+h*17,z+hash(z,x)*17];if(green.some(r=>inside(p,r)))trees.push({x:p[0],z:p[1],H:6+h*6})}
 const labels=[],names=new Set();for(const f of q('transportation_name')){const n=f.properties['name:bg']||f.properties.name;if(!n)continue;for(const l of lines(f.geometry)){const p=loc(l[l.length>>1]);if(near(p)){labels.push({x:p[0],z:p[1],n,line:l.map(loc)})}}}
 const d2=v=>(v.x-c[0])**2+(v.z-c[1])**2;builds.sort((a,b)=>d2(a)-d2(b));trees.sort((a,b)=>d2(a)-d2(b));
 if(roads.length||builds.length)Object.assign(W3,{roads,builds,trees,water,green,labels,at:c});}
/* най-близката улица с име */
function streetName(){if(!org||!S.pos)return'';const p=loc(S.pos);let best=28,name='';for(const l of W3.labels)for(let i=1;i<l.line.length;i++){const a=l.line[i-1],b=l.line[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(a[0]+dx*t-p[0],a[1]+dz*t-p[1]);if(d<best){best=d;name=l.n}}return name}
function seg(a,b,w,y,col){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L,nx=uz*w,nz=-ux*w,e=w*.45;
 poly([[a[0]-ux*e+nx,y,a[1]-uz*e+nz],[b[0]+ux*e+nx,y,b[1]+uz*e+nz],[b[0]+ux*e-nx,y,b[1]+uz*e-nz],[a[0]-ux*e-nx,y,a[1]-uz*e-nz]],col)}
function prism(o){const p=o.p,faces=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;let nx=b[1]-a[1],nz=a[0]-b[0];if(inside([mx+nx*.01,mz+nz*.01],p)){nx=-nx;nz=-nz}
  if(nx*(cam.x-mx)+nz*(cam.z-mz)>0)faces.push({a,b,d:(mx-cam.x)**2+(mz-cam.z)**2,s:Math.abs(nx)>Math.abs(nz)})}
 faces.sort((m,n)=>n.d-m.d);for(const f of faces)poly([[f.a[0],0,f.a[1]],[f.b[0],0,f.b[1]],[f.b[0],o.H,f.b[1]],[f.a[0],o.H,f.a[1]]],f.s?C.bL:C.bR,C.bEdge,.7);
 poly(p.map(v=>[v[0],o.H,v[1]]),C.bTop,C.bEdge,.8)}
function tree(o){const a=tc(o.x,0,o.z),b=tc(o.x,o.H,o.z);if(a[2]<NEAR||b[2]<NEAR)return;const[x,y]=pr(a),[,ty]=pr(b),w=F*3.4/a[2];g.fillStyle=C.tree;g.beginPath();g.moveTo(x,ty);g.lineTo(x+w,y);g.lineTo(x,y+w*.3);g.fill();g.fillStyle=C.tree2;g.beginPath();g.moveTo(x,ty);g.lineTo(x-w,y);g.lineTo(x,y+w*.3);g.fill()}
/* симулирани коли и задръствания: САМО в демо режим */
const FAKE=Array.from({length:14},(_,i)=>({o:30+i*47%520,d:i%3?-9:-14,v:6+i%5*3,c:i%3,tr:i%4===0}));
const COLS=[['#8fa6cc','#64789c','#526484'],['#cfd9ea','#9ba9c2','#8593ac'],['#4f6fb8','#3b558f','#314876']];
/* ---------- кадър ---------- */
const V3={s:0,x:0,z:0,h:0,yaw:0,zoom:1,over:false};
function draw(t){
 palette();cam.sin=Math.sin(cam.h);cam.cos=Math.cos(cam.h);cam.sp=Math.sin(cam.pitch);cam.cp=Math.cos(cam.pitch);
 const hor=H*cam.cy-F*Math.tan(cam.pitch);g.fillStyle=C.ground;g.fillRect(0,0,W,H);
 const over=V3.over&&RL,R=cam.y>200?650:560,nr=(x,z,r)=>(x-cam.x)**2+(z-cam.z)**2<(r||R)**2;
 if(!over){for(const a of W3.green)poly(a.map(p=>[p[0],0,p[1]]),C.f1);for(const a of W3.water)poly(a.map(p=>[p[0],.05,p[1]]),C.water);
  const rs=W3.roads.filter(r=>nr(r.x,r.z));for(const r of rs)seg(r.a,r.b,r.w+1,.1,C.edge);for(const r of rs)seg(r.a,r.b,r.w,.2,C.road)}
 /* маршрутът: светлинният мост */
 if(RL){const a=over?0:Math.max(0,V3.s-60),b=over?RL.total:Math.min(RL.total,V3.s+900),w=over?Math.max(10,cam.y/160):3.4,y=over?1:1.6,st=over?Math.max(20,RL.total/600):10;
  g.globalCompositeOperation=mix<.5?'lighter':'source-over';strip(a,b,0,w*2.2,.4,mix<.5?'rgba(40,120,255,.14)':'rgba(30,110,255,.12)',st);g.globalCompositeOperation='source-over';
  strip(a,b,0,w,y,mix<.5?'#2a8cff':'#1668ff',st);
  if(S.sim&&!over)for(const[u,v,col]of[[180,330,'#ffa62b'],[620,720,'#ff4d6d']]){const p=Math.max(a,u),q=Math.min(b,v);if(q>p)strip(p,q,0,w,y+.15,col,st)}
  strip(a,b,0,w*.22,y+.25,'rgba(190,245,255,.8)',st);
  if(!over)for(let s=Math.ceil((a-t*.02%32)/32)*32+t*.02%32;s<Math.min(b,V3.s+450);s+=32){const p=at(s),f=[Math.sin(p.h),Math.cos(p.h)],r=[f[1],-f[0]],v=(u,z)=>[p.x+r[0]*u+f[0]*z,y+.5,p.z+r[1]*u+f[1]*z];poly([v(-2.6,-1.6),v(0,2),v(2.6,-1.6),v(1.4,-1.6),v(0,0),v(-1.4,-1.6)],'rgba(255,255,255,.85)')}}
 const list=[],add=(x,z,fn,far)=>{const c=tc(x,0,z);if(c[2]>NEAR+2&&c[2]<(far||R)&&Math.abs(c[0])<c[2]*W/F+60)list.push([c[2],fn])};
 const truck=cfg.truck,k=cam.y>200?3:1.05;
 if(!over){let nb=0,nt=0;for(const b of W3.builds)if(nb<220&&nr(b.x,b.z,430)){const before=list.length;add(b.x,b.z,()=>prism(b),430);nb+=list.length-before}for(const o of W3.trees)if(nt<180&&nr(o.x,o.z,420)){const before=list.length;add(o.x,o.z,()=>tree(o),420);nt+=list.length-before}
  if(S.sim&&RL)for(const c of FAKE){const s=V3.s+((c.o+t/1000*c.v)%560)+35;if(s>RL.total)continue;const[x,z]=off(s,c.d);add(x,z,()=>vehicle(s,c.d,c.tr,[...COLS[c.c],null,COLS[c.c][0]],-1,.85),500)}}
 const me3=RL?at(V3.s):{x:V3.x,z:V3.z,h:V3.h};
 if(!over)add(me3.x,me3.z,()=>{glow(me3.x,me3.z,truck?20:13);vehicle(V3.s,0,truck,['#f4f9ff','#9fbbe8','#7f9ed2','#55dcff','#3d74ff'],1,k)});
 list.sort((p,q)=>q[0]-p[0]);for(const o of list)o[1]();
 /* маяк на следващата маневра */
 if(RL&&!over&&S.next&&S.next.s-V3.s<800&&S.next.s-V3.s>5){const p=at(S.next.s),c=tc(p.x,0,p.z),top=tc(p.x,30,p.z);if(c[2]>15&&top[2]>NEAR){const[px,py]=pr(c),[,ty]=pr(top),wd=Math.max(5,F*5/c[2]);
  const gr=g.createLinearGradient(0,py,0,ty);gr.addColorStop(0,'rgba(85,220,255,.75)');gr.addColorStop(1,'rgba(85,220,255,0)');g.fillStyle=gr;g.fillRect(px-wd/2,ty,wd,py-ty);
  g.save();g.translate(px,ty+Math.sin(t/300)*4);g.fillStyle='#3d74ff';rr(-19,-19,38,38,13);g.fill();g.translate(-14,-14);g.scale(28/24,28/24);g.strokeStyle='#fff';g.lineWidth=2.4;g.lineCap=g.lineJoin='round';g.stroke(ICON(S.next.i));g.restore()}}
 /* небе, звезди, планини, мъгла */
 if(hor>-60){const sky=g.createLinearGradient(0,0,0,Math.max(1,hor));sky.addColorStop(0,C.sky0);sky.addColorStop(1,C.sky1);g.fillStyle=sky;g.fillRect(0,0,W,Math.max(0,hor));
  const c1=C.sky1.replace('rgb','rgba').replace(')',',1)'),fog=g.createLinearGradient(0,hor,0,hor+H*.14);fog.addColorStop(0,c1);fog.addColorStop(1,c1.replace(',1)',',0)'));g.fillStyle=fog;g.fillRect(0,hor-1,W,H*.14);
  if(mix<.6){g.fillStyle='#d2e6ff';for(let i=0;i<60;i++){const x=((i*97.3-cam.h*300)%W+W)%W,y=(i*53.7)%Math.max(1,hor*.85);g.globalAlpha=(.25+.5*Math.abs(Math.sin(t/900+i)))*(1-mix);g.fillRect(x,y,1.4,1.4)}g.globalAlpha=1}
  g.fillStyle=mix<.5?'#10213f':'#b8cbe6';g.beginPath();g.moveTo(0,hor+1);for(let x=0;x<=W+12;x+=12){const u=x+cam.h*F*.6;g.lineTo(x,hor-10-14*Math.abs(Math.sin(u/97))-9*Math.abs(Math.sin(u/41)))}g.lineTo(W,hor+1);g.fill()}
 /* имена на улици и места */
 g.textAlign='center';g.textBaseline='middle';const shown=new Set(),boxes=[];
 if(!over)for(const l of W3.labels){if(shown.size>5||shown.has(l.n))continue;const c=tc(l.x,6,l.z);if(c[2]<25||c[2]>380)continue;const[x,y]=pr(c);if(y<hor+20||y>H*.62||x<30||x>W-30||boxes.some(b=>Math.abs(b[0]-x)<120&&Math.abs(b[1]-y)<22))continue;shown.add(l.n);boxes.push([x,y]);g.font='700 13px "Sofia Sans",sans-serif';g.lineWidth=4;g.strokeStyle=C.ground;g.strokeText(l.n,x,y);g.fillStyle=C.label;g.fillText(l.n,x,y)}
 for(const it of S.pins){const p=loc(it.p),c=tc(p[0],14,p[1]);if(c[2]<20||(!over&&c[2]>3000))continue;const[x,y]=pr(c),[,gy]=pr(tc(p[0],0,p[1]));if(y<hor-10)continue;g.strokeStyle='#55dcff';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x,gy);g.stroke();g.fillStyle='#3d74ff';rr(x-16,y-16,32,32,11);g.fill();g.save();g.translate(x-10,y-10);g.scale(20/24,20/24);g.strokeStyle='#fff';g.lineWidth=2;g.stroke(ICON(S.pinKind));g.restore()}
 if(over){const dot=(s,col,r)=>{const p=at(s),c=tc(p.x,3,p.z);if(c[2]<NEAR)return;const[x,y]=pr(c);g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke()};dot(0,'#3ee6a8',6);dot(RL.total,'#ff5470',7);dot(V3.s,'#55dcff',9)}
}
let last=performance.now(),lastUi=0;
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 if(!org)setOrigin(S.pos||[23.3219,42.6977]);
 const p=S.pos?loc(S.pos):[0,0];
 if(S.pos&&Math.hypot(p[0],p[1])>30000){setOrigin(S.pos)}
 if(RLfor!==S.route){RLfor=S.route;if(S.route){const pts=S.route.line.map(loc),cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));RL={pts,cum,total:cum[cum.length-1],scale:cum[cum.length-1]/(S.route.total||1)};V3.s=(S.done||0)*RL.scale}else{RL=null;V3.s=0;V3.over=false}}
 if(RL){const target=(S.done||0)*RL.scale;V3.s+=S.speed*dt;V3.s+=(target-V3.s)*Math.min(1,dt*2);if(Math.abs(target-V3.s)>120)V3.s=target;V3.s=Math.max(0,Math.min(RL.total,V3.s))}
 const q=S.pos?loc(S.pos):[0,0],kk=Math.min(1,dt*4);V3.x+=(q[0]-V3.x)*(Math.hypot(q[0]-V3.x,q[1]-V3.z)>200?1:kk);V3.z+=(q[1]-V3.z)*(Math.hypot(q[0]-V3.x,q[1]-V3.z)>200?1:kk);
 {let d=(S.head||0)*DEG-V3.h;V3.h+=Math.atan2(Math.sin(d),Math.cos(d))*kk}
 const started=$('#splash').classList.contains('gone'),over=V3.over&&RL;
 mix+=((S.mixTarget||0)-mix)*Math.min(1,dt*4);if(Math.abs((S.mixTarget||0)-mix)<.01)mix=S.mixTarget||0;
 const view=!started?VIEWS.intro:over?VIEWS.over:S.view3d?VIEWS['3d']:VIEWS['2d'],k=1-Math.exp(-dt*3.5),panel=$('#ai').classList.contains('open')?$('#ai').offsetHeight:$('#results').offsetHeight>60?-60:0;
 let tx,tz,th;
 if(over){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const v of RL.pts){x0=Math.min(x0,v[0]);x1=Math.max(x1,v[0]);z0=Math.min(z0,v[1]);z1=Math.max(z1,v[1])}tx=(x0+x1)/2;tz=(z0+z1)/2;th=0;VIEWS.over.y=Math.max(600,Math.max((z1-z0)*F/H*1.6,(x1-x0)*F/W*1.3))}
 else if(RL){const a=at(V3.s),b=at(V3.s+35);tx=a.x;tz=a.z;th=Math.atan2(Math.sin(a.h)+Math.sin(b.h),Math.cos(a.h)+Math.cos(b.h))}
 else{tx=V3.x;tz=V3.z;th=V3.h}
 const z=over?1:V3.zoom,sc=over?1:.8;
 cam.pitch+=(view.pitch-cam.pitch)*k;cam.y+=(view.y*z*sc-cam.y)*k;cam.back+=(view.back*z*sc-cam.back)*k;
 const cy=panel>0?view.cy-Math.min(.24,panel/H*.55):view.cy;cam.cy+=(cy-cam.cy)*k;
 let dh=th+V3.yaw-cam.h;cam.h+=Math.atan2(Math.sin(dh),Math.cos(dh))*k;
 const gx=tx-Math.sin(cam.h)*cam.back,gz=tz-Math.cos(cam.h)*cam.back,far=Math.hypot(gx-cam.x,gz-cam.z);
 if(far>400||!started){cam.x=gx;cam.z=gz}else{const f=1-Math.exp(-dt*9),h=RL?at(V3.s).h:V3.h,mv=S.speed*dt*(1-f);cam.x+=(gx-cam.x)*f+Math.sin(h)*mv;cam.z+=(gz-cam.z)*f+Math.cos(h)*mv}
 if(now-W3.time>1200){W3.time=now;const c=S.pos||[23.3219,42.6977],l=loc(c);if(!W3.at||Math.hypot(l[0]-W3.at[0],l[1]-W3.at[1])>90||W3.roads.length<5||now-(W3.full||0)>5000){W3.full=now;harvest(c)}}
 draw(now);
 if(now-lastUi>500){lastUi=now;const n=streetName();$('#road').hidden=!n||!started;$('#road').textContent=n;$('#demo').hidden=!S.sim;
  const lim=S.sim?90:0;$('#limit').hidden=!lim;$('#limit').textContent=lim}
 orb(orbs[0],now);if($('#ai').classList.contains('open'))orb(orbs[1],now);
 requestAnimationFrame(frame)}
/* жестове */
const touches=new Map();let pinch=0;
cv.addEventListener('pointerdown',e=>{touches.set(e.pointerId,e);cv.setPointerCapture(e.pointerId);$('#results').textContent='';$('#ai').classList.remove('open')});
cv.addEventListener('pointermove',e=>{const o=touches.get(e.pointerId);if(!o)return;touches.set(e.pointerId,e);if(touches.size===1)V3.yaw-=(e.clientX-o.clientX)*.006;else{const[a,b]=[...touches.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(pinch)V3.zoom=Math.max(.6,Math.min(3,V3.zoom*pinch/d));pinch=d}});
const up=e=>{touches.delete(e.pointerId);pinch=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
requestAnimationFrame(frame);
