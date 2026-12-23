const $=i=>document.getElementById(i), nf=n=>n.toLocaleString('ru-RU').replace(/\s/g,'\u00a0'), rub=n=>nf(n)+'\u00a0₽';
const DAY=864e5, iso=d=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const at=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)}, plus=(s,n)=>{const d=at(s);d.setDate(d.getDate()+n);return iso(d)};
const nice=s=>at(s).toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
const sut=n=>n+'\u00a0'+(n%10===1&&n%100!==11?'сутки':'суток');
const NOW=iso(Date.now());
let edits={};try{edits=JSON.parse(localStorage.getItem('prokat')||'{}')}catch(e){}
const saveE=()=>{try{localStorage.setItem('prokat',JSON.stringify(edits))}catch(e){}};
const price=c=>edits[c.id]?.price??c.price;
const busy=c=>{const e=edits[c.id]?.busy;if(e===false)return null;if(e===true&&!c.busy)return[NOW,plus(NOW,3)];return c.busy?[plus(NOW,c.busy[0]),plus(NOW,c.busy[1])]:null};
let from=plus(NOW,1),to=plus(NOW,4),cls=CLASSES[0][0],cur=null,place=SHOP.places[0];
const days=()=>Math.max(1,Math.round((at(to)-at(from))/DAY));
const clash=c=>{const b=busy(c);return b&&from<b[1]&&to>b[0]?b:null};
const B={sedan:['M16 112C12 100 14 89 25 85L68 77C92 57 112 45 146 43L184 43C212 44 233 59 251 74L290 80C303 84 306 97 303 112Z','M86 75C102 61 118 53 142 52L142 75Z M150 52L182 52C202 53 216 62 229 75L150 75Z'],
suv:['M16 112C12 96 15 78 28 74L74 66C90 46 104 34 130 32L250 32C268 34 280 52 286 70L300 77C306 90 305 102 303 112Z','M90 65C103 50 114 43 134 42L150 42L150 65Z M158 42L210 42L210 65L158 65Z M218 42L246 42C257 44 264 54 268 65L218 65Z'],
van:['M15 112C11 96 17 80 34 73L74 55C94 32 110 23 136 22L282 22C298 24 305 40 305 60L305 112Z','M84 60C100 42 113 34 138 33L146 33L146 60Z M154 33L214 33L214 60L154 60Z M222 33L280 33C290 35 294 46 294 60L222 60Z']};
const draw=c=>{const[b,w]=B[c.body],lx=c.body==='van'?72:76,rx=250;const wh=x=>`<circle cx="${x}" cy="112" r="23" fill="#17191c"/><circle cx="${x}" cy="112" r="13" fill="#aab2b8"/><circle cx="${x}" cy="112" r="4" fill="#17191c"/>`;
return `<svg viewBox="0 0 320 140" aria-hidden="true"><ellipse cx="160" cy="134" rx="150" ry="5" fill="#000" opacity=".16"/><path d="${b}" fill="${c.color}"/><path d="${w}" fill="#3c464e"/><path d="M20 97H300" stroke="#000" stroke-opacity=".14" stroke-width="2"/><path d="M17 92l15-3-2 9-14 2z" fill="#fff3c4"/><path d="M303 90l-12-2 1 9 12 1z" fill="#d3402f"/>${wh(lx)}${wh(rx)}</svg>`};
const pic=c=>c.img?`<img src="${c.img}" alt="${c.name}" loading="lazy">`:draw(c);
const plate=c=>`<span class="plate"><b>${price(c)?nf(price(c)):'По запросу'}</b>${price(c)?'<i>₽<br>сутки</i>':''}</span>`;
function dates(){$('from').value=from;$('to').value=to;$('from').min=NOW;$('to').min=plus(from,1);$('len').textContent=sut(days());const n=CARS.filter(c=>!clash(c)).length;$('free').textContent=`Свободно машин: ${n}`}
function grid(anim){
 $('chips').innerHTML=CLASSES.map(([k,n])=>`<button class="chip${k===cls?' on':''}" aria-pressed="${k===cls}" data-k="${k}">${n}</button>`).join('');
 const l=CARS.filter(c=>cls==='all'||c.cls===cls).sort((a,b)=>!!clash(a)-!!clash(b));
 $('grid').innerHTML=l.map(c=>{const b=clash(c),p=price(c);return `<article class="car${b?' busy':''}"><div class="ph">${pic(c)}${b?`<span class="tag b">До ${at(b[1]).toLocaleDateString('ru-RU',{day:'numeric',month:'short'}).replace('.','')} занята</span>`:c.hit?'<span class="tag">Хит</span>':''}</div>
 <div class="in"><h3>${c.name}</h3><p class="sp">${c.gear}, ${c.seats} мест${c.seats===4?'а':''}</p><div class="row">${plate(c)}<button class="btn${b?' g':''}" data-id="${c.id}">${b?'Другие даты':'Выбрать'}</button></div>
 <p class="tot">${p?`${sut(days())}: <b>${rub(p*days())}</b>`:'Цена от маршрута'}</p></div></article>`}).join('');
 if(anim){const g=$('grid');g.classList.remove('sw');void g.offsetWidth;g.classList.add('sw')}}
function all(){dates();grid();if(cur)sheet()}
function setD(f,t){if(f){from=f<NOW?NOW:f;if(to<=from)to=plus(from,1)}if(t)to=t<=from?plus(from,1):t;all()}
function sheet(){const c=cur,b=clash(c),p=price(c),nm=$('nm')?.value||'';
 $('book').innerHTML=`<button class="x" data-x aria-label="Закрыть">✕</button><div class="sh"><div class="ph">${pic(c)}</div><h2>${c.name}</h2><p class="sp">${c.gear}, ${c.seats} мест${c.seats===4?'а':''}</p>
 <div class="two"><label class="f"><small>Забрать</small><input type="date" id="f2" value="${from}" min="${NOW}"></label><label class="f"><small>Вернуть</small><input type="date" id="t2" value="${to}" min="${plus(from,1)}"></label></div>
 <p class="lab">Где забрать</p><div class="opts">${SHOP.places.map(s=>`<button data-p="${s}" class="${s===place?'on':''}" aria-pressed="${s===place}">${s}</button>`).join('')}</div>
 <p class="lab">Как вас зовут</p><label class="f"><input id="nm" autocomplete="given-name" aria-label="Имя" placeholder="Имя"></label>
 <div class="bill"><span>${sut(days())}${p?' по '+rub(p):''}</span><b>${p?rub(p*days()):'По запросу'}</b></div>
 <button class="btn send" id="send" ${b?'disabled':''}>${b?`Занята до ${nice(b[1])}, поменяйте даты`:'Отправить заявку в WhatsApp'}</button><p class="hint">Откроется WhatsApp с готовым текстом. Оплата при получении машины.</p></div>`;
 $('nm').value=nm;$('f2').onchange=e=>e.target.value&&setD(e.target.value);$('t2').onchange=e=>e.target.value&&setD(null,e.target.value)}
function owner(){ $('own').innerHTML=`<button class="x" data-x aria-label="Закрыть">✕</button><div class="sh"><h2>Кабинет владельца</h2><p class="sp">Поменяйте цену или отметьте, что машина занята, и на сайте это видно сразу. В демо изменения видите только вы.</p>${CARS.map(c=>`<div class="own"><p>${c.name}</p><div><label class="f"><small>Цена за сутки, ₽</small><input type="number" inputmode="numeric" min="0" step="500" data-pr="${c.id}" value="${price(c)||''}" placeholder="По запросу"></label><button class="tg${busy(c)?' off':''}" data-b="${c.id}">${busy(c)?'Занята':'Свободна'}</button></div></div>`).join('')}<button class="btn g send" data-reset>Вернуть как было</button></div>`}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t){if(e.target.tagName==='DIALOG')e.target.close();return}const d=t.dataset;
 if(d.k){cls=d.k;grid(true)}
 if(d.id){cur=CARS.find(c=>c.id===d.id);sheet();$('book').showModal();$('book').scrollTop=0}
 if('x' in d)t.closest('dialog').close();
 if(d.p){place=d.p;sheet()}
 if(d.b){const c=CARS.find(c=>c.id===d.b);const was=!!busy(c);edits[c.id]={...edits[c.id],busy:!was};saveE();const y=$('own').scrollTop;all();owner();$('own').scrollTop=y}
 if('reset' in d){edits={};saveE();all();owner()}
 if(t.id==='ob'){owner();$('own').showModal();$('own').scrollTop=0}
 if(t.id==='send'){const p=price(cur),n=$('nm').value.trim();const m=`Ассаламу алейкум!${n?` Меня зовут ${n}.`:''}\nХочу взять в прокат: ${cur.name}\nС ${nice(from)} по ${nice(to)}, ${sut(days())}\nГде забрать: ${place}\n${p?'Итого на сайте: '+rub(p*days()):'Подскажите цену'}`;window.open('https://wa.me/'+SHOP.wa+'?text='+encodeURIComponent(m),'_blank','noopener')}
});
$('own').addEventListener('input',e=>{const id=e.target.dataset.pr;if(!id)return;edits[id]={...edits[id],price:Math.max(0,Math.round(+e.target.value||0))};saveE();dates();grid()});
$('book').addEventListener('close',()=>{cur=null});
$('from').onchange=e=>e.target.value&&setD(e.target.value);$('to').onchange=e=>e.target.value&&setD(null,e.target.value);
document.querySelectorAll('[data-name]').forEach(n=>n.textContent=SHOP.name);$('where').textContent=`${SHOP.what}, ${SHOP.city}`;$('topwa').href='https://wa.me/'+SHOP.wa+'?text='+encodeURIComponent('Ассаламу алейкум! Хочу взять машину в прокат.');
$('hc').innerHTML=draw({body:'suv',color:'#ffc917'});
all();
