const main = document.querySelector('main');
const icons = {
  learn: 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  review: 'M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v5l3 2',
  jobs: 'M3 7h18v13H3zM8 7V4h8v3M3 11q9 5 18 0M12 12v3',
  next: 'M9 5l7 7-7 7', back: 'M20 12H4m7-7-7 7 7 7', arrow: 'M4 12h16m-7-7 7 7-7 7',
  cube: 'M12 2l10 5v10l-10 5-10-5V7zM2 7l10 5 10-5M12 12v10M7 5l10 5',
  code: 'M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18',
  form: 'M2 4h20v16H2zM2 9h20M8 9v11M5 6.5h1',
  data: 'M3 6a9 4 0 1 1 18 0 9 4 0 1 1-18 0v12a9 4 0 0 0 18 0V6M3 12a9 4 0 0 0 18 0',
  table: 'M3 4h18v16H3zM3 9h18M3 14h18M10 9v11',
  link: 'M10 14a5 5 0 0 1 0-7l3-3a5 5 0 0 1 7 7l-2 2M14 10a5 5 0 0 1 0 7l-3 3a5 5 0 0 1-7-7l2-2'
};
const icon = name => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const art = `<div class="hero-art"><svg viewBox="0 0 300 230" aria-hidden="true">
<g stroke="#292c24" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<g transform="rotate(13 163 118)"><rect x="106" y="33" width="147" height="164" rx="12" fill="#30342a"/>
<rect x="99" y="26" width="147" height="164" rx="12" fill="#f69776"/><path d="M101 55h142"/></g>
<g transform="rotate(-10 133 119)"><rect x="54" y="49" width="158" height="145" rx="12" fill="#2c3028"/>
<rect x="49" y="43" width="158" height="145" rx="12" fill="#fffdf3"/>
<path d="M49 73h158M64 59h1m8 0h1m8 0h1" stroke-width="4"/>
<path d="M99 93l-17 14 17 14m51-28 17 14-17 14m-18-33-14 39" stroke-width="6"/>
<path d="M77 146h92M77 160h65" stroke="#969e90" stroke-width="6"/></g>
<circle cx="206" cy="164" r="31" fill="#b9dd9a"/><path d="M191 163l10 11 19-21" stroke-width="6"/>
<path d="M35 32v20m-10-10h20M267 140v14m-7-7h14"/></g></svg></div>`;
const modules = window.COURSE;
const lessons = modules.flatMap(group => group.lessons.map(lesson => ({
  ...lesson, group, cards: lesson.cards.map((card, i) => ({...card, id: group.id + '/' + lesson.id + '/' + i}))
})));
const cards = lessons.flatMap(lesson => lesson.cards);
const storageKey = '1c-practice:' + location.pathname.replace(/index\.html$/, '');
let progress = {};
let saved = true;
try {
  progress = JSON.parse(localStorage.getItem(storageKey)) || {};
} catch { saved = false; }

const learned = card => progress[card.id]?.step > 0;
const complete = lesson => lesson.cards.every(learned);
const due = () => cards.filter(card => progress[card.id]?.due <= Date.now())
  .sort((a,b) => progress[a.id].due - progress[b.id].due);
const link = lesson => '#lesson/' + lesson.group.id + '/' + lesson.id;
const back = (href, label) => `<a class="back" href="${href}">${icon('back')}${label}</a>`;
const header = (title, text) => `<header><h1>${title}</h1><p>${text}</p></header>`;
const button = (href, label) => `<a class="btn" href="${href}">${label}${icon('arrow')}</a>`;
const escapeText = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const colors = ['#e1e9d8','#e3e7fb','#fae2cf','#daeaf2','#f7edc6','#eedff4','#e3e9de'];
function row(href, title, meta, index) {
  const symbol = ['cube','code','form','data','table','link','jobs'][index] || 'learn';
  return `<a class="row" href="${href}"><span class="tile" style="--t:${colors[index] || colors[0]}">${icon(symbol)}</span>
    <div><h3>${title}</h3><span class="meta">${meta}</span></div><span class="tail">${icon('next')}</span></a>`;
}

function home() {
  const next = lessons.find(lesson => !complete(lesson));
  const count = due().length;
  const title = count ? 'Вопросов к повторению: ' + count : next?.title || 'Все темы пройдены';
  const action = count ? button('#practice','Повторить') : next ?
    button(link(next), next.cards.some(card => progress[card.id]) ? 'Продолжить' : 'Начать урок') : button('#review','К повторению');
  return header('Моё обучение','Подготовка к собеседованию на разработчика 1С') +
    `<section class="hero"><div class="hero-copy"><div class="eyebrow">${count ? 'На сегодня' : next?.group.title || 'Практика'}</div>
    <h2>${title}</h2>${action}</div>${art}</section>
    <div class="section-head"><h2>Программа</h2><span>Уроки · ${lessons.filter(complete).length} из ${lessons.length}</span></div>
    <div class="modules">${modules.map((group,i) => {
      const list = lessons.filter(item => item.group === group);
      return row('#group/' + group.id,group.title,'Пройдено уроков: ' + list.filter(complete).length + ' из ' + list.length,i);
    }).join('')}</div>`;
}

function topic(group) {
  return back('#learn','Программа') + header(group.title,group.description) +
    '<div class="modules">' + lessons.filter(item => item.group === group).map(lesson =>
      row(link(lesson),lesson.title,'Решено: ' + lesson.cards.filter(learned).length + ' из ' + lesson.cards.length)
    ).join('') + '</div>';
}

function review() {
  const count = due().length;
  const upcoming = cards.map(card => progress[card.id]?.due).filter(time => time > Date.now());
  const message = upcoming.length ? 'Следующее повторение ' + new Date(Math.min(...upcoming)).toLocaleString('ru-RU',{day:'numeric', month:'long',hour:'2-digit',minute:'2-digit'}) :
    'После первого урока сюда попадут вопросы для повторения.';
  return header('Повторение','Прочитай материал и выбери один из трёх ответов.') +
    `<div class="panel"><h2>${count ? 'Пора повторить: ' + count : 'Сейчас очередь пуста'}</h2>
    <p>${count ? 'Сначала идут вопросы, которые ждут дольше всего.' : message}</p>
    ${count ? button('#practice','Начать повторение') : button('#learn','К программе')}</div>
    <div class="panel"><h2>Пробное собеседование</h2><p>Пять случайных вопросов из разных тем. Перед каждым вопросом будет короткое объяснение.</p>
    ${button('#interview','Начать')}</div>`;
}

function jobs() {
  return header('Вакансии','Какие навыки пригодятся на старте и что спрашивают у опытных разработчиков') +
    window.VACANCIES.map(([title,text,site,url]) => `<article class="panel"><h2>${title}</h2><p>${text}</p>
      <a class="source" href="${url}" target="_blank" rel="noopener">Вакансия на ${site} ↗</a></article>`).join('');
}

const stamp = symbol => `<div class="stamp"><svg viewBox="0 0 80 80" aria-hidden="true">
  <g stroke="#292c24" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <g class="spark" fill="#ffdb58"><path d="M66 2l2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/>
    <path d="M6 17h10m-5-5v10M68 58h8m-4-4v8"/></g>
    <circle cx="40" cy="42" r="28" fill="${symbol === 'learn' ? '#ffdb58' : '#b9dd9a'}"/>
    <path transform="translate(22 24) scale(1.5)" fill="none" stroke-width="2"
      d="${symbol === 'learn' ? icons.learn : 'M5 12l5 5L20 7'}"/>
  </g></svg></div>`;

function start(list, title, exit) {
  const queue = [...list];
  let index = 0;
  let correct = 0;
  main.innerHTML = `<section class="session">${back(exit,'Выйти')}<div class="eyebrow">${title}</div>
    <div class="bar"><i style="width:0%"></i></div><div class="small"></div><div class="stage"></div></section>`;
  const stage = main.querySelector('.stage');
  const label = main.querySelector('.small');
  const bar = main.querySelector('.bar i');

  function display(type, content) {
    stage.innerHTML = `<article class="panel ${type}">${content}</article>`;
    stage.querySelector('h2').focus({preventScroll:true});
    window.scrollTo(0,0);
  }

  function study() {
    const card = queue[index];
    if (!card) {
      label.textContent = 'Занятие завершено';
      display('finish', `${stamp('check')}<h2 tabindex="-1">Верно с первой попытки: ${correct} из ${list.length}</h2>
        <p>${list.every(learned) ? 'Все вопросы разобраны. Следующая тренировка появится в разделе «Повторение».' :
          'Остались ошибки. Эти вопросы уже доступны в разделе «Повторение».'}</p>${button(exit,'Вернуться')}`);
      return;
    }
    label.textContent = index < list.length ? `Материал · ${index+1} из ${list.length}` : 'Работа над ошибками · Материал';
    display('study', `${stamp('learn')}<h2 tabindex="-1">${escapeText(card.topic)}</h2>
      <p>${escapeText(card.theory)}</p>
      <button class="btn">К вопросу ${icon('arrow')}</button>`);
    stage.querySelector('button').onclick = () => quiz(card);
  }

  function quiz(card) {
    const options = [...card.options];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i+1));
      [options[i],options[j]] = [options[j],options[i]];
    }
    label.textContent = index < list.length ? `Вопрос ${index+1} из ${list.length}` : 'Работа над ошибками · Вопрос';
    display('quiz', `<h2 tabindex="-1">${escapeText(card.q)}</h2>
      <div class="choices">${options.map((option,i) =>
        `<button class="choice" aria-pressed="false"><b>${i+1}</b><span>${escapeText(option)}</span></button>`
      ).join('')}</div>
      <div class="answer" role="status" hidden></div>
      <button class="btn" disabled>Проверить</button>`);
    const choices = stage.querySelectorAll('.choice');
    const action = stage.querySelector('.btn');
    const answer = stage.querySelector('.answer');
    let selected;
    choices.forEach((choice,i) => {
      choice.onclick = () => {
        choices[selected]?.setAttribute('aria-pressed','false');
        selected = i;
        choice.setAttribute('aria-pressed','true');
        action.disabled = false;
      };
    });
    action.onclick = () => {
      const right = options.indexOf(card.options[0]);
      const success = selected === right;
      choices.forEach(choice => { choice.disabled = true; });
      choices[right].classList.add('right');
      if (!success) choices[selected].classList.add('wrong');
      if (index < list.length) {
        if (success) correct++;
        else queue.push(card);
      }
      const step = success ? Math.min((progress[card.id]?.step || 0) + 1, 5) : 0;
      progress[card.id] = {step, due: Date.now() + [0,1,3,7,14,30][step] * 86400000};
      try { localStorage.setItem(storageKey,JSON.stringify(progress)); } catch { saved = false; warn(); }
      index++;
      bar.style.width = 100 * index / queue.length + '%';
      answer.classList.add(success ? 'good' : 'bad');
      answer.hidden = false;
      answer.innerHTML = `<h3>${success ? 'Верно!' : 'Верный ответ — ' + escapeText(options[right])}</h3>
        <p>${escapeText(card.a)}</p>`;
      action.textContent = index === queue.length ? 'К результатам' : 'Дальше';
      action.onclick = study;
      action.scrollIntoView({block:'nearest'});
    };
  }
  study();
}

function warn() {
  if (!saved && !main.querySelector('.warn')) main.insertAdjacentHTML('afterbegin','<p class="warn">Хранилище недоступно. Прогресс сохранится только до перезагрузки.</p>');
}

function render() {
  const [page,id] = location.hash.slice(1).split('/');
  const group = modules.find(item => item.id === id);
  const lesson = lessons.find(item => link(item) === location.hash);
  const section = ['review','practice','interview'].includes(page) ? 'review' : page === 'jobs' ? 'jobs' : 'learn';
  document.querySelector('nav').innerHTML = [['learn','Обучение'],['review','Повторение'],['jobs','Вакансии']].map(([key,title]) =>
    `<a href="#${key}" ${section === key ? 'aria-current="page"' : ''}>${icon(key)}${title}</a>`).join('');
  if (lesson) {
    const pending = lesson.cards.filter(card => !learned(card));
    start(pending.length ? pending : lesson.cards,lesson.title,'#group/' + group.id);
  } else if (page === 'interview') {
    const pool = [...modules];
    const sample = Array.from({length:5}, () => {
      const [group] = pool.splice(Math.floor(Math.random()*pool.length),1);
      const list = group.lessons.flatMap(item => lessons.find(lesson => lesson.group === group && lesson.id === item.id).cards);
      return list[Math.floor(Math.random()*list.length)];
    });
    start(sample,'Собеседование','#review');
  } else if (page === 'practice' && due().length) start(due(),'Повторение','#review');
  else if (page === 'group' && group) main.innerHTML = topic(group);
  else main.innerHTML = section === 'review' ? review() : section === 'jobs' ? jobs() : home();
  warn();
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);
window.addEventListener('pageshow', event => { if (event.persisted) render(); });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && ['', '#learn', '#review'].includes(location.hash)) render();
});
render();

const offline = document.querySelector('.offline');
function unavailable() {
  offline.querySelector('span').textContent = 'Офлайн недоступен';
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(() => {
    offline.classList.add('ready');
    offline.querySelector('span').textContent = 'Доступно офлайн';
  }).catch(unavailable);
} else unavailable();
