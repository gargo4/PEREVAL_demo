/* Перевал: витрина проката. Даты общие для всего сайта, машины собираются в заявку, заявка уходит в WhatsApp. */
const $ = (i) => document.getElementById(i), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nf = (n) => n.toLocaleString('ru-RU').replace(/\s/g, '\u00a0'), rub = (n) => nf(n) + '\u00a0₽';
const plural = (n, a, b, c) => n + '\u00a0' + (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c);
const sut = (n) => plural(n, 'сутки', 'суток', 'суток'), mash = (n) => plural(n, 'машина', 'машины', 'машин'), mest = (n) => plural(n, 'место', 'места', 'мест');
/* даты: строки ГГГГ-ММ-ДД */
const at = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const plus = (s, n) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d); };
const NOW = iso(new Date());
const nice = (s) => at(s).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
const shrt = (s) => at(s).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }).replace('.', '');
/* память телефона */
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('prv_' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('prv_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem('prv_' + k); } catch (e) {} } };
const fresh = () => { const d = JSON.parse(JSON.stringify(SEED)); d.cars.forEach((c) => { c.busy = c.busy.map(([a, b]) => [plus(NOW, a), plus(NOW, b)]); }); return d; };
let D = store.get('site', null) || fresh();
D.cars.forEach((c) => { c.busy = c.busy.filter((b) => b[1] >= NOW); });
const car = (id) => D.cars.find((c) => c.id === id);
const commit = () => { const ok = store.set('site', D); refresh(); return ok; };

let from = plus(NOW, 1), to = plus(NOW, 4), cls = D.classes[0]?.id || 'all', q = '', favOnly = false, place = SHOP.places[0], cur = null;
let cart = store.get('cart', []), extras = new Set();
const fav = new Set(store.get('fav', []));
const days = () => Math.max(1, Math.round((at(to) - at(from)) / 864e5));
const hit = (c, a, b) => c.busy.find((p) => a <= p[1] && b >= p[0]);           // период, который мешает
const clash = (c) => hit(c, from, to);
const wa = (t) => 'https://wa.me/' + SHOP.wa + '?text=' + encodeURIComponent(t);
const go = (t) => window.open(wa(t), '_blank', 'noopener');
const live = () => D.cars.filter((c) => !c.off);

function toast(t) { const box = $$('dialog[open]').pop() || document.body, el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = t; $$('.toast').forEach((x) => x.remove()); box.append(el); setTimeout(() => el.remove(), 2600); }

/* ---------- календарь: один и для клиента, и для владельца ---------- */
function Cal(el, o) {
  let a = o.from || null, b = o.to || null, pick = false, m = at(a || NOW); m = new Date(m.getFullYear(), m.getMonth(), 1, 12);
  const first = new Date(at(NOW).getFullYear(), at(NOW).getMonth(), 1, 12);
  const draw = () => {
    const y = m.getFullYear(), mo = m.getMonth(), pad = (m.getDay() + 6) % 7, n = new Date(y, mo + 1, 0).getDate(); let h = '';
    for (let i = 0; i < pad; i++) h += '<i></i>';
    for (let i = 1; i <= n; i++) {
      const d = iso(new Date(y, mo, i, 12)), bz = (o.busy ? o.busy() : []).some((p) => d >= p[0] && d <= p[1]), past = d < NOW;
      const k = [d === a && 'a', d === b && 'b', a && b && d > a && d < b && 'in', bz && 'bz', d === NOW && 'now'].filter(Boolean).join(' ');
      h += `<button type="button" class="${k}" data-d="${d}" ${past || (bz && !o.owner) ? 'disabled' : ''} aria-label="${nice(d)}${bz ? ', занята' : ''}">${i}</button>`;
    }
    el.innerHTML = `<div class="cal"><div class="cal-h"><button type="button" data-m="-1" aria-label="Прошлый месяц" ${m <= first ? 'disabled' : ''}>‹</button><b>${m.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' }).replace(' г.', '')}</b><button type="button" data-m="1" aria-label="Следующий месяц">›</button></div>
    <div class="cal-w">${['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map((x) => `<span>${x}</span>`).join('')}</div><div class="cal-g">${h}</div></div>`;
  };
  el.onclick = (e) => {
    const t = e.target.closest('button'); if (!t) return; e.stopPropagation();
    if (t.dataset.m) { m = new Date(m.getFullYear(), m.getMonth() + +t.dataset.m, 1, 12); draw(); return; }
    const d = t.dataset.d; if (!d) return;
    if (!pick) { a = d; b = null; pick = true; }
    else if (d < a || (d === a && !o.owner)) { a = d; }
    else if (!o.owner && o.busy && o.busy().some((p) => a <= p[1] && d >= p[0])) { a = d; toast('Между этими днями машина занята'); }
    else { b = d; pick = false; }
    draw(); o.on && o.on(a, b);
  };
  draw();
  return { reset() { a = b = null; pick = false; draw(); } };
}

/* ---------- верх: баннеры ---------- */
let si = 0, timer;
const pic = (c) => c.img ? `<img src="${esc(c.img)}" alt="${esc(c.name || '')}" loading="lazy">` : '<span class="noimg">Фото скоро</span>';
function hero() {
  $('slides').innerHTML = D.banners.map((s, i) => {
    const c = car(s.car);
    return `<div class="slide">${s.img ? `<img src="${esc(s.img)}" alt="">` : ''}<div class="tx"><${i ? 'h2' : 'h1'}>${esc(s.title)}</${i ? 'h2' : 'h1'}><p>${esc(s.text)}</p>${c && !c.off ? `<button class="btn" data-open="${c.id}">Посмотреть</button>` : ''}</div></div>`;
  }).join('');
  $('dots').innerHTML = D.banners.length > 1 ? D.banners.map((_, i) => `<button aria-label="Слайд ${i + 1}" data-i="${i}"><i></i></button>`).join('') : '';
  slide(Math.min(si, Math.max(0, D.banners.length - 1)));
}
function slide(i) {
  const n = D.banners.length; if (!n) return; si = (i + n) % n; $('slides').style.transform = `translateX(-${si * 100}%)`;
  [...$('slides').children].forEach((x, k) => { x.inert = k !== si; });
  [...$('dots').children].forEach((x, k) => x.classList.toggle('on', k === si));
  clearTimeout(timer); if (n > 1 && !matchMedia('(prefers-reduced-motion:reduce)').matches) timer = setTimeout(() => slide(si + 1), 6000);
}
let tx = null;
$('slides').addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
$('slides').addEventListener('touchend', (e) => { if (tx === null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 40) slide(si + (d < 0 ? 1 : -1)); tx = null; });

/* ---------- каталог ---------- */
const plate = (c) => `<span class="plate"><b>${c.price ? nf(c.price) : 'По запросу'}</b>${c.price ? '<i>₽<br>сутки</i>' : ''}</span>`;
const pickBtn = (c) => clash(c) ? `<button class="btn g" data-open="${c.id}">Другие даты</button>` : cart.includes(c.id) ? `<button class="btn on" data-cart="${c.id}" aria-pressed="true">✓ В заявке</button>` : `<button class="btn" data-cart="${c.id}" aria-pressed="false">Выбрать</button>`;
function card(c) {
  const b = clash(c);
  return `<article class="car${b ? ' busy' : ''}"><div class="ph"><button class="phb" data-open="${c.id}" aria-label="${esc(c.name)}, подробнее">${pic(c)}</button>${b ? `<span class="tag b">Занята по ${shrt(b[1])}</span>` : c.hit ? '<span class="tag">Хит</span>' : ''}
  <button class="heart${fav.has(c.id) ? ' on' : ''}" data-fav="${c.id}" aria-pressed="${fav.has(c.id)}" aria-label="${esc(c.name)} в избранное"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button></div>
  <div class="in"><h3>${esc(c.name)}</h3><p class="sp">${esc(c.gear)}, ${mest(c.seats)}</p><div class="row">${plate(c)}${pickBtn(c)}</div>
  <p class="tot">${c.price ? `${sut(days())}: <b>${rub(c.price * days())}</b>` : 'Цена от маршрута'}</p></div></article>`;
}
function chips() {
  const L = [...D.classes, { id: 'all', name: 'Все' }].map((k) => [k, k.id === 'all' ? live().length : live().filter((c) => c.cls === k.id).length]).filter(([, n]) => n);
  $('chips').innerHTML = L.map(([k, n]) => `<button class="chip${k.id === cls && !favOnly && !q ? ' on' : ''}" aria-pressed="${k.id === cls && !favOnly && !q}" data-k="${k.id}">${esc(k.name)} <small>${n}</small></button>`).join('');
}
function grid(anim) {
  const t = q.trim().toLowerCase();
  const l = live().filter((c) => t ? c.name.toLowerCase().includes(t) : favOnly ? fav.has(c.id) : cls === 'all' || c.cls === cls).sort((a, b) => !!clash(a) - !!clash(b));
  const g = $('grid');
  g.innerHTML = l.length ? l.map(card).join('') : `<p class="none">${t ? 'Такой машины не нашлось. Напишите нам, подскажем.' : favOnly ? 'Нажмите на сердечко у машины, и она появится здесь.' : 'В этом разделе пока нет машин.'}</p>`;
  if (anim) { g.classList.remove('sw'); void g.offsetWidth; g.classList.add('sw'); }
}
function dates() {
  $('from').textContent = nice(from); $('to').textContent = nice(to); $('len').textContent = sut(days());
  $('free').textContent = 'Свободно: ' + live().filter((c) => !clash(c)).length + ' из ' + live().length;
}

/* ---------- заявка ---------- */
const picked = () => cart.map(car).filter((c) => c && !c.off);
const total = () => picked().reduce((s, c) => s + c.price * days(), 0);
function toggle(id) { cart = cart.includes(id) ? cart.filter((x) => x !== id) : [...cart, id]; store.set('cart', cart); refresh(); }
function bar() {
  const n = picked().length, t = total(); $('bar').hidden = !n; document.body.classList.toggle('hasbar', !!n);
  $('barN').textContent = `${mash(n)}, ${sut(days())}`; $('barS').textContent = t ? rub(t) : 'По запросу';
  const b = $('tabN'); b.hidden = !n; if (b.textContent !== String(n)) { b.textContent = n; b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
}
function order() {
  const L = picked(), bad = L.some(clash), nm = $('nm')?.value || '', ad = $('ad')?.value || '', nt = $('nt')?.value || '';
  $('order').innerHTML = `<button class="x" data-x aria-label="Закрыть">✕</button><div class="sh"><h2>Заявка</h2>${!L.length ? '<p class="none">Пока пусто. Нажмите «Выбрать» у машины.</p><button class="btn send" data-x>К машинам</button>' : `
  <ul class="olist">${L.map((c) => { const b = clash(c); return `<li><div class="th">${pic(c)}</div><div><b>${esc(c.name)}</b><span class="${b ? 'bad' : ''}">${b ? `Занята по ${nice(b[1])}` : c.price ? `${rub(c.price)} × ${sut(days())}` : 'Цена от маршрута'}</span></div><button class="del" data-cart="${c.id}" aria-label="Убрать ${esc(c.name)}">✕</button></li>`; }).join('')}</ul>
  <button class="f wide" data-dates><small>Даты</small><b>${nice(from)} – ${nice(to)}, ${sut(days())}</b></button>
  <p class="lab">Где забрать</p><div class="opts">${SHOP.places.map((s) => `<button data-p="${esc(s)}" class="${s === place ? 'on' : ''}" aria-pressed="${s === place}">${esc(s)}</button>`).join('')}</div>
  ${place === SHOP.places[2] ? '<label class="f mt"><small>Адрес</small><input id="ad" autocomplete="street-address" placeholder="Улица, дом"></label>' : ''}
  <p class="lab">Добавить</p><div class="opts">${SHOP.extras.map((s) => `<button data-e="${esc(s)}" class="${extras.has(s) ? 'on' : ''}" aria-pressed="${extras.has(s)}">${esc(s)}</button>`).join('')}</div>
  <label class="f mt"><small>Ваше имя</small><input id="nm" autocomplete="given-name"></label><label class="f mt"><small>Пожелания</small><input id="nt" placeholder="Например: прилетаю в 14:30"></label>
  <div class="bill"><span>Итого за ${sut(days())}</span><b>${total() ? rub(total()) : 'По запросу'}</b></div>
  <button class="btn send" id="send" ${bad ? 'disabled' : ''}>${bad ? 'Уберите занятую машину или смените даты' : 'Отправить в WhatsApp'}</button><p class="hint">Откроется WhatsApp с готовым текстом.</p>`}</div>`;
  if (L.length) { $('nm').value = nm; $('nt').value = nt; if ($('ad')) $('ad').value = ad; }
}
function send() {
  const n = $('nm').value.trim(), nt = $('nt').value.trim(), ad = $('ad')?.value.trim(), L = picked(), zero = L.some((c) => !c.price);
  go(['Ассаламу алейкум! Хочу взять машину в прокат.', n && 'Меня зовут ' + n + '.', '', ...L.map((c, i) => `${i + 1}. ${c.name}: ${c.price ? rub(c.price * days()) : 'подскажите цену'}`), '', `С ${nice(from)} по ${nice(to)}, ${sut(days())}`, 'Где забрать: ' + place + (ad ? ', ' + ad : ''), extras.size && 'Добавить: ' + [...extras].join(', ').toLowerCase(), nt && 'Пожелания: ' + nt, total() && `Итого на сайте: ${rub(total())}${zero ? ' и машина по запросу' : ''}`].filter((x) => x || x === '').join('\n'));
}

/* ---------- карточка машины ---------- */
function view() {
  const c = car(cur); if (!c) return; const b = clash(c);
  $('car').innerHTML = `<button class="x" data-x aria-label="Закрыть">✕</button><div class="sh"><div class="ph big">${pic(c)}</div><h2>${esc(c.name)}</h2><p class="sp">${esc(c.gear)}, ${mest(c.seats)}${c.desc ? '. ' + esc(c.desc) : ''}</p>
  <p class="lab">Когда нужна</p><div id="ccal"></div><p class="legend">${c.busy.length ? '<i></i>Зачёркнутые дни заняты' : 'Все дни свободны'}</p>
  <div class="bill"><span id="cinf">${b ? `Занята по ${nice(b[1])}. Выберите другие дни` : `${nice(from)} – ${nice(to)}, ${sut(days())}`}</span><b>${c.price ? rub(c.price * days()) : 'По запросу'}</b></div>
  <button class="btn send${cart.includes(c.id) && !b ? ' on' : ''}" ${b ? 'disabled' : ''} data-take="${c.id}">${b ? 'В эти дни занята' : cart.includes(c.id) ? 'Перейти к заявке' : 'Добавить в заявку'}</button></div>`;
  Cal($('ccal'), { from: b ? null : from, to: b ? null : to, busy: () => c.busy, on: (x, y) => { if (y) { from = x; to = y; const s = $('car').scrollTop; refresh(); $('car').scrollTop = s; } else $('cinf').textContent = `С ${nice(x)}. Теперь день возврата`; } });
}
const show = (d) => { if (!d.open) d.showModal(); d.scrollTop = 0; };
function openDates() { $('dts').innerHTML = `<button class="x" data-x aria-label="Закрыть">✕</button><div class="sh"><h2>Даты</h2><p class="sp" id="dinf">Нажмите день, когда заберёте, потом день возврата.</p><div id="dcal"></div><button class="btn send" data-x>Готово</button></div>`; Cal($('dcal'), { from, to, on: (a, b) => { if (b) { from = a; to = b; refresh(); $('dinf').textContent = `${nice(a)} – ${nice(b)}, ${sut(days())}`; } else $('dinf').textContent = `С ${nice(a)}. Теперь день возврата`; } }); show($('dts')); }

/* ---------- подбор ---------- */
const WHY = [['Город', ['eco', 'biz']], ['Дорога', ['biz', 'eco']], ['Свадьба', ['pre', 'biz']], ['Встреча гостей', ['pre', 'biz']]];
let why = 0, ppl = 4, bud = 15000;
function finder(only) {
  if (!only) $('why').innerHTML = WHY.map(([n], i) => `<button data-w="${i}" class="${i === why ? 'on' : ''}" aria-pressed="${i === why}">${n}</button>`).join('');
  $('ppl').textContent = ppl; $('budv').textContent = 'до ' + rub(bud);
  const pr = WHY[why][1], rk = (c) => { const i = pr.indexOf(c.cls); return i < 0 ? 9 : i; };
  const l = live().filter((c) => c.seats >= ppl && c.price && c.price <= bud && !clash(c)).sort((a, b) => rk(a) - rk(b) || b.price - a.price).slice(0, 2);
  $('fres').innerHTML = l.length ? `<div class="grid">${l.map(card).join('')}</div>` : '<p class="none">На эти даты под такие условия свободных нет. Поднимите бюджет или напишите нам.</p>';
}

/* ---------- общее ---------- */
function refresh(anim) {
  if (cls !== 'all' && !live().some((c) => c.cls === cls)) cls = 'all';
  dates(); chips(); grid(anim); bar(); finder(); if ($('order').open) order(); if ($('car').open) view();
}
document.addEventListener('click', (e) => {
  const t = e.target.closest('button,a'); if (!t) { if (e.target.tagName === 'DIALOG') e.target.close(); return; }
  const d = t.dataset;
  if ('x' in d) t.closest('dialog').close();
  else if (d.k) { cls = d.k; favOnly = false; q = $('q').value = ''; tab('top'); refresh(true); }
  else if (d.i) slide(+d.i);
  else if (d.cart) toggle(d.cart);
  else if (d.take) { if (!cart.includes(d.take)) toggle(d.take); $('car').close(); order(); show($('order')); }
  else if (d.fav) { fav.has(d.fav) ? fav.delete(d.fav) : fav.add(d.fav); store.set('fav', [...fav]); grid(); finder(); }
  else if (d.open) { cur = d.open; show($('car')); view(); }
  else if ('dates' in d) openDates();
  else if (d.p) { place = d.p; order(); }
  else if (d.e) { extras.has(d.e) ? extras.delete(d.e) : extras.add(d.e); order(); }
  else if (d.w) { why = +d.w; finder(); }
  else if (d.n) { ppl = Math.min(8, Math.max(1, ppl + +d.n)); finder(1); }
  else if (t.id === 'send') send();
  else if (t.id === 'barGo') { order(); show($('order')); }
  else if (t.id === 'sbtn') { const o = $('srch').hidden; $('srch').hidden = !o; if (o) $('q').focus(); else { q = $('q').value = ''; refresh(); } }
  else if (t.id === 'fask') go(`Ассаламу алейкум! Подберите машину.\nДля чего: ${WHY[why][0].toLowerCase()}\nЧеловек: ${ppl}\nБюджет: до ${rub(bud)} в сутки\nС ${nice(from)} по ${nice(to)}`);
  else if (d.t) {
    if (d.t === 'cart') { order(); show($('order')); return; }
    if (d.t === 'fav' || d.t === 'top') { favOnly = d.t === 'fav'; q = $('q').value = ''; refresh(true); $('dates').scrollIntoView({ behavior: 'smooth' }); }
    else $(d.t).scrollIntoView({ behavior: 'smooth' });
    tab(d.t);
  }
});
function tab(t) { $$('#tabbar button').forEach((x) => x.classList.toggle('on', x.dataset.t === t)); }
$('q').oninput = (e) => { q = e.target.value; chips(); grid(); if (q) $('chips').scrollIntoView({ block: 'nearest' }); };
$('bud').oninput = (e) => { bud = +e.target.value; finder(1); };
$('car').addEventListener('close', () => { cur = null; });
$$('[data-name]').forEach((n) => { n.textContent = SHOP.name; }); $('where').textContent = `${SHOP.what}, ${SHOP.city}`;
$$('[data-wa]').forEach((a) => { a.href = wa('Ассаламу алейкум! Хочу взять машину в прокат.'); });
if (SHOP.phone) { $('tel').hidden = false; $('tel').href = 'tel:' + SHOP.phone.replace(/[^+\d]/g, ''); $('cinfo').textContent = SHOP.phone; }
hero(); refresh();

/* установка на телефон */
(() => {
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return; let ev = null;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ev = e; $('inst').hidden = false; });
  if (/iphone|ipad/i.test(navigator.userAgent)) $('inst').hidden = false;
  $('inst').onclick = () => { if (ev) { ev.prompt(); ev = null; $('inst').hidden = true; } else toast('Нажмите «Поделиться», потом «На экран Домой»'); };
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
