'use strict';
const $=s=>document.querySelector(s);
/* Безплатни демо услуги. Преди публикуване в Google Play ги заменете с платен доставчик или собствен сървър. */
const API={
 styleNight:'https://tiles.openfreemap.org/styles/dark',
 styleDay:'https://tiles.openfreemap.org/styles/liberty',
 search:'https://photon.komoot.io/api/',
 route:'https://valhalla1.openstreetmap.de/route',
 places:'https://overpass-api.de/api/interpreter'};
const S={pos:null,head:0,speed:0,route:null,dest:null,follow:true,day:false,sim:null,i:0,offAt:0,said:-1,busy:false,pins:[]};
const store={get(){try{return JSON.parse(localStorage.getItem('popat'))||{}}catch(e){return{}}},set(v){try{localStorage.setItem('popat',JSON.stringify(v))}catch(e){}}};
const cfg=Object.assign({truck:true,height:4,width:2.55,length:16.5,weight:40},store.get());
for(const k of['height','width','length','weight'])$('#'+k).value=cfg[k];$('#truck').checked=cfg.truck;

let msgT;function msg(t,ms=4000){const m=$('#msg');m.textContent=t;m.hidden=false;clearTimeout(msgT);if(ms)msgT=setTimeout(()=>m.hidden=true,ms)}
function speak(t){if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t);u.lang='bg-BG';speechSynthesis.cancel();speechSynthesis.speak(u)}
async function json(url){const c=new AbortController(),t=setTimeout(()=>c.abort(),25000);try{const r=await fetch(url,{signal:c.signal});const d=await r.json().catch(()=>null);if(!r.ok||!d)throw new Error((d&&d.error)||('HTTP '+r.status));return d}finally{clearTimeout(t)}}

/* геометрия */
const R=6371000,rad=Math.PI/180;
function dist(a,b){const x=(b[0]-a[0])*rad*Math.cos((a[1]+b[1])/2*rad),y=(b[1]-a[1])*rad;return Math.hypot(x,y)*R}
const bearing=(a,b)=>(Math.atan2((b[0]-a[0])*Math.cos(a[1]*rad),b[1]-a[1])/rad+360)%360;
function decode(s){let i=0,lat=0,lon=0;const out=[];const next=()=>{let r=0,sh=0,b;do{b=s.charCodeAt(i++)-63;r|=(b&31)<<sh;sh+=5}while(b>=32);return r&1?~(r>>1):r>>1};while(i<s.length){lat+=next();lon+=next();out.push([lon/1e6,lat/1e6])}return out}
function nearest(p,line){let best={d:1e12,i:0,t:0};const k=Math.cos(p[1]*rad);for(let i=0;i<line.length-1;i++){const a=line[i],b=line[i+1],ax=(a[0]-p[0])*k,ay=a[1]-p[1],dx=(b[0]-a[0])*k,dy=b[1]-a[1];const t=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/(dx*dx+dy*dy||1e-18)));const d=Math.hypot(ax+dx*t,ay+dy*t)*rad*R;if(d<best.d)best={d,i,t}}return best}
const fmt=m=>m>=1000?(m/1000).toFixed(m<10000?1:0).replace('.',',')+' км':Math.round(m/10)*10+' м';

/* карта */
const map=new maplibregl.Map({container:'map',style:API.styleNight,center:[23.32,42.7],zoom:11,attributionControl:{compact:true}});
const el=document.createElement('div');el.innerHTML='<svg class="me" viewBox="0 0 24 24"><path d="M12 2l8 19-8-5-8 5z" fill="#55dcff" stroke="#fff" stroke-width="1.5"/></svg>';
const me=new maplibregl.Marker({element:el,rotationAlignment:'map',pitchAlignment:'map'}).setLngLat([23.32,42.7]).addTo(map);
function drawRoute(){if(!map.isStyleLoaded())return void map.once('idle',drawRoute);
 const data={type:'Feature',geometry:{type:'LineString',coordinates:S.route?S.route.line:[]}};
 if(map.getSource('route'))return map.getSource('route').setData(data);
 map.addSource('route',{type:'geojson',data});
 map.addLayer({id:'glow',type:'line',source:'route',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#2a8cff','line-width':18,'line-opacity':.3,'line-blur':6}});
 map.addLayer({id:'line',type:'line',source:'route',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#38b6ff','line-width':7}})}
map.on('style.load',()=>{if(S.route)drawRoute()});
map.on('dragstart',()=>S.follow=false);

/* GPS */
function update(p,head,speed){
 if(speed==null&&S.pos){const d=dist(S.pos,p),dt=(Date.now()-S.time)/1000;speed=dt>0&&d>3?d/dt:0}
 if((head==null||isNaN(head))&&S.pos&&dist(S.pos,p)>4)head=bearing(S.pos,p);
 S.pos=p;S.time=Date.now();S.speed=speed||0;if(head!=null&&!isNaN(head))S.head=head;
 $('#spd').textContent=Math.round(S.speed*3.6);me.setLngLat(p).setRotation(S.head);
 if(S.follow)map.easeTo({center:p,bearing:S.route?S.head:0,pitch:S.route?60:30,zoom:S.route?16.5:14,offset:[0,S.route?120:0],duration:900});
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
 try{const d=await json(API.route+'?json='+encodeURIComponent(JSON.stringify(req)));const leg=d.trip.legs[0],line=decode(leg.shape);
  const cum=[0];for(let i=1;i<line.length;i++)cum.push(cum[i-1]+dist(line[i-1],line[i]));
  S.route={line,cum,man:leg.maneuvers,time:d.trip.summary.time,total:cum[cum.length-1]};S.dest={p:dest,name};S.said=-1;S.follow=true;
  drawRoute();$('#search').hidden=true;$('#man').hidden=false;$('#trip').hidden=false;$('#msg').hidden=true;guide();if(!again)speak('Маршрутът е готов.');wake()}
 catch(e){msg('Няма маршрут: сървърът отказа или разстоянието е твърде голямо за безплатната услуга.',7000)}
 finally{S.busy=false}}
function guide(){const r=S.route,n=nearest(S.pos,r.line);
 if(n.d>60&&!S.sim&&Date.now()-S.offAt>20000){S.offAt=Date.now();return void go(S.dest.p,S.dest.name,true)}
 const done=r.cum[n.i]+(r.cum[n.i+1]-r.cum[n.i]||0)*n.t,rem=Math.max(0,r.total-done);
 let k=r.man.findIndex(m=>r.cum[m.begin_shape_index]>done+8);if(k<0)k=r.man.length-1;const m=r.man[k],d=Math.max(0,r.cum[m.begin_shape_index]-done);
 $('#dist').textContent=fmt(d);$('#instr').textContent=m.instruction;
 const sec=r.total?r.time*rem/r.total:0,eta=new Date(Date.now()+sec*1000),min=Math.round(sec/60);
 $('#eta').textContent=eta.toLocaleTimeString('bg-BG',{hour:'2-digit',minute:'2-digit'});
 $('#sub').textContent=`${fmt(rem)} · ${min>=60?Math.floor(min/60)+' ч ':''}${min%60} мин`;
 const stage=k*3+(d<60?2:d<400?1:0);if(d<400&&stage>S.said){S.said=stage;speak(d<60?m.instruction:`След ${fmt(d).replace(' м',' метра')}. ${m.instruction}`)}
 if(rem<30){speak('Пристигнахте.');msg('Пристигнахте.');stop()}}
function stop(){S.route=null;S.dest=null;clearInterval(S.sim);S.sim=null;drawRoute();$('#search').hidden=false;$('#man').hidden=true;$('#trip').hidden=true;$('#bSim').textContent='Демо'}
$('#bStop').onclick=stop;
/* демо: движение по маршрута без шофиране */
$('#bSim').onclick=()=>{if(S.sim){clearInterval(S.sim);S.sim=null;$('#bSim').textContent='Демо';return}let at=0;S.follow=true;$('#bSim').textContent='Спри';
 S.sim=setInterval(()=>{const r=S.route;if(!r)return;at=Math.min(r.total,at+22);let i=1;while(i<r.cum.length-1&&r.cum[i]<at)i++;const a=r.line[i-1],b=r.line[i],t=(at-r.cum[i-1])/(r.cum[i]-r.cum[i-1]||1);update([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],bearing(a,b),22)},1000)};

/* паркинги, горива, храна от OpenStreetMap */
const KIND={park:{n:'Паркинг',c:'P',q:a=>`nwr["amenity"="parking"]["hgv"~"yes|designated"]${a};nwr["highway"~"rest_area|services"]${a};`},
 fuel:{n:'Бензиностанция',c:'⛽',q:a=>`nwr["amenity"="fuel"]${a};`},
 food:{n:'Заведение',c:'🍴',q:a=>`nwr["amenity"~"restaurant|fast_food"]${a};`}};
async function poi(k){if(!S.pos)return msg('Още чакам GPS позиция.');const K=KIND[k],r=k==='food'?5000:20000;const filter=k==='park'&&!cfg.truck?a=>`nwr["amenity"="parking"]${a};`:K.q;msg('Търся наблизо…',0);
 try{const q=`[out:json][timeout:20];(${filter(`(around:${k==='park'&&!cfg.truck?2000:r},${S.pos[1]},${S.pos[0]})`)});out center 60;`;const d=await json(API.places+'?data='+encodeURIComponent(q));$('#msg').hidden=true;
  const items=d.elements.map(e=>{const p=[e.lon??e.center.lon,e.lat??e.center.lat],t=e.tags||{},m=dist(S.pos,p);return{p,m,name:t.name||t.brand||K.n,sub:`${fmt(m)} по права линия`}}).sort((a,b)=>a.m-b.m).slice(0,6);
  S.pins.forEach(x=>x.remove());S.pins=items.map(it=>{const e=document.createElement('div');e.className='pin';e.textContent=K.c;return new maplibregl.Marker({element:e}).setLngLat(it.p).addTo(map)});
  if(!items.length)return msg('Няма намерени места наблизо.');list(items);$('#search').hidden=false}
 catch(e){msg('Услугата за места е заета. Опитайте след малко.')}}
document.querySelectorAll('[data-poi]').forEach(b=>b.onclick=()=>poi(b.dataset.poi));

/* гласови команди */
$('#bMic').onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return msg('Гласовите команди не се поддържат тук. Опитайте в Chrome.');
 const r=new SR();r.lang='bg-BG';r.onstart=()=>{$('#bMic').classList.add('live');msg('Слушам…',0)};r.onend=()=>$('#bMic').classList.remove('live');r.onerror=()=>msg('Не ви чух. Опитайте пак.');
 r.onresult=e=>{const t=e.results[0][0].transcript.toLowerCase();$('#msg').hidden=true;
  if(/паркинг/.test(t))return poi('park');if(/бензин|гориво|дизел/.test(t))return poi('fuel');if(/ресторант|храна|гладен|гладна/.test(t))return poi('food');if(/спри|край/.test(t))return stop();
  const m=t.match(/(?:до|към)\s+(.+)/);if(m)return search(m[1],true);msg('Кажете например „навигирай до Пловдив“ или „намери бензиностанция“.',6000)};
 r.start()};

$('#bMe').onclick=()=>{S.follow=true;if(S.pos)update(S.pos,S.head,S.speed)};
$('#bTheme').onclick=()=>{S.day=!S.day;document.body.classList.toggle('day',S.day);map.setStyle(S.day?API.styleDay:API.styleNight,{diff:false})};
$('#bSet').onclick=()=>$('#set').showModal();
$('#set').onclose=()=>{for(const k of['height','width','length','weight'])cfg[k]=+$('#'+k).value||cfg[k];cfg.truck=$('#truck').checked;store.set(cfg);if(S.dest)go(S.dest.p,S.dest.name,true)};
/* екранът да не изгасва по време на навигация */
function wake(){navigator.wakeLock?.request('screen').catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.route)wake()});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
