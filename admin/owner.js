/* Кабинет владельца: отдельная страница /admin/. В демо всё хранится в этом телефоне;
   у клиента то же самое сохраняется на сервере и открывается по паролю. */
let otab = 'busy', ed = null, crop = null, otips = store.get('otips', true);
const show = (d) => { if (!d.open) d.showModal(); d.scrollTop = 0; };
const uid = () => 'c' + Math.random().toString(36).slice(2, 8);
const state = (c) => { const now = c.busy.find((p) => p[0] <= NOW && p[1] >= NOW), nx = c.busy.filter((p) => p[0] > NOW).sort()[0]; return c.off ? ['off', 'Скрыта с сайта'] : now ? ['bz', 'Занята по ' + nice(now[1])] : ['ok', nx ? 'Свободна, занята с ' + nice(nx[0]) : 'Свободна']; };
const saved = (t) => toast(commit() ? t : 'Память телефона заполнена, уберите лишние фото');
const NEXT = Array.from({ length: 14 }, (_, i) => plus(NOW, i));
const strip = (c) => `<span class="strip" aria-hidden="true">${NEXT.map((d) => `<i class="${c.busy.some((p) => d >= p[0] && d <= p[1]) ? 'z' : ''}">${+d.slice(8)}</i>`).join('')}</span>`;
const HELP = {
  busy: ['Отдали машину? Закройте дни', 'Нажмите на машину, потом первый и последний занятый день. На сайте их сразу нельзя выбрать. Красные клетки: заняты.'],
  cars: ['Цена, фото, новая машина', 'Нажмите на машину, поправьте и нажмите «Сохранить». Машина в ремонте? Поставьте «Скрыть с сайта».'],
  cls: ['Порядок разделов', 'Верхний раздел клиент видит первым. Стрелка поднимает раздел выше.'],
  ban: ['Большие картинки вверху сайта', 'Сюда ставьте то, что хотите сдать в первую очередь.'],
};
function owner() {
  const on = D.cars.filter((c) => !c.off), fr = on.filter((c) => state(c)[0] === 'ok').length, back = on.filter((c) => c.busy.some((p) => p[1] === NOW)).map((c) => c.name);
  $('day').innerHTML = `<b>${fr}<small> из ${on.length}</small></b><span>${fr === 1 ? 'машина свободна' : 'машин свободно'} сегодня${back.length ? '<br>Последний занятый день: ' + esc(back.join(', ')) : ''}</span>`;
  const n = (k) => D.cars.filter((c) => c.cls === k.id).length;
  const H = {
    busy: () => D.cars.map((c) => { const [k, s] = state(c); return `<button class="orow oc" data-obusy="${c.id}"><span class="th">${pic(c)}</span><span><b>${esc(c.name)}</b><em class="${k}">${s}</em></span><i>›</i>${strip(c)}</button>`; }).join(''),
    cars: () => `<button class="btn send" data-oed="">Добавить машину</button>${D.cars.map((c) => `<button class="orow oc" data-oed="${c.id}"><span class="th">${pic(c)}</span><span><b>${esc(c.name)}</b><em>${c.price ? rub(c.price) + ' в сутки' : 'Цена по запросу'}${c.off ? ', скрыта' : ''}</em></span><i>›</i></button>`).join('')}`,
    cls: () => `${D.classes.map((k, i) => `<div class="krow"><label class="f"><small>${n(k) ? 'Машин: ' + n(k) : 'Пусто, на сайте не видно'}</small><input data-kn="${k.id}" maxlength="24" value="${esc(k.name)}" aria-label="Название раздела"></label><button class="ib" data-kup="${i}" ${i ? '' : 'disabled'} aria-label="${esc(k.name)}: выше">↑</button><button class="ib" data-kdel="${k.id}" aria-label="${esc(k.name)}: удалить">✕</button></div>`).join('')}<button class="btn g send" data-kadd>Добавить раздел</button>`,
    ban: () => `${D.banners.map((b, i) => `<button class="orow oc" data-ob="${i}"><span class="th">${pic({ img: b.img })}</span><span><b>${esc(b.title)}</b><em>${esc(b.text)}</em></span><i>›</i></button>`).join('')}${D.banners.length < 5 ? '<button class="btn g send" data-ob="new">Добавить слайд</button>' : ''}`,
  };
  $('own').innerHTML = `${otips ? `<div class="ohelp"><div><b>${HELP[otab][0]}</b><p>${HELP[otab][1]}</p></div><button data-otx aria-label="Убрать подсказки">✕</button></div>` : ''}${H[otab]()}<p class="hint">Это демо: ваши изменения видны только на этом телефоне.</p><button class="lnk" data-reset>Вернуть всё как было</button>`;
  $$('#otabs button').forEach((x) => { const y = x.dataset.ot === otab; x.classList.toggle('on', y); x.setAttribute('aria-pressed', y); });
}
const keep = (f) => { f(); owner(); };
/* занятость */
let bcal, range = null;
function busyEd(id) {
  const c = car(id); ed = id; range = null;
  $('edit').innerHTML = `<button class="x" data-x aria-label="Закрыть">✕</button><div class="sh"><h2>${esc(c.name)}</h2><p class="sp" id="binf">Нажмите первый занятый день, потом последний. Если один день, нажмите его дважды.</p><div id="bcal"></div><button class="btn send" id="badd" disabled>Отметить занятой</button><div id="blist"></div></div>`;
  bcal = Cal($('bcal'), { owner: true, busy: () => c.busy, on: (a, b) => { range = b ? [a, b] : null; $('badd').disabled = !b; $('binf').textContent = b ? (a === b ? nice(a) : `С ${nice(a)} по ${nice(b)}`) : `С ${nice(a)}. Теперь последний занятый день`; } });
  blist(c); show($('edit'));
}
function blist(c) { $('blist').innerHTML = c.busy.length ? `<p class="lab">Занята</p>${c.busy.map((p, i) => `<div class="per"><b>${p[0] === p[1] ? nice(p[0]) : nice(p[0]) + ' – ' + nice(p[1])}</b><button data-pdel="${i}">Освободить</button></div>`).join('')}` : '<p class="hint">Сейчас все дни свободны.</p>'; }
function merge(l) { const r = []; [...l].sort((a, b) => a[0] < b[0] ? -1 : 1).forEach((p) => { const z = r[r.length - 1]; if (z && p[0] <= plus(z[1], 1)) { if (p[1] > z[1]) z[1] = p[1]; } else r.push([...p]); }); return r; }
/* машина и слайд */
const photo = (img) => `<div class="ph big" id="pv">${pic({ img })}</div><div class="two mt"><label class="btn g">Выбрать фото<input type="file" id="pf" accept="image/*" hidden></label><button class="btn g" id="pc" ${img ? '' : 'disabled'}>Обрезать</button></div>`;
const inp = (id, l, v, x = '') => `<label class="f mt"><small>${l}</small><input id="${id}" value="${esc(v)}" ${x}></label>`;
let img = '';
function carEd(id) {
  const c = id ? car(id) : { name: '', cls: D.classes[0].id, gear: 'Автомат', seats: 5, price: '', img: '', desc: '' }; ed = id; img = c.img;
  $('edit').innerHTML = `<button class="x" data-x aria-label="Закрыть">✕</button><div class="sh"><h2>${id ? 'Машина' : 'Новая машина'}</h2>${photo(img)}${inp('en', 'Название', c.name, 'maxlength="40" placeholder="Тойота Камри 75"')}
  <label class="f mt"><small>Раздел</small><select id="ek">${D.classes.map((k) => `<option value="${k.id}" ${k.id === c.cls ? 'selected' : ''}>${esc(k.name)}</option>`).join('')}</select></label>
  <div class="two">${inp('ep', 'Цена за сутки, ₽', c.price || '', 'type="number" inputmode="numeric" min="0" placeholder="По запросу"')}${inp('es', 'Мест', c.seats, 'type="number" inputmode="numeric" min="1" max="20"')}</div>${inp('eg', 'Коробка', c.gear, 'maxlength="30"')}${inp('ed', 'Описание', c.desc || '', 'maxlength="160"')}
  <label class="ck"><input type="checkbox" id="eh" ${c.hit ? 'checked' : ''}>Значок «Хит»</label><label class="ck"><input type="checkbox" id="eo" ${c.off ? 'checked' : ''}>Скрыть с сайта</label>
  <p class="err" id="er" role="alert"></p><button class="btn send" id="csave">Сохранить</button>${id ? '<button class="lnk red" id="cdel">Удалить машину</button>' : ''}</div>`;
  show($('edit'));
}
function banEd(i) {
  const b = i === 'new' ? { title: '', text: '', img: '', car: '' } : D.banners[i]; ed = i; img = b.img;
  $('edit').innerHTML = `<button class="x" data-x aria-label="Закрыть">✕</button><div class="sh"><h2>Слайд</h2>${photo(img)}${inp('bt', 'Заголовок', b.title, 'maxlength="32"')}${inp('bx', 'Текст', b.text, 'maxlength="70"')}
  <label class="f mt"><small>Какую машину открыть</small><select id="bc"><option value="">Никакую</option>${D.cars.map((c) => `<option value="${c.id}" ${c.id === b.car ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
  <p class="err" id="er" role="alert"></p><button class="btn send" id="bsave">Сохранить</button>${i !== 'new' ? '<button class="lnk red" id="bdel">Удалить слайд</button>' : ''}</div>`;
  show($('edit'));
}
/* обрезка 4:3 */
function openCrop(src) {
  const im = new Image(); im.onerror = () => toast('Это фото не открылось, попробуйте другое');
  im.onload = () => {
    $('crop').innerHTML = '<div class="sh"><h2>Обрезать фото</h2><p class="sp">Двигайте фото пальцем.</p><div class="cbox"><canvas id="cv" width="1000" height="750"></canvas></div><label class="zoom">Крупнее<input type="range" id="cz" min="1" max="4" step="0.01" value="1"></label><div class="two"><button class="btn g" data-x>Отмена</button><button class="btn" id="cok">Готово</button></div></div>';
    const cv = $('cv'), x = cv.getContext('2d'), base = Math.max(1000 / im.width, 750 / im.height); let z = 1, ox = 0, oy = 0, p = null;
    const draw = () => { const w = im.width * base * z, h = im.height * base * z, lx = (w - 1000) / 2, ly = (h - 750) / 2; ox = Math.min(lx, Math.max(-lx, ox)); oy = Math.min(ly, Math.max(-ly, oy)); x.fillStyle = '#dde2e5'; x.fillRect(0, 0, 1000, 750); x.drawImage(im, 500 - w / 2 + ox, 375 - h / 2 + oy, w, h); };
    cv.onpointerdown = (e) => { p = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = (e) => { if (!p) return; const k = 1000 / cv.clientWidth; ox += (e.clientX - p[0]) * k; oy += (e.clientY - p[1]) * k; p = [e.clientX, e.clientY]; draw(); };
    cv.onpointerup = cv.onpointercancel = () => { p = null; };
    $('cz').oninput = (e) => { z = +e.target.value; draw(); };
    $('cok').onclick = () => { img = cv.toDataURL('image/jpeg', 0.78); $('pv').innerHTML = pic({ img }); $('pc').disabled = false; $('crop').close(); };
    draw(); show($('crop'));
  };
  im.src = src;
}
$('edit').addEventListener('change', (e) => { if (e.target.id !== 'pf' || !e.target.files[0]) return; const u = URL.createObjectURL(e.target.files[0]); e.target.value = ''; openCrop(u); });
$('own').addEventListener('change', (e) => { const k = e.target.dataset.kn; if (!k) return; const v = e.target.value.trim(); if (v) D.classes.find((c) => c.id === k).name = v; saved('Сохранено'); keep(() => {}); });
document.addEventListener('click', (e) => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset, done = (m) => { $('edit').close(); keep(() => saved(m)); };
  if ('x' in d) t.closest('dialog').close();
  else if (d.ot) { otab = d.ot; owner(); scrollTo(0, 0); }
  else if ('otx' in d) { otips = false; store.set('otips', false); owner(); toast('Подсказки вернутся по кнопке «?» вверху'); }
  else if (t.id === 'help') { otips = !otips; store.set('otips', otips); owner(); scrollTo(0, 0); }
  else if (d.obusy) busyEd(d.obusy);
  else if (t.id === 'badd' && range) { const c = car(ed); c.busy = merge([...c.busy, range]); range = null; bcal.reset(); t.disabled = true; $('binf').textContent = 'Отметили. Можно добавить ещё дни.'; blist(c); keep(() => saved('На сайте дни уже закрыты')); }
  else if (d.pdel) { const c = car(ed); c.busy.splice(+d.pdel, 1); bcal.reset(); blist(c); keep(() => saved('Дни снова свободны')); }
  else if ('oed' in d) carEd(d.oed);
  else if (d.ob) { banEd(d.ob === 'new' ? 'new' : +d.ob); }
  else if (t.id === 'pc') openCrop(img);
  else if (t.id === 'csave') {
    const n = $('en').value.trim(); if (!n) { $('er').textContent = 'Напишите название машины'; $('en').focus(); return; }
    const v = { name: n, cls: $('ek').value, price: Math.max(0, Math.round(+$('ep').value || 0)), seats: Math.min(20, Math.max(1, Math.round(+$('es').value || 5))), gear: $('eg').value.trim() || 'Автомат', desc: $('ed').value.trim(), hit: $('eh').checked, off: $('eo').checked, img };
    if (ed) Object.assign(car(ed), v); else D.cars.unshift({ id: uid(), busy: [], ...v }); done('Сохранено, на сайте уже видно');
  }
  else if (t.id === 'cdel' || t.id === 'bdel') {
    if (!d.sure) { d.sure = 1; t.textContent = 'Точно удалить? Нажмите ещё раз'; return; }
    if (t.id === 'cdel') { D.cars = D.cars.filter((c) => c.id !== ed); store.set('cart', store.get('cart', []).filter((x) => x !== ed)); } else D.banners.splice(ed, 1); done('Удалено');
  }
  else if (t.id === 'bsave') { const v = { title: $('bt').value.trim(), text: $('bx').value.trim(), img, car: $('bc').value }; if (!v.title) { $('er').textContent = 'Напишите заголовок'; return; } if (ed === 'new') D.banners.push(v); else D.banners[ed] = v; done('Сохранено, на сайте уже видно'); }
  else if ('kadd' in d) keep(() => { D.classes.push({ id: uid(), name: 'Новый раздел' }); saved('Раздел добавлен, назовите его'); });
  else if (d.kup) keep(() => { const i = +d.kup; [D.classes[i - 1], D.classes[i]] = [D.classes[i], D.classes[i - 1]]; saved('Порядок изменён'); });
  else if (d.kdel) { if (D.cars.some((c) => c.cls === d.kdel)) toast('Сначала перенесите машины в другой раздел'); else if (D.classes.length < 2) toast('Нужен хотя бы один раздел'); else keep(() => { D.classes = D.classes.filter((k) => k.id !== d.kdel); saved('Раздел удалён'); }); }
  else if ('reset' in d) { store.del('site'); D = fresh(); owner(); toast('Вернули как было'); }
});
$('edit').addEventListener('input', () => { if ($('er')) $('er').textContent = ''; });
document.addEventListener('click', (e) => { if (e.target.tagName === 'DIALOG' && e.target.id !== 'crop') e.target.close(); });
owner();
