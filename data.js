/* Стартовые данные. Владелец меняет их в кабинете; здесь то, с чего сайт начинается.
   busy: дни от сегодня [с, по] включительно, чтобы демо не устаревало. */
const SHOP = {
  name: 'Перевал', what: 'Прокат авто', city: 'Грозный',
  wa: '',      // номер для заявок: '79280000000'. Пусто: WhatsApp спросит, кому отправить
  phone: '',   // '+7 928 000-00-00'
  places: ['Заберу сам', 'Аэропорт Грозный', 'Привезти по адресу'],
  extras: ['Детское кресло', 'С водителем', 'Украсить на свадьбу'],
};
const SEED = {
  // первый раздел открывается сразу
  classes: [{ id: 'biz', name: 'Бизнес' }, { id: 'pre', name: 'Премиум' }, { id: 'eco', name: 'Эконом' }],
  cars: [
    { id: 'camry70', name: 'Тойота Камри 70', cls: 'biz', gear: 'Автомат', seats: 5, price: 10000, img: 'img/camry70.jpg', hit: true, desc: 'Кожаный салон, климат, камера.', busy: [[6, 9]] },
    { id: 'camry80', name: 'Тойота Камри 80', cls: 'biz', gear: 'Гибрид, автомат', seats: 5, price: 15000, img: 'img/camry80.jpg', desc: 'Новый кузов, гибрид, мало ест.', busy: [] },
    { id: 'e63', name: 'Мерседес E 63 AMG', cls: 'pre', gear: 'Автомат', seats: 5, price: 30000, img: 'img/e63.jpg', desc: 'Полный привод, панорама.', busy: [[1, 5]] },
    { id: 's223', name: 'Мерседес S-класс', cls: 'pre', gear: 'С водителем', seats: 4, price: 0, img: 'img/s223.jpg', desc: 'Длинная база. Свадьбы, встречи, гости.', busy: [] },
    { id: 'granta', name: 'Лада Гранта', cls: 'eco', gear: 'Автомат', seats: 5, price: 3500, img: 'img/granta.jpg', desc: '', busy: [] },
    { id: 'logan', name: 'Рено Логан', cls: 'eco', gear: 'Автомат', seats: 5, price: 4000, img: 'img/logan.jpg', desc: '', busy: [] },
    { id: 'rio', name: 'Киа Рио', cls: 'eco', gear: 'Автомат', seats: 5, price: 5000, img: 'img/rio.jpg', desc: '', busy: [[8, 10]] },
    { id: 'solaris', name: 'Хендай Солярис', cls: 'eco', gear: 'Автомат', seats: 5, price: 5500, img: 'img/solaris.jpg', desc: '', busy: [[0, 3]] },
  ],
  banners: [
    { title: 'Машина на ваши даты', text: 'Поставьте дни, и видно, что свободно.', img: 'img/camry70.jpg', car: '' },
    { title: 'Новая Камри 80', text: 'Гибрид. Для дороги и для города.', img: 'img/camry80.jpg', car: 'camry80' },
    { title: 'S-класс с водителем', text: 'Свадьба, гости, встреча в аэропорту.', img: 'img/s223.jpg', car: 's223' },
  ],
};
