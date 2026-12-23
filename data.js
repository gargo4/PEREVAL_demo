/* Всё, что меняется под клиента, лежит здесь. img: 'img/имя.jpg' — фото; пусто — рисунок кузова. */
const SHOP = {
  name: 'Перевал', what: 'Прокат авто', city: 'Грозный',
  wa: '',            // номер для заявок, например '79280000000'. Пусто — WhatsApp спросит, кому отправить
  phone: '', address: '',
  places: ['Заберу сам', 'Аэропорт Грозный', 'Привезти по адресу'],
};
/* busy: через сколько дней от сегодня занята [с, по] — чтобы демо не устаревало */
const CARS = [
  { id: 'granta',  name: 'Лада Гранта',       cls: 'eco', body: 'sedan', color: '#e8eaeb', gear: 'Автомат', seats: 5, price: 3500,  img: 'img/granta.jpg' },
  { id: 'logan',   name: 'Рено Логан',        cls: 'eco', body: 'sedan', color: '#c9ced3', gear: 'Автомат', seats: 5, price: 4000,  img: 'img/logan.jpg' },
  { id: 'rio',     name: 'Киа Рио',           cls: 'eco', body: 'sedan', color: '#e8eaeb', gear: 'Автомат', seats: 5, price: 5000,  img: 'img/rio.jpg' },
  { id: 'solaris', name: 'Хендай Солярис',    cls: 'eco', body: 'sedan', color: '#e8eaeb', gear: 'Автомат', seats: 5, price: 5500,  img: 'img/solaris.jpg', busy: [0, 3] },
  { id: 'camry70', name: 'Тойота Камри 70',   cls: 'biz', body: 'sedan', color: '#c9ced3', gear: 'Автомат', seats: 5, price: 10000, img: 'img/camry70.jpg', hit: true },
  { id: 'camry80', name: 'Тойота Камри 80',   cls: 'biz', body: 'sedan', color: '#e8eaeb', gear: 'Гибрид, автомат', seats: 5, price: 15000, img: 'img/camry80.jpg' },
  { id: 'e63',     name: 'Мерседес E 63 AMG', cls: 'pre', body: 'sedan', color: '#23272b', gear: 'Автомат', seats: 5, price: 30000, img: 'img/e63.jpg', busy: [1, 5] },
  { id: 's223',    name: 'Мерседес S-класс',  cls: 'pre', body: 'sedan', color: '#23272b', gear: 'С водителем', seats: 4, price: 0, img: 'img/s223.jpg' },
];
const CLASSES = [['biz', 'Бизнес'], ['pre', 'Премиум'], ['eco', 'Эконом'], ['all', 'Все']]; // первый открывается сразу;
