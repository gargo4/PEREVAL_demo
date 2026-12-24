/* Общее для витрины и кабинета: данные, даты, календарь, память телефона. */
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
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('pr95_' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('pr95_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem('pr95_' + k); } catch (e) {} } };
const fresh = () => { const d = JSON.parse(JSON.stringify(SEED)); d.cars.forEach((c) => { c.busy = c.busy.map(([a, b]) => [plus(NOW, a), plus(NOW, b)]); }); return d; };
let D = store.get('site', null) || fresh();
D.cars.forEach((c) => { c.busy = c.busy.filter((b) => b[1] >= NOW); });
const car = (id) => D.cars.find((c) => c.id === id);
const commit = () => store.set('site', D);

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

const pic = (c) => c.img ? `<img src="${esc(c.img)}" alt="${esc(c.name || '')}" loading="lazy">` : '<span class="noimg">Фото скоро</span>';
