'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const root = document.documentElement;
const mobile = matchMedia('(max-width: 1000px)');
const dark = matchMedia('(prefers-color-scheme: dark)');

function theme(value) {
  root.dataset.theme = value;
  const label = value === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему';
  $('#theme').setAttribute('aria-label', label);
  $('#theme').title = label;
  document.querySelector('meta[name=theme-color]').content = value === 'dark' ? '#10211c' : '#f8f6ef';
}
theme(root.dataset.theme || (dark.matches ? 'dark' : 'light'));
$('#theme').onclick = () => {
  theme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  try { localStorage.setItem('lub-theme', root.dataset.theme); } catch {}
};
const menu = $('.menu-btn');
function navigation(open = false) {
  $('#nav').hidden = mobile.matches && !open;
  menu.setAttribute('aria-expanded', String(open));
  $('#header').classList.toggle('open', open);
}
navigation();
menu.onclick = () => {
  navigation($('#nav').hidden);
  if (!$('#nav').hidden) $('#nav a').focus({preventScroll:true});
};
mobile.addEventListener('change', () => navigation());
document.addEventListener('click', event => {
  if (!event.target.closest('header') || event.target.closest('header a')) navigation();
});
document.addEventListener('focusin', e => { if (!e.target.closest('header')) navigation(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    navigation();
    menu.focus();
  }
});
new IntersectionObserver(([entry]) => {
  $('#header').classList.toggle('solid', !entry.isIntersecting);
}, {rootMargin:'0px 0px 0px 0px'}).observe($('.head-anchor'));
new IntersectionObserver(([entry]) => {
  $('.quick-total').classList.toggle('pinned', entry.isIntersecting);
}, {rootMargin:'0px 0px -165px 0px'}).observe($('.options'));

const photos = {
  bank: 'Гриль-домик среди берёз на берегу Лубьи',
  furako: 'Купель фурако у воды',
  standard: 'Деревянная баня-бочка',
  comfort: 'Синяя баня под снегом',
  yard: 'Баня и купель с высоты',
  deck: 'На террасе у бани',
  hot: 'Зимний вечер в купели',
  winter: 'Заснеженные гриль-домики',
  fire: 'Очаг в гриль-домике',
  table: 'В тёплой беседке',
  boat: 'Прогулка по Лубье',
  kayaks: 'На каяках вдоль берега',
  paddle: 'У воды на территории клуба',
  bend: 'Остров на реке Лубье',
  river: 'Осень во Всеволожске',
  snow: 'Вид на клуб и замёрзшую реку'
};
const seasons = {
  summer: {cover:['bank','boat','furako'], grid:['boat','kayaks','bend','river'],
    info:'Летом здесь ходят по реке на лодках и каяках. Если хотите выйти на воду, заранее уточните, работает ли прокат.'},
  winter: {cover:['winter','yard','fire'], grid:['snow','hot','deck','winter'],
    info:'Зимой на Лубье можно покататься на коньках. Перед поездкой позвоните в клуб и узнайте, открыт ли каток в выбранный день.'}
};
const photoURL = (key, suffix='') => 'assets/photos/' + key + suffix;
const heroWidths = {bank:1740,winter:1680,boat:1600,furako:1280,yard:1600,fire:1000};
const number = n => String(n).padStart(2, '0');
function setPhoto(btn, key) {
  const img = btn.querySelector('img');
  btn.dataset.photo = key;
  btn.setAttribute('aria-label','Увеличить фото. ' + photos[key]);
  img.alt = photos[key];
  const path = photoURL(key);
  btn.querySelector('source').srcset = path + '-xs.avif 480w, ' + path + '-sm.avif 800w';
  img.src = path + '-sm.webp';
}
let season = 'summer', frame = 0, version = 0;
async function showFrame(index) {
  const {cover} = seasons[season];
  const v = ++version;
  frame = (index + cover.length) % cover.length;
  const key = cover[frame];
  const old = $('.landscape .show');
  const next = $('.landscape img:not(.show)');
  $('#slideNo').textContent = number(frame + 1);
  $('.count i').style.setProperty('--pos', frame);
  $('#frameText').textContent = photos[key];
  if (old.dataset.key === key) return;
  next.dataset.key = key;
  const path = photoURL(key);
  const [portrait, full] = next.parentElement.querySelectorAll('source');
  portrait.srcset = path + '-portrait.avif';
  full.srcset = path + '-sm.avif 800w, ' + path + '.avif ' + heroWidths[key] + 'w';
  next.srcset = path + '-sm.webp 800w, ' + path + '.webp ' + heroWidths[key] + 'w';
  next.src = path + '.webp';
  try { await next.decode(); } catch { return; }
  if (version !== v) return;
  old.alt = '';
  next.alt = photos[key];
  old.classList.remove('show');
  next.classList.add('show');
}
function changeSeason(value) {
  if (season === value) return;
  root.dataset.season = season = value;
  $$('button[data-season]').forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.season === season));
  $('#seasonText').textContent = seasons[season].info;
  $$('.mosaic .photo').forEach((btn, i) => setPhoto(btn, seasons[season].grid[i]));
  showFrame(0);
}
$$('button[data-season]').forEach(btn => btn.onclick = () => changeSeason(btn.dataset.season));
$$('[data-slide]').forEach(btn => btn.onclick = () => showFrame(frame + Number(btn.dataset.slide)));

const viewer = $('#viewer');
let images = [], position = 0;
function view(i) {
  position = (i + images.length) % images.length;
  const key = images[position];
  $('#large').alt = $('#caption').textContent = photos[key];
  $('.canvas source').srcset = photoURL(key,'.avif');
  $('#large').src = photoURL(key,'.webp');
  $('#photoNo').textContent = number(position + 1) + ' / ' + images.length;
}
function openPhoto(key) {
  images = [...new Set([...seasons[season].grid, ...Object.keys(photos)])];
  view(images.indexOf(key));
  viewer.showModal();
}
$$('.photo').forEach(btn => btn.onclick = () => openPhoto(btn.dataset.photo));
$('#gallery').onclick = () => openPhoto(seasons[season].grid[0]);
$('#close').onclick = () => viewer.close();
viewer.onclick = e => {if (e.target === viewer || e.target.matches('.canvas')) viewer.close();};
$$('[data-view]').forEach(btn => btn.onclick = () => view(position + Number(btn.dataset.view)));
viewer.onkeydown = e => {
  if (e.key === 'ArrowLeft') view(position - 1);
  if (e.key === 'ArrowRight') view(position + 1);
};
function swipe(box, handler) {
  let point;
  box.addEventListener('touchstart', e => {point = e.touches.length === 1 ? e.touches[0] : null;}, {passive:true});
  box.addEventListener('touchend', e => {
    if (!point) return;
    const dx = point.clientX - e.changedTouches[0].clientX;
    const dy = point.clientY - e.changedTouches[0].clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.5)) handler(Math.sign(dx));
    point = null;
  }, {passive:true});
}
swipe($('.canvas'), step => view(position+step));
swipe($('#home'), step => showFrame(frame+step));

const quotes = $$('.quotes figure');
let author = 0;
function showQuote(step) {
  author = (author + step + quotes.length) % quotes.length;
  quotes.forEach((q,i) => q.hidden = author !== i);
}
$$('[data-quote]').forEach(btn => btn.onclick = () => showQuote(+btn.dataset.quote));
swipe($('.quotes'), showQuote);

$('#openMap').onclick = () => {
  const frame = document.createElement('iframe');
  frame.title = 'ЛубЪянка на карте Всеволожска';
  frame.src = 'https://www.openstreetmap.org/export/embed.html?bbox=30.6698,60.0129,30.6858,60.0209&layer=mapnik&marker=60.01687,30.67781';
  $('#map').replaceChildren(frame);
  frame.focus({preventScroll:true});
};

const money = v => new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(v) + ' ₽';
$$('[data-rate]').forEach(el => {
  const value = el.dataset.rate.split('.').reduce((obj, key) => obj[key], rates);
  el.textContent = money(value) + (el.closest('.rent') ? ' за день' : '');
});
const bathNames = {standard:'Стандарт',comfort:'Повышенный комфорт'};
const waterNames = {none:'Без купели',cold:'Холодная купель',hot:'Горячая купель',herbs:'Купель с добавками'};
const state = {people:4, hours:3};
let draft = '';
function render() {
  $('#manual').hidden = true;
  $('#vkHint').hidden = false;
  $('#message').value = '';
  const bath = $('input[name=bath]:checked').value;
  const water = $('input[name=water]:checked').value;
  const rate = rates[bath];
  $('#adjust').hidden = state.people <= rate.capacity;
  if (state.people > rate.capacity) {
    state.people = rate.capacity;
    $('#adjust').textContent = 'Число гостей изменено на 4. Для 5 или 6 гостей выберите повышенный комфорт.';
  }
  const {hours, people} = state;
  $('#people').value = people;
  $('#hours').value = hours;
  $('#limit').textContent = 'До ' + rate.capacity + ' человек';
  $$('[data-step]').forEach(btn => {
    const field = btn.dataset.step;
    const min = field === 'hours' ? 2 : 1;
    const max = field === 'hours' ? 12 : rate.capacity;
    btn.disabled = +btn.value === 1 ? state[field] >= max : state[field] <= min;
  });
  const result = quote(bath,people,hours,water);
  const visitors = people + (people === 1 ? ' гость' : people < 5 ? ' гостя' : ' гостей');
  const duration = hours + (hours < 5 ? ' часа' : ' часов');
  $('#summary').textContent = bathNames[bath] + ' · ' + visitors + ' · ' + duration;
  const lines = [
    ['Первые 2 часа', result.base],
    [people > 2 ? 'Доп. гости · ' + (people-2) + ' × ' + money(rate.guest) : 'Доплата за гостей', result.guests],
    [hours > 2 ? 'Доп. часы · ' + (hours-2) + ' × ' + money(rates.hour) : 'Продление', result.extension],
    [waterNames[water], result.waterCost]
  ];
  $('#items').replaceChildren(...lines.map(([label, amount]) => {
    const row = document.createElement('div');
    const dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = money(amount);
    row.append(dt,dd);
    return row;
  }));
  $('#sum').textContent = $('#quickSum').textContent = money(result.total);
  $('#share').textContent = (result.total % people ? '≈ ' : '') + money(result.share);
  const group = ['', 'одного гостя', 'двоих', 'троих', 'четверых', 'пятерых', 'шестерых'][people];
  const pool = {none:'Без купели',cold:'С холодной купелью',hot:'С горячей купелью',herbs:'За баню и купель с добавками'};
  draft = 'Здравствуйте! Подскажите, когда можно снять баню "' + bathNames[bath] +
    '" на ' + duration + ' для ' + group + '?\n' + pool[water] +
    ' на сайте получилось ' + money(result.total) + '. Цена верная?';
}
$$('[data-step]').forEach(btn => btn.onclick = () => {
  state[btn.dataset.step] += Number(btn.value);
  render();
});
$$('.options input').forEach(el => el.onchange = render);
$$('[data-bath]').forEach(el => el.onclick = () => {
  $('input[name=bath][value=' + el.dataset.bath + ']').checked = true;
  render();
});
// vk.me opens the club dialog but doesn't forward the draft. Finish the write
// while this page has focus. A same-tab navigation avoids pop-up blocking.
$('#toVK').onclick = async () => {
  const button = $('#toVK');
  const message = draft;
  button.disabled = true;
  try {
    await navigator.clipboard.writeText(message);
  } catch {
    if (draft !== message) return;
    $('#message').value = message;
    $('#manual').hidden = false;
    $('#vkHint').hidden = true;
    $('#message').focus();
    $('#message').select();
    return;
  } finally {
    button.disabled = false;
  }
  if (draft === message) window.location.assign($('#manual a').href);
};
render();
window.addEventListener('pageshow',render);
