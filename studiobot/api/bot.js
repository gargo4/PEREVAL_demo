// Бот ANTRACIT Studio: собирает заявки на сайт и пересылает их владельцу.
// Ничего не хранит: выбор клиента едет прямо в кнопках.
const crypto = require('crypto');
const TOKEN = process.env.BOT_TOKEN || '';
const OWNER = String(process.env.OWNER_ID || '').trim();
const LS = 'antracit_develoopment';
const SECRET = crypto.createHash('sha256').update('antracit' + TOKEN).digest('hex').slice(0, 40);

const NISHA = ['🍰 Кондитер', '🚗 Прокат авто', '✨ Детейлинг, автосервис', '☕ Кафе, доставка', '🛍 Магазин', '💡 Другое'];
const ZADACHA = ['Каталог с ценами', 'Приём заказов', 'Запись и бронь', 'Всё вместе', 'Пока не знаю'];
const SAIT = ['Сайта нет', 'Есть, но старый', 'Только соцсети'];

const esc = s => String(s ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
async function tg(method, body) {
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body)
  });
  const j = await r.json().catch(() => ({ ok: false }));
  if (!j.ok) console.error(method, j.error_code, j.description);
  return j;
}
const say = (id, text, kb, more) => tg('sendMessage', {
  chat_id: id, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true },
  ...(kb ? { reply_markup: { inline_keyboard: kb } } : {}), ...more
});
const rows = (list, pre, n = 2) => {
  const b = list.map((t, i) => ({ text: t, callback_data: `${pre}:${i}` })), o = [];
  while (b.length) o.push(b.splice(0, n));
  return o;
};
const who = u => `<b>${esc([u.first_name, u.last_name].filter(Boolean).join(' ') || 'Без имени')}</b>` +
  (u.username ? ` @${esc(u.username)}` : ` (<a href="tg://user?id=${u.id}">открыть чат</a>)`);

const hello = id => say(id,
  '<b>ANTRACIT Studio</b>\n\nДелаем сайты для малого бизнеса: каталог, цены, заказ и бронь. Чтобы клиент выбрал сам, пока вы работаете.\n\nТри коротких вопроса, и я передам заявку. Чем вы занимаетесь?',
  [...rows(NISHA, 'n'), [{ text: '👀 Посмотреть примеры', callback_data: 'ex' }]]);
const examples = id => say(id,
  '<b>Примеры наших работ</b>\n\nЭто демо, можно всё нажимать: выбрать товар, дату, оформить заказ.',
  [[{ text: '🍰 Кондитерская', url: 'https://cakesdemo.vercel.app' }], [{ text: '🚗 Прокат авто', url: 'https://perevaldemo.vercel.app' }],
   [{ text: '✍️ Оставить заявку', callback_data: 'go' }]]);

async function onButton(q) {
  const id = q.message?.chat?.id, [k, ...a] = String(q.data || '').split(':'), v = a.map(Number);
  await tg('answerCallbackQuery', { callback_query_id: q.id });
  if (!id) return;
  const ok = (l, i) => Number.isInteger(i) && i >= 0 && i < l.length;
  const edit = (text, kb) => tg('editMessageText', { chat_id: id, message_id: q.message.message_id, text, parse_mode: 'HTML', reply_markup: { inline_keyboard: kb } });
  if (k === 'go') return hello(id);
  if (k === 'ex') return examples(id);
  if (k === 'n' && ok(NISHA, v[0])) return edit(`${NISHA[v[0]]}\n\nЧто вам нужнее всего?`, rows(ZADACHA, `z:${v[0]}`));
  if (k === 'z' && ok(NISHA, v[0]) && ok(ZADACHA, v[1])) return edit(`${NISHA[v[0]]}\n${ZADACHA[v[1]]}\n\nСайт у вас уже есть?`, rows(SAIT, `s:${v[0]}:${v[1]}`, 1));
  if (k === 's' && ok(NISHA, v[0]) && ok(ZADACHA, v[1]) && ok(SAIT, v[2])) {
    if (OWNER) await say(OWNER, `🔔 <b>Новая заявка</b>\n${who(q.from)}\n\n${NISHA[v[0]]}\nНужно: ${ZADACHA[v[1]]}\n${SAIT[v[2]]}\n\nОтветь реплаем, и ответ уйдёт клиенту.\n#u${q.from.id}`);
    return edit(`Записал:\n${NISHA[v[0]]}\n${ZADACHA[v[1]]}\n${SAIT[v[2]]}\n\n<b>Последнее.</b> Напишите сюда одним сообщением, как называется ваше дело, и пришлите ссылку на соцсети, если есть. Можно с фото.\n\nПосмотрим и бесплатно покажем, как может выглядеть ваш сайт.`, []);
  }
}

async function onMessage(m) {
  if (m.chat.type !== 'private') return;
  const id = m.chat.id, t = (m.text || '').trim();
  if (t === '/myid') return say(id, `Твой ID: <code>${id}</code>`);
  if (OWNER && String(id) === OWNER && m.reply_to_message) {
    const r = m.reply_to_message, u = /#u(\d+)\s*$/.exec(r.text || r.caption || '');
    if (!u) return say(id, 'Ответь реплаем на сообщение, внизу которого есть #u и цифры.');
    const s = await tg('copyMessage', { chat_id: u[1], from_chat_id: id, message_id: m.message_id });
    return say(id, s.ok ? '✅ Отправлено клиенту' : '⚠️ Не дошло. Возможно, клиент остановил бота.');
  }
  if (/^\/start/.test(t)) return hello(id);
  if (t === '/primery') return examples(id);
  if (t[0] === '/') return hello(id);
  if (OWNER && String(id) === OWNER) return say(id, 'Чтобы ответить клиенту, сделай реплай на его сообщение. Посмотреть бота глазами клиента: /start');
  if (!OWNER) return say(id, `Напишите нам напрямую: @${LS}`);
  const h = await say(OWNER, `💬 ${who(m.from)}\n\n${m.text ? esc(m.text).slice(0, 3500) : 'Прислал файл или фото, оно ниже 👇'}\n\n#u${id}`);
  if (!m.text && h.ok) await tg('copyMessage', { chat_id: OWNER, from_chat_id: id, message_id: m.message_id, reply_parameters: { message_id: h.result.message_id } });
  if (m.media_group_id && !m.caption) return;           // альбом: благодарим один раз
  return say(id, h.ok ? 'Спасибо, передал! Ответим прямо сюда.' : `Что-то не отправилось. Напишите нам напрямую: @${LS}`);
}

async function setup() {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL, o = {};
  o.webhook = (await tg('setWebhook', { url: `https://${host}/api/bot`, secret_token: SECRET, allowed_updates: ['message', 'callback_query'], drop_pending_updates: true })).ok;
  o.name = (await tg('setMyName', { name: 'ANTRACIT Studio' })).ok;
  o.about = (await tg('setMyShortDescription', { short_description: 'Сайты для малого бизнеса. Каталог, заказ, бронь. Заявка за минуту.' })).ok;
  o.description = (await tg('setMyDescription', { description: 'Клиенты пишут, когда вы работаете?\n\nСделаем сайт, где они сами выберут, посмотрят цену и оставят заказ.\n\nНажмите «Старт», это три коротких вопроса.' })).ok;
  o.commands = (await tg('setMyCommands', { commands: [{ command: 'start', description: 'Оставить заявку' }, { command: 'primery', description: 'Примеры работ' }] })).ok;
  return o;
}

module.exports = async (req, res) => {
  if (req.method === 'GET') {
    const st = { token: !!TOKEN, owner: !!OWNER };
    if ('setup' in (req.query || {}) && TOKEN) st.setup = await setup();
    return res.status(200).json(st);
  }
  if (!TOKEN || req.headers['x-telegram-bot-api-secret-token'] !== SECRET) return res.status(401).end();
  try {
    const u = req.body || {};
    if (u.callback_query) await onButton(u.callback_query);
    else if (u.message) await onMessage(u.message);
  } catch (e) { console.error(e); }
  res.status(200).end();                                 // иначе Telegram будет слать повторно
};
