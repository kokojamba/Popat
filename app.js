'use strict';
const $=s=>document.querySelector(s);
const I={
park:'<rect x="3" y="3" width="18" height="18" rx="6"/><path d="M9.5 17V7.5h3.2a2.9 2.9 0 0 1 0 5.8H9.5"/>',
fuel:'<path d="M5 21V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16M3.5 21h12M7 8h5M14 11h2a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 0 3 0V9l-3-3.5"/>',
food:'<path d="M7 3v18M4.5 3v5a2.5 2.5 0 0 0 5 0V3M17.5 21V3c-2.5 1.5-3.5 4.5-3.5 9h3.5"/>',
menu:'<path d="M4 7h16M4 12h11M4 17h16"/>',
close:'<path d="m6 6 12 12M18 6 6 18"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.500 19 5"/>',
moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z"/>',
sound:'<path d="M4 9.500h3L12 5v14l-5-4.500H4zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
mute:'<path d="M4 9.500h3L12 5v14l-5-4.500H4zM16 9.500l5 5M21 9.500l-5 5"/>',
route:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8a3.500 3.500 0 0 0 0-7H9a3.500 3.500 0 0 1 0-7h7"/>',
center:'<path d="M12 3l7 17-7-4-7 4z"/>',
mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21"/>',
send:'<path d="M5 12h13M13 6l6 6-6 6"/>',
truck:'<path d="M2 6h12v10H2zM14 9h4.500L22 13v3h-8"/><circle cx="6" cy="17.500" r="1.800"/><circle cx="17.500" cy="17.500" r="1.800"/>',
car:'<path d="M3 16v-3.500L5.500 7h13L21 12.500V16zM3 12.500h18M6 16v2.500M18 16v2.500"/>',
straight:'<path d="M12 21V4M6 10l6-6 6 6"/>',
right:'<path d="M7 21v-8a4 4 0 0 1 4-4h8M14 4l5 5-5 5"/>',
left:'<path d="M17 21v-8a4 4 0 0 0-4-4H5M10 4 5 9l5 5"/>',
exitR:'<path d="M9 21V4M5 8l4-4 4 4M9 16c0-5 8-4 8-10M13.500 8.500 17 6l2.500 3.500"/>',
exitL:'<path d="M15 21V4M11 8l4-4 4 4M15 16c0-5-8-4-8-10M10.500 8.500 7 6 4.500 9.500"/>',
round:'<circle cx="12" cy="11" r="4.500"/><path d="M12 21v-5.500M12 6.500V2M9 5l3-3 3 3"/>'
,search:'<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/>'
};
const svg=n=>`<svg viewBox="0 0 24 24">${I[n]}</svg>`;
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=svg(e.dataset.i));
let orbState='idle';
const orbs=[$('#orb'),$('#aiOrb')].map(c=>c.getContext('2d'));
const ORB=[];for(let i=0;i<110;i++){const y=1-i/109*2,r=Math.sqrt(1-y*y),a=i*2.39996;ORB.push([Math.cos(a)*r,y,Math.sin(a)*r])}
function orb(o,t){const s=o.canvas.width,m=s/2,e=orbState==='idle'?.25:1,R=s*.31*(1+Math.sin(t/(e>.5?140:700))*.05*e);o.clearRect(0,0,s,s);
 const gr=o.createRadialGradient(m-R*.3,m-R*.35,R*.1,m,m,R*1.5);gr.addColorStop(0,'rgba(190,245,255,.95)');gr.addColorStop(.3,orbState==='listen'?'rgba(255,90,170,.9)':'rgba(60,170,255,.9)');gr.addColorStop(.66,'rgba(78,60,220,.75)');gr.addColorStop(1,'rgba(60,60,220,0)');o.fillStyle=gr;o.beginPath();o.arc(m,m,R*1.5,0,7);o.fill();
 const a=t/(e>.5?600:1900),c=Math.cos(a),n=Math.sin(a);o.fillStyle='#fff';
 for(const[x,y,z]of ORB){const X=x*c+z*n,Z=z*c-x*n,w=1+Math.sin(y*5+t/160)*.14*e;o.globalAlpha=.15+(Z+1)*.38;o.fillRect(m+X*R*w-1,m+y*R*w-1,2.2,2.2)}
 o.globalAlpha=.8;o.strokeStyle='#8fe9ff';o.lineWidth=s/70;o.beginPath();o.ellipse(m,m,R*1.38,R*.42,-.45+Math.sin(t/1400)*.2,a*2,a*2+4.4);o.stroke();o.globalAlpha=1}


/* Безплатни демо услуги. Преди публикуване в Google Play ги заменете с платен доставчик или собствен сървър. */
const API={
 styleNight:'https://tiles.openfreemap.org/styles/dark',
 styleDay:'https://tiles.openfreemap.org/styles/liberty',
 search:'https://photon.komoot.io/api/',
 route:'https://valhalla1.openstreetmap.de/route',
 places:'https://overpass-api.de/api/interpreter'};
const S={pos:null,head:0,speed:0,route:null,dest:null,follow:true,day:false,sim:null,i:0,offAt:0,done:0,next:null,pinKind:'park',view3d:true,sound:true,drive:0,said:-1,busy:false,pins:[]};
const store={get(){try{return JSON.parse(localStorage.getItem('popat'))||{}}catch(e){return{}}},set(v){try{localStorage.setItem('popat',JSON.stringify(v))}catch(e){}}};
const cfg=Object.assign({truck:true,height:4,width:2.55,length:16.5,weight:40},store.get());
for(const k of['height','width','length','weight'])$('#'+k).value=cfg[k];$('#truck').checked=cfg.truck;

let msgT;function msg(t,ms=4000){const m=$('#msg');m.textContent=t;m.hidden=false;clearTimeout(msgT);if(ms)msgT=setTimeout(()=>m.hidden=true,ms)}
function speak(t){if(!S.sound||!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t);u.lang='bg-BG';speechSynthesis.cancel();speechSynthesis.speak(u)}
async function json(url){const c=new AbortController(),t=setTimeout(()=>c.abort(),25000);try{const r=await fetch(url,{signal:c.signal});const d=await r.json().catch(()=>null);if(!r.ok||!d)throw new Error((d&&d.error)||('HTTP '+r.status));return d}finally{clearTimeout(t)}}

/* геометрия */
const R=6371000,rad=Math.PI/180;
function dist(a,b){const x=(b[0]-a[0])*rad*Math.cos((a[1]+b[1])/2*rad),y=(b[1]-a[1])*rad;return Math.hypot(x,y)*R}
const bearing=(a,b)=>(Math.atan2((b[0]-a[0])*Math.cos(a[1]*rad),b[1]-a[1])/rad+360)%360;
function decode(s){let i=0,lat=0,lon=0;const out=[];const next=()=>{let r=0,sh=0,b;do{b=s.charCodeAt(i++)-63;r|=(b&31)<<sh;sh+=5}while(b>=32);return r&1?~(r>>1):r>>1};while(i<s.length){lat+=next();lon+=next();out.push([lon/1e6,lat/1e6])}return out}
function nearest(p,line){let best={d:1e12,i:0,t:0};const k=Math.cos(p[1]*rad);for(let i=0;i<line.length-1;i++){const a=line[i],b=line[i+1],ax=(a[0]-p[0])*k,ay=a[1]-p[1],dx=(b[0]-a[0])*k,dy=b[1]-a[1];const t=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/(dx*dx+dy*dy||1e-18)));const d=Math.hypot(ax+dx*t,ay+dy*t)*rad*R;if(d<best.d)best={d,i,t}}return best}
/* „изход 1-вия“ от сървъра става „1-ви изход“ */
const ord=n=>n+(n%100>10&&n%100<20?'-ти':n%10===1?'-ви':n%10===2?'-ри':n%10===7||n%10===8?'-ми':'-ти');
const tidy=t=>t.replace(/изход(?:а)? (\d+)-[а-я]+/g,(m,n)=>ord(+n)+' изход');
const fmt=m=>m>=1000?(m/1000).toFixed(m<10000?1:0).replace('.',',')+' км':Math.round(m/10)*10+' м';

/* карта */
const map=new maplibregl.Map({container:'map',style:API.styleNight,center:[23.32,42.7],zoom:11,attributionControl:{compact:true}});
const el=document.createElement('div');el.className='me';el.innerHTML='<svg viewBox="0 0 40 52"><path d="M20 2 36 44 20 36 4 44Z" fill="#55dcff" stroke="#fff"/><path d="M20 2 20 36 4 44Z" fill="#3d74ff" stroke="none"/></svg>';// viewBox="0 0 24 24"><path d="M12 2l8 19-8-5-8 5z" fill="#55dcff" stroke="#fff" stroke-width="1.5"/></svg>';
const me=new maplibregl.Marker({element:el,rotationAlignment:'map',pitchAlignment:'map'}).setLngLat([23.32,42.7]).addTo(map);
function drawRoute(){return;if(!map.isStyleLoaded())return void map.once('idle',drawRoute);
 const data={type:'Feature',geometry:{type:'LineString',coordinates:S.route?S.route.line:[]}};
 if(map.getSource('route'))return map.getSource('route').setData(data);
 map.addSource('route',{type:'geojson',data});
 map.addLayer({id:'glow',type:'line',source:'route',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#2a8cff','line-width':18,'line-opacity':.3,'line-blur':6}});
 map.addLayer({id:'line',type:'line',source:'route',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#2a8cff','line-width':11}});
 map.addLayer({id:'core',type:'line',source:'route',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#bff5ff','line-width':3}})}
/* собствени цветове, български надписи и 3D сгради */
function theme(){const d=S.day,c=d?{bg:'#e3ebf3',water:'#9dcdf5',green:'#d3e8da',road:'#ffffff',main:'#b9cdea',text:'#31496f',halo:'#e3ebf3',b:'#c6d3e8'}:{bg:'#08101d',water:'#0b3a66',green:'#0c1c28',road:'#22365c',main:'#41649c',text:'#a9c4f0',halo:'#08101d',b:'#1d3054'};
 const set=(id,k,v)=>{try{map.setPaintProperty(id,k,v)}catch(e){}};let src=null,first=null;
 for(const l of(map.getStyle().layers||[])){const sl=l['source-layer'];if(l.id==='route'||l.id==='glow'||l.id==='core'||l.id==='b3d')continue;
  if(l.type==='background')set(l.id,'background-color',c.bg);
  else if(sl==='building'){src=l.source;try{map.setLayoutProperty(l.id,'visibility','none')}catch(e){}}
  else if(l.type==='fill')set(l.id,'fill-color',sl==='water'?c.water:/park|wood|grass|landcover/.test(l.id+sl)?c.green:c.bg);
  else if(l.type==='line'&&sl==='waterway')set(l.id,'line-color',c.water);
  else if(l.type==='line'&&sl==='transportation'&&!/rail|casing|path/.test(l.id))set(l.id,'line-color',/motorway|trunk|primary|major/.test(l.id)?c.main:c.road);
  else if(l.type==='symbol'){first=first||l.id;set(l.id,'text-color',c.text);set(l.id,'text-halo-color',c.halo);
   if(JSON.stringify((l.layout||{})['text-field']||'').includes('name'))try{map.setLayoutProperty(l.id,'text-field',['coalesce',['get','name:bg'],['get','name']])}catch(e){}}}
 if(src&&!map.getLayer('b3d'))try{map.addLayer({id:'b3d',type:'fill-extrusion',source:src,'source-layer':'building',minzoom:13.5,paint:{'fill-extrusion-color':c.b,'fill-extrusion-height':['coalesce',['get','render_height'],8],'fill-extrusion-opacity':.85}},first||undefined)}catch(e){}}
map.on('style.load',()=>{if(S.route)drawRoute()});
map.on('dragstart',()=>S.follow=false);
/* надписът за източника на картата остава зад бутона „i“, сгънат по подразбиране */
map.once('idle',()=>document.querySelectorAll('.maplibregl-compact-show').forEach(e=>{e.classList.remove('maplibregl-compact-show');e.removeAttribute('open')}));

/* GPS */
function update(p,head,speed){
 if(speed==null&&S.pos){const d=dist(S.pos,p),dt=(Date.now()-S.time)/1000;speed=dt>0&&d>3?d/dt:0}
 if((head==null||isNaN(head))&&S.pos&&dist(S.pos,p)>4)head=bearing(S.pos,p);
 S.pos=p;S.time=Date.now();S.speed=speed||0;if(head!=null&&!isNaN(head))S.head=head;
 const kmh=Math.round(S.speed*3.6);$('#spd').textContent=kmh;$('#arc').setAttribute('stroke-dasharray',Math.min(75,kmh/160*75)+' 100');me.setLngLat(p).setRotation(S.head);
 map.jumpTo({center:p,zoom:15});
 if(S.route)guide()}
if(navigator.geolocation)navigator.geolocation.watchPosition(g=>{if(S.sim)return;const c=g.coords;update([c.longitude,c.latitude],c.speed>1?c.heading:null,c.speed)},e=>msg(e.code===1?'Разрешете достъп до местоположението, за да работи навигацията.':'Няма GPS сигнал. Излезте на открито.',7000),{enableHighAccuracy:true,maximumAge:1000,timeout:20000});
else msg('Този браузър не поддържа местоположение.',0);

/* търсене и маршрут */
function list(items){const r=$('#results');r.textContent='';for(const it of items){const b=document.createElement('button');b.type='button';b.className='it';b.textContent=it.name;const s=document.createElement('small');s.textContent=it.sub;b.append(s);b.onclick=()=>{r.textContent='';go(it.p,it.name)};r.append(b)}
 if(items.length){const x=document.createElement('button');x.type='button';x.className='it';x.textContent='Затвори';x.onclick=()=>r.textContent='';r.append(x)}}
async function search(q,auto){msg('Търся…',0);try{const near=S.pos?`&lat=${S.pos[1]}&lon=${S.pos[0]}`:'';const d=await json(`${API.search}?q=${encodeURIComponent(q)}&limit=6${near}`);$('#msg').hidden=true;
 const items=d.features.map(f=>{const p=f.properties;return{p:f.geometry.coordinates,name:p.name||[p.street,p.housenumber].filter(Boolean).join(' ')||q,sub:[p.city,p.state,p.country].filter(Boolean).join(', ')}});
 if(!items.length)return msg('Нищо не намерих.');if(auto)return go(items[0].p,items[0].name);list(items)}catch(e){msg('Търсенето не успя. Проверете интернета.')}}
$('#search').onsubmit=e=>{e.preventDefault();const q=$('#q').value.trim();if(q){$('#q').blur();search(q)}};
async function go(dest,name,again){
 if(!S.pos)return msg('Още чакам GPS позиция.');if(S.busy)return;S.busy=true;msg(again?'Преизчислявам…':'Изчислявам маршрут…',0);
 const req={locations:[{lat:S.pos[1],lon:S.pos[0]},{lat:dest[1],lon:dest[0]}],costing:cfg.truck?'truck':'auto',directions_options:{language:'bg-BG',units:'kilometers'}};
 if(cfg.truck)req.costing_options={truck:{height:+cfg.height,width:+cfg.width,length:+cfg.length,weight:+cfg.weight}};
 try{const d=await json(API.route+'?json='+encodeURIComponent(JSON.stringify(req)));const leg=d.trip.legs[0],line=decode(leg.shape);leg.maneuvers.forEach(m=>m.instruction=tidy(m.instruction));
  const cum=[0];for(let i=1;i<line.length;i++)cum.push(cum[i-1]+dist(line[i-1],line[i]));
  S.route={line,cum,man:leg.maneuvers,time:d.trip.summary.time,total:cum[cum.length-1]};S.dest={p:dest,name};S.said=-1;S.follow=true;
  drawRoute();$('#results').textContent='';$('#search').hidden=true;$('#man').hidden=false;$('#acts').hidden=false;$('#msg').hidden=true;guide();if(!again)speak('Маршрутът е готов.');wake()}
 catch(e){msg('Няма маршрут: сървърът отказа или разстоянието е твърде голямо за безплатната услуга.',7000)}
 finally{S.busy=false}}
function guide(){const r=S.route,n=nearest(S.pos,r.line);
 if(n.d>60&&!S.sim&&Date.now()-S.offAt>20000){S.offAt=Date.now();return void go(S.dest.p,S.dest.name,true)}
 const done=r.cum[n.i]+(r.cum[n.i+1]-r.cum[n.i]||0)*n.t,rem=Math.max(0,r.total-done);
 let k=r.man.findIndex(m=>r.cum[m.begin_shape_index]>done+8);if(k<0)k=r.man.length-1;const m=r.man[k],d=Math.max(0,r.cum[m.begin_shape_index]-done);
 S.done=done;$('#dist').textContent=fmt(d);$('#man').style.setProperty('--p',Math.max(0,100-Math.min(100,d/8))+'%');const t=m.type,ic=[4,5,6].includes(t)?'straight':[26,27].includes(t)?'round':[20,18].includes(t)?'exitR':[21,19].includes(t)?'exitL':[9,10,11,23,37].includes(t)?'right':[14,15,16,24,38].includes(t)?'left':'straight';$('#micon').innerHTML=svg(ic);S.next={s:r.cum[m.begin_shape_index]*(RL?RL.scale:1),i:ic};$('#instr').textContent=m.instruction;
 const sec=r.total?r.time*rem/r.total:0,eta=new Date(Date.now()+sec*1000),min=Math.round(sec/60);
 $('#eta').textContent=eta.toLocaleTimeString('bg-BG',{hour:'2-digit',minute:'2-digit'});
 $('#sub').textContent=`${fmt(rem)} · ${min>=60?Math.floor(min/60)+' ч ':''}${min%60} мин`;
 const stage=k*3+(d<60?2:d<400?1:0);if(d<400&&stage>S.said){S.said=stage;speak(d<60?m.instruction:`След ${fmt(d).replace(' м',' метра')}. ${m.instruction}`)}
 if(rem<30){speak('Пристигнахте.');msg('Пристигнахте.');stop()}}
function stop(){S.done=0;S.next=null;S.route=null;S.dest=null;clearInterval(S.sim);S.sim=null;drawRoute();$('#search').hidden=false;$('#man').hidden=true;$('#acts').hidden=true;$('#eta').textContent='ПоПът';$('#sub').textContent='Изберете дестинация';$('#bSim').textContent='Демо'}
$('#bStop').onclick=stop;
/* демо: движение по маршрута без шофиране */
$('#bSim').onclick=()=>{if(S.sim){clearInterval(S.sim);S.sim=null;$('#bSim').textContent='Демо';return}let at=0;S.follow=true;$('#bSim').textContent='Спри';
 S.sim=setInterval(()=>{const r=S.route;if(!r)return;at=Math.min(r.total,at+22);let i=1;while(i<r.cum.length-1&&r.cum[i]<at)i++;const a=r.line[i-1],b=r.line[i],t=(at-r.cum[i-1])/(r.cum[i]-r.cum[i-1]||1);update([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],bearing(a,b),22)},1000)};

/* паркинги, горива, храна от OpenStreetMap */
const KIND={park:{n:'Паркинг',c:'park',q:a=>`nwr["amenity"="parking"]["hgv"~"yes|designated"]${a};nwr["highway"~"rest_area|services"]${a};`},
 fuel:{n:'Бензиностанция',c:'fuel',q:a=>`nwr["amenity"="fuel"]${a};`},
 food:{n:'Заведение',c:'food',q:a=>`nwr["amenity"~"restaurant|fast_food"]${a};`}};
async function poi(k){if(!S.pos)return msg('Още чакам GPS позиция.');const K=KIND[k],r=k==='food'?5000:20000;const filter=k==='park'&&!cfg.truck?a=>`nwr["amenity"="parking"]${a};`:K.q;msg('Търся наблизо…',0);
 try{const q=`[out:json][timeout:20];(${filter(`(around:${k==='park'&&!cfg.truck?2000:r},${S.pos[1]},${S.pos[0]})`)});out center 60;`;const d=await json(API.places+'?data='+encodeURIComponent(q));$('#msg').hidden=true;
  const items=d.elements.map(e=>{const p=[e.lon??e.center.lon,e.lat??e.center.lat],t=e.tags||{},m=dist(S.pos,p);return{p,m,name:t.name||t.brand||K.n,sub:`${fmt(m)} по права линия`}}).sort((a,b)=>a.m-b.m).slice(0,6);
  S.pins=items;S.pinKind=K.c;
  if(!items.length)return msg('Няма намерени места наблизо.');list(items)}
 catch(e){msg('Услугата за места е заета. Опитайте след малко.')}}
document.querySelectorAll('[data-poi]').forEach(b=>b.onclick=()=>poi(b.dataset.poi));

/* TruckBrain: команди с глас и текст */
const aiSay=t=>{$('#aiText').textContent=t;speak(t)};
const closeAI=()=>$('#ai').classList.remove('open');
function command(text){const t=text.toLowerCase();
 if(/паркинг/.test(t)){closeAI();return poi('park')}
 if(/бензин|гориво|дизел/.test(t)){closeAI();return poi('fuel')}
 if(/ресторант|храна|гладен|гладна/.test(t)){closeAI();return poi('food')}
 if(/спри|край/.test(t)){stop();return aiSay('Маршрутът е прекратен.')}
 if(/пристиг|колко остава/.test(t))return aiSay(S.route?`Пристигате в ${$('#eta').textContent}. Остават ${$('#sub').textContent.replace('·','и')}.`:'Още нямате избран маршрут.');
 if(/нощен|дневен|режим/.test(t)){setDay(/дневен/.test(t)?true:/нощен/.test(t)?false:!S.day);return aiSay('Готово.')}
 const m=t.match(/(?:до|към)\s+(.+)/);if(m){closeAI();return search(m[1],true)}
 aiSay('Засега разбирам: навигирай до…, паркинг, гориво, храна, кога пристигам, край, дневен и нощен режим.')}
for(const c of['Намери паркинг','Бензиностанция','Гладен съм','Кога пристигам?','Смени режима']){const b=document.createElement('button');b.type='button';b.textContent=c;b.onclick=()=>command(c);$('#chips').append(b)}
$('#orbBtn').onclick=()=>{$('#results').textContent='';$('#ai').classList.add('open')};
$('#aiClose').onclick=closeAI;
$('#ask').onsubmit=e=>{e.preventDefault();const v=$('#cmd').value.trim();if(v){$('#cmd').value='';$('#cmd').blur();command(v)}};
$('#mic').onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition,no=()=>aiSay('Този браузър не ми дава гласов вход. Опитайте в Chrome или напишете командата.');if(!SR)return no();
 try{const r=new SR();r.lang='bg-BG';r.onstart=()=>{orbState='listen';$('#mic').classList.add('live');$('#aiText').textContent='Слушам…'};r.onend=()=>{orbState='idle';$('#mic').classList.remove('live')};r.onerror=no;r.onresult=e=>command(e.results[0][0].transcript);r.start()}catch(e){no()}};
$('#bMe').onclick=()=>{V3.yaw=0;V3.zoom=1;V3.over=false};
function setDay(d){if(d===S.day)return;S.day=d;document.body.classList.toggle('day',d);$('#bTheme').innerHTML=svg(d?'moon':'sun');S.mixTarget=d?1:0}
$('#bTheme').onclick=()=>setDay(!S.day);
$('#bSound').onclick=()=>{S.sound=!S.sound;$('#bSound').innerHTML=svg(S.sound?'sound':'mute');if(!S.sound&&window.speechSynthesis)speechSynthesis.cancel()};
$('#bView').onclick=()=>{S.view3d=!S.view3d;V3.over=false;$('#bView').textContent=S.view3d?'2D':'3D'};
$('#bOver').onclick=()=>{if(!S.route)return msg('Първо изберете маршрут.');V3.over=!V3.over};
document.querySelectorAll('[data-veh]').forEach(b=>b.onclick=()=>{cfg.truck=b.dataset.veh==='truck';$('#truck').checked=cfg.truck;store.set(cfg);vehUI()});
function vehUI(){document.querySelectorAll('[data-veh]').forEach(b=>b.classList.toggle('on',(b.dataset.veh==='truck')===cfg.truck))}
vehUI();
$('#start').onclick=()=>{$('#splash').classList.add('gone');speak('Приятен път!')};
/* време в движение, докато приложението е отворено */
setInterval(()=>{if(S.speed>1.5&&!S.sim)S.drive++;const d=$('#drive');d.hidden=!S.route||!cfg.truck;d.textContent=`В движение ${Math.floor(S.drive/3600)}:${String(Math.floor(S.drive/60)%60).padStart(2,'0')} ч`},1000);

$('#bSet').onclick=()=>$('#set').showModal();
$('#set').onclose=()=>{for(const k of['height','width','length','weight'])cfg[k]=+$('#'+k).value||cfg[k];cfg.truck=$('#truck').checked;store.set(cfg);vehUI();if(S.dest)go(S.dest.p,S.dest.name,true)};
/* екранът да не изгасва по време на навигация */
function wake(){navigator.wakeLock?.request('screen').catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.route)wake()});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
