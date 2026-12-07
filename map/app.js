/* Español Simple — Madrid course-map mockup.
   Real OpenStreetMap geometry from data/map-data.js (ODbL).
   Elena, the student avatar, is the character already used in the A1 lesson art.
   The map is a game layer: missions, discoveries, a journey trail and XP. */

(() => {
  'use strict';

  window.__mapErrors = [];
  addEventListener('error', (e) => {
    window.__mapErrors.push(String((e && e.message) || 'error'));
    console.error(e);
  });
  addEventListener('unhandledrejection', (e) => {
    window.__mapErrors.push(String((e && e.reason) || 'rejection'));
    console.error(e);
  });

  const D = window.MADRID_MAP;

  /* Real places used for the demo pitch. Coordinates/nodes are snapped to the
     nearest real OSM walking node; the lesson ids stay unchanged in the LMS. */
  const PLACE_OVERRIDES = {
    cafe: {
      name: 'Hey My Coffee - Sol',
      realName: 'Hey My Coffee - Sol',
      address: 'C. de Tetuán, 22',
      x: 1220.3,
      y: 403.7,
      node: 2455,
      lesson: 2,
    },
    panaderia: {
      name: 'Tiketiko',
      realName: 'Tiketiko',
      address: 'C. de Segovia, 1',
      x: 570.0,
      y: 995.0,
      node: 891,
      lesson: 1,
    },
  };
  for (const p of D.pois) if (PLACE_OVERRIDES[p.id]) Object.assign(p, PLACE_OVERRIDES[p.id]);

  const PLACE_STORIES = {
    1: {
      category: { en: 'Independent bakery', ru: 'Независимая пекарня' },
      quote: {
        en: 'The caramelised pork shiopan is, in our opinion, the best we have tried.',
        ru: 'Шиопан с карамелизированной свининой, по нашему мнению, лучший из тех, что мы пробовали.',
      },
      attribution: { en: 'Madrid Diferente · local review', ru: 'Madrid Diferente · местный обзор' },
      signature: {
        en: 'Caramel pork shiopan + ube matcha',
        ru: 'Шиопан с карамелизированной свининой + убэ-матча',
      },
      maps: 'https://tiketiko.com/',
      linkLabel: { en: 'Visit Tiketiko', ru: 'Сайт Tiketiko' },
    },
    2: {
      rating: '4.8',
      reviews: '858',
      category: { en: 'Specialty coffee', ru: 'Кофе' },
      quote: {
        en: 'It had such rich intensity and a captivating aroma that I was tempted to order another cup.',
        ru: 'У кофе был такой насыщенный вкус и пленительный аромат, что я едва не заказал вторую чашку.',
      },
      attribution: { en: 'Sam L. · Google review', ru: 'Sam L. · отзыв Google' },
      signature: {
        en: 'Flat white + blueberry banana cake',
        ru: 'Флэт уайт + бананово-черничный пирог',
      },
      maps: 'https://www.google.com/maps/search/?api=1&query=Hey%20My%20Coffee%20-%20Sol%20Madrid',
    },
  };
  /* Brand palette translation for the illustrated SVG layer. Keeping the old
     drawing colour literals readable in the source, while rendering every fill
     and stroke in the current ink/blue/coral/cool-grey system. */
  const BRAND_COLORS = {
    '#fff8ee': '#FFFFFF', '#fff8ea': '#FFFFFF', '#fffdf8': '#FFFFFF',
    '#f4e4cf': '#F3F4F6', '#ecd5bd': '#E9EBEF', '#f3ead9': '#F3F4F6',
    '#ead6bb': '#E4E8EF', '#e5ceaf': '#DEE3EA', '#eedec7': '#E9EDF3',
    '#e0c7a7': '#D8DEE8', '#e8d3b6': '#E1E6EE', '#f0e2cf': '#EDF0F5',
    '#ddc2a0': '#D1D8E3', '#d6ac7d': '#C4CCDA', '#cdb99b': '#C5CBD6',
    '#cf9f80': '#B6BDCA', '#b77f5e': '#8992A3', '#ddc0a2': '#C9CFDA',
    '#fff9ec': '#FFFFFF', '#f9ecd9': '#F3F4F6', '#c3ae8e': '#BFC5D0',
    '#bca684': '#B4BAC6', '#bfae92': '#BFC5D0',
    '#7b4a32': '#0E0E12', '#8a5a3c': '#555A66', '#6b4a35': '#555A66',
    '#5b3b2a': '#0E0E12', '#8a6a52': '#555A66', '#9b7558': '#555A66',
    '#c88d48': '#FF4438', '#a7771e': '#E8352A', '#e8c86a': '#FFD43B',
    '#b98257': '#CDD3DE', '#d9ae86': '#DDE1E8', '#e8c4a0': '#E5E8EE',
    '#e8c3a0': '#E5E8EE', '#ead4b8': '#E5E8EE', '#f2ddc3': '#F3F4F6',
    '#f5e4cd': '#F3F4F6', '#f4ddc3': '#F3F4F6', '#f7ead7': '#FFFFFF',
    '#f8ead7': '#FFFFFF', '#f8e5c9': '#FFFFFF', '#d9c3a5': '#D5DAE3',
    '#d8b18d': '#CDD3DE', '#d3b596': '#CDD3DE', '#d5a57f': '#DDE1E8',
    '#d99a70': '#DDE1E8', '#e0a94a': '#FFD43B', '#e0b64a': '#FFD43B',
    '#c97a52': '#FF4438', '#c94b3f': '#E8352A', '#d06a52': '#FF4438',
    '#b4552d': '#FF4438', '#8f4d35': '#E8352A', '#7f8a92': '#555A66',
    '#6f9b75': '#4BD3A0', '#3f6d5a': '#0F7A57', '#8fb77e': '#4BD3A0',
    '#9ccfc4': '#DCE4FF', '#cfe3dc': '#E9EDF6', '#a9cbcc': '#DCE4FF',
    '#8fb4b5': '#B9C8FF', '#315edb': '#3B2BF5', '#7a5cc7': '#3B2BF5',
    '#3f6d4b': '#0F7A57', '#d9876a': '#FF4438', '#9c672b': '#3B2BF5',
    '#8b7961': '#8A8F9C', '#4d3322': '#0E0E12', '#6b4a2b': '#555A66',
    '#8a5a2a': '#6B4A00', '#5b3a28': '#0E0E12', '#f4e6d0': '#F3F4F6',
    '#7b3a28': '#0E0E12', '#d99a4e': '#FFD43B', '#f4d28a': '#FFD43B',
    '#f0cf85': '#FFD43B', '#9b5e43': '#555A66', '#6b5a45': '#555A66',
    '#c7ad8a': '#CDD3DE', '#b97958': '#FF4438', '#e7b07d': '#E5E8EE',
    '#f7e9df': '#FFF4EC', '#e5d3b6': '#E3E5EA', '#d9ae6a': '#FFD43B',
    '#D98A50': '#FF4438',
    '#B98A68': '#CDD3DE',
    '#A77A58': '#555A66',
    '#F3E4CF': '#F3F4F6',
    '#D3C2A6': '#D5DAE3',
    '#8F98A4': '#555A66',
    '#A97852': '#FF4438',
    '#6D4A32': '#555A66',
    '#7C5A3C': '#555A66',
    '#5F4A38': '#0E0E12',
    '#E8F4EF': '#FFFFFF',
    '#8D7A5F': '#8A8F9C',
    '#7FA368': '#0F7A57',
    '#46352A': '#0E0E12',
    '#E7B18D': '#E5E8EE',
    '#4A2E22': '#0E0E12',
    '#77818D': '#555A66',
    '#B56A4C': '#FF4438',
    '#3C2A20': '#0E0E12',
    '#56703F': '#0F7A57',
    '#7FB56A': '#4BD3A0',
    '#94C97C': '#4BD3A0',
    '#A6D38A': '#A8E7CE',
    '#E8BD7D': '#FFD43B',
    '#B9823F': '#FF4438',
    '#F3C9A8': '#E5E8EE',
    '#E6B28D': '#D5DAE3',
    '#E8B99A': '#E5E8EE',
    '#C98E6B': '#CDD3DE',
    '#8C6B54': '#555A66',
    '#F6D7A7': '#FFF4EC',
    '#D8E9DF': '#DDF7EC',
    '#7B5A45': '#555A66',
    '#D98A63': '#FF4438',
    '#F2D8B8': '#F3F4F6',
    '#C2B094': '#D5DAE3',
    '#9CBF83': '#4BD3A0',
    '#7F1D1D': '#E8352A',
  };
  const BRAND_COLOR_ATTRS = new Set(['fill', 'stroke', 'stop-color']);
  function brandColor(value) {
    return typeof value === 'string' && BRAND_COLORS[value] ? BRAND_COLORS[value] : value;
  }

  const NS = 'http://www.w3.org/2000/svg';
  const STORE = 'es-map-demo-v1';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const T = (en, ru) => (state.lang === 'ru' ? ru : en);

  function decodeLms(raw) {
    if (!raw) return null;
    try {
      const json = decodeURIComponent(Array.prototype.map.call(atob(raw), (c) =>
        '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
      ).join(''));
      return JSON.parse(json);
    } catch (_) {
      return null;
    }
  }

  /* ------------------------------------------------------------- lessons -- */
  const LESSONS = {
    1: {
      id: 'panaderia',
      number: 1,
      title: 'Hola, buenos días',
      titleEn: 'Hello, good morning',
      titleRu: 'Привет, доброе утро',
      subtitle: { en: 'Hello, good morning', ru: 'Привет, доброе утро' },
      goal: {
        en: 'Greet the baker, order coffee and a croissant, and say goodbye.',
        ru: 'Поздороваться с пекарем, заказать кофе и круассан и попрощаться.',
      },
      mission: {
        en: 'Greet the baker, ask how they are, and order coffee and a croissant.',
        ru: 'Поздоровайся с пекарем, спроси, как дела, и закажи кофе и круассан.',
      },
      chips: {
        en: ['Greetings', 'tú / usted', 'Goodbyes'],
        ru: ['Приветствия', 'tú / usted', 'Прощания'],
      },
      chunks: [
        'Buenos días. ¿Qué tal?',
        'Un croissant y un café con leche, por favor.',
        'Hasta luego.',
      ],
      audio: '../media/lessons/a1-u0-l1/bakery-1.mp3',
      audioLine: {
        en: 'Hear the line from the lesson',
        ru: 'Послушай фразу из урока',
      },
      img: '../media/lessons/a1-u0-l1/bakery-1.webp',
      placeEyebrow: { en: 'Bakery · Tiketiko', ru: 'Пекарня · Tiketiko' },
      kind: 'bakery',
      duration: { en: '5–8 min', ru: '5–8 мин' },
      reward: 50,
    },
    2: {
      id: 'cafe',
      number: 2,
      title: 'En el café',
      titleEn: 'At the café',
      titleRu: 'В кафе',
      subtitle: { en: 'At the café', ru: 'В кафе' },
      goal: {
        en: 'Order coffee, greet the staff and say goodbye.',
        ru: 'Заказать кофе, поздороваться с персоналом и попрощаться.',
      },
      mission: {
        en: 'Order a coffee and practice greetings.',
        ru: 'Закажи кофе и потренируй приветствия.',
      },
      chips: {
        en: ['Greetings', 'Ordering', 'Goodbyes'],
        ru: ['Приветствия', 'Заказ', 'Прощания'],
      },
      chunks: [
        'Un café con leche, por favor.',
        '¿Qué tal?',
        'Hasta luego.',
      ],
      audio: '../media/lessons/a1-u0-l1/pic-1.mp3',
      audioLine: {
        en: 'Hear the line from the lesson',
        ru: 'Послушай фразу из урока',
      },
      img: '../media/lessons/a1-u0-l1/pic-1.webp',
      placeEyebrow: { en: 'Café · Hey My Coffee - Sol', ru: 'Кафе · Hey My Coffee - Sol' },
      kind: 'cafe',
      duration: { en: '5–8 min', ru: '5–8 мин' },
      reward: 50,
    },
  };

  const MISSION_META = {
    1: { short: { en: 'Bakery', ru: 'Пекарня' }, sub: { en: 'Order at the bakery', ru: 'Закажи в пекарне' } },
    2: { short: { en: 'Café', ru: 'Кафе' }, sub: { en: 'Order a coffee', ru: 'Закажи кофе' } },
  };

  const DISCOVERY_DATA = {
    'plaza-mayor': {
      title: 'Plaza Mayor',
      subtitle: { en: 'The heart of old Madrid', ru: 'Сердце старого Мадрида' },
      eyebrow: { en: 'Discovery · Plaza Mayor', ru: 'Открытие · Пласа-Майор' },
      quest: {
        en: 'Listen to Lucía’s short tour. Find out why the square has so many balconies, what the red building used to be, and what to eat here.',
        ru: 'Послушай короткую экскурсию Лусии. Узнай, почему на площади так много балконов, что раньше было в красном здании и что здесь стоит попробовать.',
      },
      fact: {
        en: 'Built in the 17th century, Plaza Mayor has hosted markets, festivals and royal ceremonies. Look up at the frescoes on the Casa de la Panadería.',
        ru: 'Пласа-Майор построена в XVII веке. Здесь устраивали рынки, праздники и королевские церемонии. Посмотри на фрески Каса-де-ла-Панадерия.',
      },
      words: ['el balcón', 'la fachada', 'probar'],
      img: '../media/discoveries/plaza-mayor/hero.webp',
      minutes: 9,
      address: 'Plaza Mayor, Madrid',
      xp: 10,
      icon: 'landmark',
    },
    'puerta-del-sol': {
      title: 'Puerta del Sol',
      subtitle: { en: 'Kilometre zero', ru: 'Нулевой километр' },
      eyebrow: { en: 'Discovery · Puerta del Sol', ru: 'Открытие · Пуэрта-дель-Соль' },
      quest: {
        en: 'Find out what starts at kilometre zero, which animal is on the statue, and why Madrid eats grapes at midnight.',
        ru: 'Узнай, что начинается на нулевом километре, какое животное на статуе и почему в Мадриде едят виноград в полночь.',
      },
      fact: {
        en: 'The kilometre zero of Spain’s radial roads is here. On New Year’s Eve, Madrid eats twelve grapes as the clock strikes midnight.',
        ru: 'Здесь находится нулевой километр дорог Испании. В новогоднюю ночь мадридцы съедают двенадцать виноградин под бой часов.',
      },
      words: ['la placa', 'la uva', 'la campanada'],
      img: '../media/discoveries/puerta-del-sol/hero.webp',
      minutes: 9,
      address: 'Puerta del Sol, Madrid',
      xp: 10,
      icon: 'sun',
    },
    'mercado-san-miguel': {
      title: 'Mercado de San Miguel',
      subtitle: { en: 'Tapas under an iron roof', ru: 'Тапас под железной крышей' },
      eyebrow: { en: 'Discovery · Mercado de San Miguel', ru: 'Открытие · Меркадо-де-Сан-Мигель' },
      quest: {
        en: 'Step inside a 1916 iron-and-glass market. Find out what it sold before, what to taste, and when to come.',
        ru: 'Загляни на рынок из железа и стекла, построенный в 1916 году. Узнай, что здесь продавали раньше, что попробовать и когда приходить.',
      },
      fact: {
        en: 'This 1916 iron market is now a lively hall of tapas and local produce. It is a good place to try a small plate and listen to the city.',
        ru: 'Этот железный рынок 1916 года сегодня — шумный зал тапас и местных продуктов. Хорошее место, чтобы попробовать тапас и послушать город.',
      },
      words: ['el hierro', 'la tapa', 'el jamón'],
      img: '../media/discoveries/mercado-san-miguel/hero.webp',
      minutes: 9,
      address: 'Plaza de San Miguel, Madrid',
      xp: 10,
      icon: 'market',
    },
  };

  /* --------------------------------------------------------------- icons -- */
  const ICON = {
    cafe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z"/><path d="M17 10h2a2 2 0 1 1 0 4h-2"/><path d="M7 3v2M11 3v2M15 3v2"/></svg>`,
    bakery: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13c0-4 3.6-6.5 8-6.5S20 9 20 13c0 2-1.1 3-3 3H7c-1.9 0-3-1-3-3Z"/><path d="M8 8.2 9 12M12 7.4l1 4.2M16 8.2l1 3.2"/></svg>`,
    landmark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6M8 10h.01M12 10h.01M16 10h.01"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>`,
    market: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18M5 10l1-5h12l1 5M6 10v10h12V10M9 20v-5h6v5"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7Z"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>`,
    pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`,
    walk: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="4" r="1.5"/><path d="m7 21 3-6 2-2 1 4 3 4M9 9l3-3 2 4 3 2"/></svg>`,
    sparkle: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2Z"/></svg>`,
  };

  /* --------------------------------------------------------------- state -- */
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (_) {}

  const params = new URLSearchParams(location.search);
  const browserRu = (() => {
    const b = ((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase().slice(0, 2);
    return ['ru', 'uk', 'be', 'kk'].includes(b);
  })();

  const state = {
    lang: params.get('lang') === 'ru' ? 'ru' : params.get('lang') === 'en' ? 'en'
      : (localStorage.getItem('lang') === 'ru' || localStorage.getItem('lang') === 'en')
        ? localStorage.getItem('lang') : (browserRu ? 'ru' : 'en'),
    done: saved.done && typeof saved.done === 'object' ? { ...saved.done } : {},
    visited: saved.visited && typeof saved.visited === 'object' ? { ...saved.visited } : {},
    xp: Number.isFinite(saved.xp) ? Number(saved.xp) : 0,
    pos: null,
    cam: { x: 0, y: 0, s: 1 },
    userCam: false,
    walking: null,
    avatar: null,
    preview: null,
    selected: null,
    openSheet: null,
    modalLesson: null,
    lastFocus: null,
  };

  if (params.get('done') === '1') state.done = { 1: true };
  if (params.get('done') === '2' || params.get('done') === 'both') state.done = { 1: true, 2: true };

  const lmsPayload = decodeLms(params.get('lms'));
  const LIVE = {
    enabled: false,
    lessons: {},
    locked: {},
    missing: {},
    next: null,
    count: 0,
    doneCount: 0,
    trial: false,
    finished: false,
    unitTitleEn: 'Primeros pasos',
    unitTitleRu: 'Первые шаги',
    level: 'A1',
    unitPosition: 0,
    district: 'Sol & Austrias',
    allDone: false,
  };
  const MISSION_FOR_MAP_ID = { cafe: 2, panaderia: 1 };

  if (lmsPayload && Array.isArray(lmsPayload.lessons)) {
    LIVE.enabled = true;
    LIVE.trial = !!lmsPayload.trial;
    LIVE.finished = !!lmsPayload.finished;
    LIVE.level = lmsPayload.level || LIVE.level;
    LIVE.unitTitleEn = lmsPayload.unitTitleEn || LIVE.unitTitleEn;
    LIVE.unitTitleRu = lmsPayload.unitTitleRu || LIVE.unitTitleRu;
    LIVE.unitPosition = Number.isFinite(lmsPayload.unitPosition) ? lmsPayload.unitPosition : 0;
    LIVE.district = lmsPayload.district || LIVE.district;
    state.done = { 1: false, 2: false };
    state.locked = {};

    lmsPayload.lessons.forEach((l) => {
      const n = MISSION_FOR_MAP_ID[l.mapId];
      if (!n) return;
      LIVE.lessons[n] = l;
      state.done[n] = l.status === 'done';
      if (l.status === 'locked') state.locked[n] = true;
      if (l.mapId === lmsPayload.next) LIVE.next = n;
    });
    [1, 2].forEach((n) => {
      if (!LIVE.lessons[n]) {
        LIVE.missing[n] = true;
        state.locked[n] = true;
      }
    });
    LIVE.count = Object.keys(LIVE.lessons).length;
    LIVE.doneCount = Object.values(LIVE.lessons).filter((l) => l.status === 'done').length;
    if (!LIVE.next) {
      const open = [1, 2].find((n) => LIVE.lessons[n] && LIVE.lessons[n].status === 'open');
      LIVE.next = open || null;
    }
    LIVE.allDone = !!(LIVE.lessons[1] && LIVE.lessons[1].status === 'done' &&
                     LIVE.lessons[2] && LIVE.lessons[2].status === 'done');
    state.xp = 50 * LIVE.doneCount + 10 * Object.keys(state.visited).length;
  }
  state.lms = LIVE;

  const validNode = (n) => Number.isInteger(n) && n >= 0 && n < D.graph.nodes.length;
  if (saved.pos && Number.isFinite(saved.pos.x) && Number.isFinite(saved.pos.y) && validNode(saved.pos.node)) {
    state.pos = { x: saved.pos.x, y: saved.pos.y, node: saved.pos.node, at: saved.pos.at || null };
  } else {
    state.pos = { x: D.start.x, y: D.start.y, node: D.start.node, at: null };
  }

  const missions = D.pois.map((p) => ({ ...p, type: 'mission' }));
  const discoveries = (D.discoveries || []).map((d) => ({
    ...d,
    ...(DISCOVERY_DATA[d.id] || {}),
    type: 'discovery',
  }));
  const targets = [...missions, ...discoveries];
  const targetById = Object.fromEntries(targets.map((t) => [t.id, t]));
  const poiById = Object.fromEntries(missions.map((p) => [p.id, p]));
  const discoveryById = Object.fromEntries(discoveries.map((d) => [d.id, d]));
  const poiForLesson = (n) => missions.find((p) => p.lesson === n);
  const isLive = () => !!(state.lms && state.lms.enabled);
  const nextLesson = () => (isLive() ? state.lms.next : (!state.done[1] ? 1 : !state.done[2] ? 2 : null));
  const allDone = () => (isLive() ? !!state.lms.allDone : !!(state.done[1] && state.done[2]));
  const liveLesson = (n) => (isLive() ? state.lms.lessons[n] : null);
  const missionLocked = (n) => (isLive() ? (!state.lms.lessons[n] || state.lms.lessons[n].status === 'locked') : false);
  const lessonTitle = (n) => {
    const l = liveLesson(n);
    if (l) return state.lang === 'ru' ? (l.titleRu || l.titleEn) : l.titleEn;
    return T(LESSONS[n].titleEn, LESSONS[n].titleRu);
  };
  const lessonGoal = (n) => {
    const l = liveLesson(n);
    if (l) return state.lang === 'ru' ? (l.goalRu || l.goalEn) : l.goalEn;
    return LESSONS[n].goal[state.lang];
  };
  const isDiscovery = (id) => !!discoveryById[id];

  if (state.pos.at && !targetById[state.pos.at]) state.pos.at = null;

  window.__mapState = state;

  function arrivalPoint(target) {
    if (!target) return { x: D.start.x, y: D.start.y };
    if (target.type === 'discovery') return { x: target.x + 55, y: target.y + 16 };
    return { x: target.x + (target.id === 'cafe' ? -75 : 75), y: target.y + 18 };
  }
  if (state.pos.at && targetById[state.pos.at]) {
    const ap = arrivalPoint(targetById[state.pos.at]);
    state.pos.x = ap.x;
    state.pos.y = ap.y;
  }
  if (isLive()) state.pos = { x: D.start.x, y: D.start.y, node: D.start.node, at: null };

  /* --------------------------------------------------------------- utils -- */
  function svgEl(tag, attrs = {}, parent) {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) {
      if (attrs[k] === undefined || attrs[k] === null) continue;
      const value = BRAND_COLOR_ATTRS.has(k) ? brandColor(attrs[k]) : attrs[k];
      el.setAttribute(k, value);
    }
    if (parent) parent.appendChild(el);
    return el;
  }

  function pathD(points) {
    return points.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
  }

  function pathLength(points) {
    let d = 0;
    for (let i = 1; i < points.length; i++) {
      d += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    }
    return d;
  }

  function pointAt(points, dist) {
    let left = dist;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (left <= seg || i === points.length - 1) {
        const t = seg ? clamp(left / seg, 0, 1) : 0;
        return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t };
      }
      left -= seg;
    }
    return { x: points[0][0], y: points[0][1] };
  }

  function persist() {
    try {
      const savedState = {
        visited: state.visited,
        pos: state.pos,
        lang: state.lang,
      };
      if (!isLive()) {
        savedState.done = state.done;
        savedState.xp = state.xp;
      }
      localStorage.setItem(STORE, JSON.stringify(savedState));
      localStorage.setItem('lang', state.lang);
    } catch (_) {}
  }

  /* ---------------------------------------------------------------- camera */
  const view = { w: innerWidth, h: innerHeight };
  let minScale = 0.3;
  const MAX_SCALE = 3.2;

  function computeMinScale() {
    minScale = Math.max(view.w / D.meta.w, view.h / D.meta.h) * 0.52;
  }

  function clampCam() {
    const mw = D.meta.w * state.cam.s;
    const mh = D.meta.h * state.cam.s;
    state.cam.x = mw <= view.w ? (view.w - mw) / 2 : clamp(state.cam.x, view.w - mw, 0);
    state.cam.y = mh <= view.h ? (view.h - mh) / 2 : clamp(state.cam.y, view.h - mh, 0);
  }

  function fitInitial(animate = false) {
    computeMinScale();
    let target;
    if (params.get('embed') === '1') {
      const nextN = (state.lms && state.lms.enabled) ? state.lms.next : 1;
      const nextPoi = nextN ? poiForLesson(nextN) : null;
      const embedPts = [
        D.start,
        ...(nextPoi ? [nextPoi] : missions),
        { x: 815, y: 660 }, // Casa de la Panadería
        { x: 784, y: 778 }, // Plaza Mayor
        { x: 1240, y: 520 }, // Casa de Correos
        { x: 1190, y: 650 }, // El Oso y el Madroño
        { x: 265, y: 410 }, // Fuente de los Tritones
      ];
      const xs = embedPts.map((p) => p.x);
      const ys = embedPts.map((p) => p.y);
      const pad = 70;
      const minX = Math.min(...xs) - pad, maxX = Math.max(...xs) + pad;
      const minY = Math.min(...ys) - pad, maxY = Math.max(...ys) + pad;
      const s = Math.min(
        (view.w - 40) / (maxX - minX),
        (view.h - 40) / (maxY - minY),
        1.25
      );
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      target = { s, x: view.w / 2 - cx * s, y: view.h / 2 - cy * s };
    } else if (view.w >= 861) {
      const s = Math.max(view.w / D.meta.w, view.h / D.meta.h) * 0.985;
      target = { s, x: (view.w - D.meta.w * s) / 2, y: (view.h - D.meta.h * s) / 2 };
    } else {
      const xs = [D.start.x, ...missions.map((p) => p.x)];
      const ys = [D.start.y, ...missions.map((p) => p.y)];
      const minX = Math.min(...xs), maxX = Math.max(...xs);
      const minY = Math.min(...ys), maxY = Math.max(...ys);
      const s = clamp((view.w - 64) / (maxX - minX), minScale, 1.15);
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      target = { s, x: view.w / 2 - cx * s, y: view.h * 0.39 - cy * s };
    }
    state.userCam = false;
    if (animate) flyTo(target);
    else {
      state.cam = { ...target };
      clampCam();
      applyCam();
    }
  }

  function flyTo(target, ms = 500) {
    const from = { ...state.cam };
    const to = { ...target };
    const t0 = performance.now();
    const step = (now) => {
      const t = clamp((now - t0) / ms, 0, 1);
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      state.cam.x = from.x + (to.x - from.x) * e;
      state.cam.y = from.y + (to.y - from.y) * e;
      state.cam.s = from.s + (to.s - from.s) * e;
      clampCam();
      applyCam();
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function updateScaleBar() {
    const bar = $('#scaleBar');
    const label = $('#scaleLabel');
    if (!bar || !label) return;
    const pxm = D.meta.scale * state.cam.s;
    const options = [50, 100, 200, 500, 1000];
    let meters = options.find((m) => m * pxm >= 58) || 1000;
    while (meters * pxm > 128 && meters > 50) {
      const i = options.indexOf(meters);
      meters = options[Math.max(0, i - 1)];
    }
    bar.style.width = `${Math.min(128, Math.max(20, Math.round(meters * pxm)))}px`;
    label.textContent = `${meters} m`;
  }

  function applyCam() {
    $('#world').style.transform = `translate3d(${state.cam.x}px, ${state.cam.y}px, 0) scale(${state.cam.s})`;
    positionMarkers();
    document.body.classList.toggle('zoomed-out', state.cam.s < 0.62);
    updateScaleBar();
  }

  function screenOf(p) {
    return { x: state.cam.x + p.x * state.cam.s, y: state.cam.y + p.y * state.cam.s };
  }

  function zoomAt(factor, cx = view.w / 2, cy = view.h / 2, paint = true) {
    const ns = clamp(state.cam.s * factor, minScale, MAX_SCALE);
    const k = ns / state.cam.s;
    state.cam.x = cx - (cx - state.cam.x) * k;
    state.cam.y = cy - (cy - state.cam.y) * k;
    state.cam.s = ns;
    state.userCam = true;
    clampCam();
    if (paint) applyCam();
  }

  function centerOn(p, scale) {
    const s = scale || Math.max(state.cam.s, 1.15);
    return { s, x: view.w / 2 - p.x * s, y: view.h * 0.43 - p.y * s };
  }

  /* ------------------------------------------------------------------ map -- */
  let routeLine, routeCasing, fogEl, fogTitle, fogName, fogSub1, fogSub2;
  let journeyEls = [];
  let journeyCache = null;


  /* ---------------------------------------------------------- doodles ----- */
  function doodlePerson(parent, x, y, color, opts = {}) {
    const g = svgEl('g', { class: 'doodle person', transform: `translate(${x} ${y})${opts.scale ? ` scale(${opts.scale})` : ''}` }, parent);
    svgEl('ellipse', { cx: 0, cy: 4.7, rx: 4.7, ry: 1.5, fill: '#7b4a32', opacity: .16 }, g);
    svgEl('path', { d: 'M-1.7 1.4 L-2.2 4.6 M1.7 1.4 L2.2 4.6', fill: 'none', stroke: '#46352a', 'stroke-width': 1.1, 'stroke-linecap': 'round' }, g);
    svgEl('path', { d: 'M-3.1 -5.4 Q0 -6.6 3.1 -5.4 L3.6 1.3 Q0 2.4 -3.6 1.3 Z', fill: color, stroke: '#fff8ee', 'stroke-width': .55 }, g);
    svgEl('path', { d: 'M-3 -4.4 L-4.2 -1.5 M3 -4.4 L4.2 -1.5', fill: 'none', stroke: color, 'stroke-width': 1.2, 'stroke-linecap': 'round' }, g);
    svgEl('circle', { cx: 0, cy: -8.4, r: 2.5, fill: '#e7b18d', stroke: '#fff8ee', 'stroke-width': .45 }, g);
    svgEl('path', { d: 'M-2.5 -8.8 Q0 -11.4 2.5 -8.8', fill: 'none', stroke: '#4a2e22', 'stroke-width': 1.5, 'stroke-linecap': 'round' }, g);
    if (opts.bag) svgEl('rect', { x: 3.5, y: -1.2, width: 2.4, height: 2.8, rx: .6, fill: '#8a5a3c' }, g);
    if (opts.hat) svgEl('rect', { x: -2.7, y: -11.1, width: 5.4, height: 1.4, rx: .6, fill: '#8a5a3c' }, g);
    return g;
  }

  function doodlePigeon(parent, x, y, scale = 1) {
    const g = svgEl('g', { class: 'doodle pigeon', transform: `translate(${x} ${y}) scale(${scale})` }, parent);
    const hop = svgEl('g', { class: 'hop' }, g);
    svgEl('ellipse', { cx: 0, cy: 0, rx: 2.7, ry: 1.6, fill: '#8f98a4', stroke: '#fff8ee', 'stroke-width': .4 }, hop);
    svgEl('circle', { cx: -2.1, cy: -1.4, r: 1.1, fill: '#8f98a4', stroke: '#fff8ee', 'stroke-width': .35 }, hop);
    svgEl('path', { d: 'M-3.1 -1.5 L-4.2 -1.1 L-3.2 -.8 Z', fill: '#c88d48' }, hop);
    svgEl('path', { d: 'M1.8 -1.5 L3.3 -1.0 L1.9 -.4 Z', fill: '#77818d' }, hop);
    svgEl('path', { d: 'M-.6 1.5 L-.7 2.7 M.7 1.5 L.8 2.7', stroke: '#b56a4c', 'stroke-width': .55, 'stroke-linecap': 'round' }, hop);
    return g;
  }

  function doodleCat(parent, x, y, scale = 1) {
    const g = svgEl('g', { class: 'doodle cat', transform: `translate(${x} ${y}) scale(${scale})` }, parent);
    svgEl('ellipse', { cx: 0, cy: 2.3, rx: 4.5, ry: 1.2, fill: '#7b4a32', opacity: .14 }, g);
    const tail = svgEl('path', { class: 'tail', d: 'M3.2 .4 Q6.5 -3 5.2 -5.4 Q4.6 -6.4 3.8 -5.8', fill: 'none', stroke: '#d98a50', 'stroke-width': 1.5, 'stroke-linecap': 'round' }, g);
    tail.style.transformBox = 'fill-box';
    tail.style.transformOrigin = '0% 100%';
    svgEl('ellipse', { cx: 0, cy: 0, rx: 3.4, ry: 1.9, fill: '#d98a50', stroke: '#fff8ee', 'stroke-width': .4 }, g);
    svgEl('circle', { cx: -2.9, cy: -1.8, r: 1.7, fill: '#d98a50', stroke: '#fff8ee', 'stroke-width': .35 }, g);
    svgEl('path', { d: 'M-4.1 -3 L-3.6 -4.6 L-2.6 -3.1 Z M-2 -3.1 L-1.3 -4.5 L-.9 -2.8 Z', fill: '#d98a50' }, g);
    svgEl('path', { d: 'M-2.1 .8 L-2.3 2.4 M.2 .8 L.3 2.4', stroke: '#8a5a3c', 'stroke-width': .9, 'stroke-linecap': 'round' }, g);
  }

  function doodleDog(parent, x, y, scale = 1) {
    const g = svgEl('g', { class: 'doodle dog', transform: `translate(${x} ${y}) scale(${scale})` }, parent);
    svgEl('ellipse', { cx: 0, cy: 2.2, rx: 4.6, ry: 1.2, fill: '#7b4a32', opacity: .14 }, g);
    svgEl('path', { d: 'M3.4 -1.4 Q5.6 -4.2 4.6 -5', fill: 'none', stroke: '#8a5a3c', 'stroke-width': 1.2, 'stroke-linecap': 'round' }, g);
    svgEl('ellipse', { cx: 0, cy: 0, rx: 3.6, ry: 1.9, fill: '#a97852', stroke: '#fff8ee', 'stroke-width': .4 }, g);
    svgEl('circle', { cx: -3.1, cy: -1.6, r: 1.7, fill: '#a97852', stroke: '#fff8ee', 'stroke-width': .35 }, g);
    svgEl('path', { d: 'M-4.4 -2.8 Q-5.6 -2.4 -4.4 -1.2 M-1.8 -2.8 Q-.8 -2.4 -1.9 -1.2', fill: 'none', stroke: '#6d4a32', 'stroke-width': .9 }, g);
    svgEl('path', { d: 'M-2.4 .8 L-2.6 2.4 M.8 .8 L1 2.4', stroke: '#6d4a32', 'stroke-width': .9, 'stroke-linecap': 'round' }, g);
    svgEl('circle', { cx: -3.8, cy: -1.7, r: .3, fill: '#3c2a20' }, g);
  }

  function doodleBench(parent, x, y, scale = 1) {
    const g = svgEl('g', { class: 'doodle bench', transform: `translate(${x} ${y}) scale(${scale})` }, parent);
    svgEl('ellipse', { cx: 0, cy: 4.4, rx: 10, ry: 1.3, fill: '#7b4a32', opacity: .13 }, g);
    svgEl('rect', { x: -9, y: -1, width: 18, height: 2.2, rx: .8, fill: '#c88d48', stroke: '#fff8ee', 'stroke-width': .5 }, g);
    svgEl('rect', { x: -9, y: -6, width: 18, height: 1.7, rx: .7, fill: '#c88d48', stroke: '#fff8ee', 'stroke-width': .5 }, g);
    svgEl('path', { d: 'M-8 1 L-8 4 M8 1 L8 4', stroke: '#7c5a3c', 'stroke-width': 1 }, g);
    return g;
  }

  function doodleTree(parent, x, y, scale = 1) {
    const g = svgEl('g', { class: 'doodle tree', transform: `translate(${x} ${y}) scale(${scale})` }, parent);
    svgEl('ellipse', { cx: 1, cy: 7, rx: 9, ry: 2.2, fill: '#56703f', opacity: .16 }, g);
    svgEl('path', { d: 'M0 7 L-1 1 M0 7 L1 1', stroke: '#8a5a3c', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, g);
    svgEl('circle', { cx: -3, cy: -4, r: 5.2, fill: '#7fb56a', stroke: '#fff8ee', 'stroke-width': .6 }, g);
    svgEl('circle', { cx: 3.5, cy: -3, r: 4.6, fill: '#94c97c', stroke: '#fff8ee', 'stroke-width': .6 }, g);
    svgEl('circle', { cx: 0, cy: -7, r: 4.4, fill: '#a6d38a', stroke: '#fff8ee', 'stroke-width': .6 }, g);
    return g;
  }

  function doodleCafeTable(parent, x, y, scale = 1) {
    const g = svgEl('g', { class: 'doodle cafe-scene', transform: `translate(${x} ${y}) scale(${scale})` }, parent);
    svgEl('ellipse', { cx: 0, cy: 5, rx: 13, ry: 2, fill: '#7b4a32', opacity: .14 }, g);
    svgEl('path', { d: 'M-7 1 L-9 8 M7 1 L9 8', stroke: '#7c5a3c', 'stroke-width': 1.3 }, g);
    svgEl('ellipse', { cx: 0, cy: 0, rx: 9, ry: 3.2, fill: '#fff8ea', stroke: '#b98a68', 'stroke-width': .9 }, g);
    svgEl('path', { d: 'M-12 4 L-12 -2 Q-12 -4 -10 -4 M12 4 L12 -2 Q12 -4 10 -4', fill: 'none', stroke: '#a7771e', 'stroke-width': 1.3 }, g);
    svgEl('path', { d: 'M-3 -1 Q-6 -5 -3 -7 M2 -1 Q5 -5 2 -7', fill: 'none', stroke: '#fff8ee', 'stroke-width': 1.1, 'stroke-linecap': 'round', opacity: .9 }, g);
    svgEl('circle', { cx: -2, cy: -1, r: 1.2, fill: '#fffdf8', stroke: '#b98a68', 'stroke-width': .4 }, g);
    svgEl('circle', { cx: 3, cy: -.6, r: 1.1, fill: '#fffdf8', stroke: '#b98a68', 'stroke-width': .4 }, g);
    return g;
  }

  function doodleBakeryBasket(parent, x, y, scale = 1) {
    const g = svgEl('g', { class: 'doodle bakery-scene', transform: `translate(${x} ${y}) scale(${scale})` }, parent);
    svgEl('ellipse', { cx: 0, cy: 5, rx: 11, ry: 1.8, fill: '#7b4a32', opacity: .14 }, g);
    svgEl('path', { d: 'M-8 0 h16 l-2 7 h-12 z', fill: '#c88d48', stroke: '#fff8ee', 'stroke-width': .6 }, g);
    for (let i = 0; i < 4; i++) {
      svgEl('rect', { x: -7 + i * 3.4, y: -6, width: 2.6, height: 7, rx: 1.3, fill: '#e8bd7d', stroke: '#b9823f', 'stroke-width': .45, transform: `rotate(${-10 + i * 6} ${-5.7 + i * 3.4} -2.5)` }, g);
    }
    svgEl('path', { d: 'M-8 0 Q0 -2 8 0', fill: 'none', stroke: '#8a5a3c', 'stroke-width': .9 }, g);
    return g;
  }

  function doodleMarketStall(parent, x, y, scale = 1) {
    const g = svgEl('g', { class: 'doodle market-scene', transform: `translate(${x} ${y}) scale(${scale})` }, parent);
    svgEl('ellipse', { cx: 0, cy: 7, rx: 15, ry: 2.2, fill: '#7b4a32', opacity: .13 }, g);
    svgEl('rect', { x: -12, y: 1, width: 24, height: 6, rx: 1.4, fill: '#c88d48', stroke: '#fff8ee', 'stroke-width': .6 }, g);
    svgEl('path', { d: 'M-14 -2 Q0 -14 14 -2 Z', fill: '#f3c9a8', stroke: '#fff8ee', 'stroke-width': .8 }, g);
    for (let i = -10; i <= 10; i += 5) svgEl('path', { d: `M${i} -3 L${i + 1} -9`, stroke: '#d06a52', 'stroke-width': 1.4 }, g);
    for (let i = 0; i < 3; i++) svgEl('circle', { cx: -6 + i * 5, cy: 4.5, r: 1.2, fill: i === 1 ? '#d06a52' : '#e0a94a' }, g);
    return g;
  }

  function doodleClock(parent, x, y, scale = 1) {
    const g = svgEl('g', { class: 'doodle clock', transform: `translate(${x} ${y}) scale(${scale})` }, parent);
    svgEl('ellipse', { cx: 0, cy: 4, rx: 11, ry: 1.7, fill: '#7b4a32', opacity: .14 }, g);
    svgEl('rect', { x: -7, y: -26, width: 14, height: 30, rx: 1.5, fill: '#e6b28d', stroke: '#fff8ee', 'stroke-width': .8 }, g);
    svgEl('path', { d: 'M-9 -26 L0 -34 L9 -26 Z', fill: '#b4552d', stroke: '#fff8ee', 'stroke-width': .7 }, g);
    svgEl('circle', { cx: 0, cy: -18, r: 5.1, fill: '#fff8ea', stroke: '#8a5a3c', 'stroke-width': .8 }, g);
    svgEl('path', { d: 'M0 -18 L0 -21 M0 -18 L2.5 -16.5', stroke: '#6b4a35', 'stroke-width': .9, 'stroke-linecap': 'round' }, g);
    svgEl('rect', { x: -2, y: -7, width: 4, height: 5, rx: .7, fill: '#8a5a3c' }, g);
    svgEl('path', { d: 'M-12 4 H12', stroke: '#8a5a3c', 'stroke-width': 1.2, 'stroke-linecap': 'round' }, g);
    return g;
  }

  function doodlePalace(parent, x, y, scale = 1) {
    const g = svgEl('g', { class: 'doodle palace', transform: `translate(${x} ${y}) scale(${scale})` }, parent);
    svgEl('ellipse', { cx: 0, cy: 13, rx: 28, ry: 3.2, fill: '#7b4a32', opacity: .13 }, g);
    svgEl('rect', { x: -24, y: -12, width: 48, height: 25, rx: 1.5, fill: '#e8b99a', stroke: '#fff8ee', 'stroke-width': .8 }, g);
    for (let i = -18; i <= 18; i += 6) svgEl('rect', { x: i - 1.2, y: -8, width: 2.4, height: 19, fill: '#fff8ea', stroke: '#c98e6b', 'stroke-width': .35 }, g);
    svgEl('rect', { x: -26, y: -15, width: 52, height: 4, rx: 1, fill: '#c88d48', stroke: '#fff8ee', 'stroke-width': .5 }, g);
    svgEl('path', { d: 'M-8 -15 Q0 -27 8 -15 Z', fill: '#b4552d', stroke: '#fff8ee', 'stroke-width': .6 }, g);
    svgEl('circle', { cx: 0, cy: -22, r: 2, fill: '#e8c86a', stroke: '#fff8ee', 'stroke-width': .5 }, g);
    svgEl('path', { d: 'M-2 13 H2', stroke: '#8a5a3c', 'stroke-width': 1 }, g);
    return g;
  }

  function doodleArcade(parent, x, y, scale = 1) {
    const g = svgEl('g', { class: 'doodle arcade', transform: `translate(${x} ${y}) scale(${scale})` }, parent);
    for (let i = 0; i < 5; i++) {
      svgEl('path', { d: `M${i * 8 - 18} 8 V-1 Q${i * 8 - 14} -7 ${i * 8 - 10} -1 V8`, fill: 'none', stroke: '#c88d48', 'stroke-width': 1.3 }, g);
    }
    svgEl('path', { d: 'M-22 -2 H22', stroke: '#c88d48', 'stroke-width': 1.3, 'stroke-linecap': 'round' }, g);
    return g;
  }

  function doodleBike(parent, x, y, scale = 1) {
    const g = svgEl('g', { class: 'doodle bike', transform: `translate(${x} ${y}) scale(${scale})` }, parent);
    svgEl('ellipse', { cx: 0, cy: 4, rx: 10, ry: 1.5, fill: '#7b4a32', opacity: .13 }, g);
    svgEl('circle', { cx: -5, cy: 0, r: 3.2, fill: 'none', stroke: '#5f4a38', 'stroke-width': 1 }, g);
    svgEl('circle', { cx: 5, cy: 0, r: 3.2, fill: 'none', stroke: '#5f4a38', 'stroke-width': 1 }, g);
    svgEl('path', { d: 'M-5 0 L0 -4 L4 0 L0 0 L-2 -5 M-2 -5 L-6 -5 M4 0 L6 -6 M6 -6 L8 -6', fill: 'none', stroke: '#315edb', 'stroke-width': 1.2, 'stroke-linecap': 'round' }, g);
    return g;
  }

  function doodleBirds(parent, x, y, scale = 1) {
    const g = svgEl('g', { class: 'doodle birds', transform: `translate(${x} ${y}) scale(${scale})` }, parent);
    for (let i = 0; i < 3; i++) {
      svgEl('path', { d: `M${i * 9} ${-i * 4} q3 -3 6 0 q3 -3 6 0`, fill: 'none', stroke: '#8a6a52', 'stroke-width': 1.1, 'stroke-linecap': 'round', opacity: .7 }, g);
    }
    return g;
  }

  function doodleAwning(parent, x, y, color, scale = 1) {
    const g = svgEl('g', { class: 'doodle awning', transform: `translate(${x} ${y}) scale(${scale})` }, parent);
    svgEl('path', { d: 'M-16 0 H16 L13 7 Q10 9 8 7 Q6 9 4 7 Q2 9 0 7 Q-2 9 -4 7 Q-6 9 -8 7 Q-10 9 -13 7 Z', fill: '#fff8ea', stroke: color, 'stroke-width': .8 }, g);
    for (let i = -12; i <= 12; i += 8) svgEl('path', { d: `M${i} 0 L${i + 1.5} 7`, stroke: color, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, g);
    svgEl('path', { d: 'M-14 7 V13 M14 7 V13', stroke: '#8a5a3c', 'stroke-width': 1.1 }, g);
    return g;
  }

  function landmarkShadow(parent, x, y, rx, ry = 6, opacity = .13) {
    return svgEl('ellipse', { cx: x, cy: y + 3, rx, ry, fill: '#7b4a32', opacity }, parent);
  }

  function landmarkLabel(parent, x, y, text, size = 13) {
    const t = svgEl('text', {
      x, y,
      'font-size': size,
      'text-anchor': 'middle',
      class: 'map-label landmark icon-label',
    }, parent);
    t.textContent = text;
    return t;
  }

  /* Madrid icons, drawn at their real map positions. The white outline and
     limited palette keep them illustrations, not fake map geometry. */
  function doodleRoyalPalace(parent, x, y, sc = 1) {
    const g = svgEl('g', { class: 'doodle landmark royal-palace', transform: `translate(${x} ${y}) scale(${sc})` }, parent);
    landmarkShadow(parent === g ? g : g, 0, 4, 64, 8);
    // garden hedges
    svgEl('rect', { x: -68, y: -1, width: 22, height: 8, rx: 3, fill: '#8fb77e', stroke: '#fff8ee', 'stroke-width': .7 }, g);
    svgEl('rect', { x: 46, y: -1, width: 22, height: 8, rx: 3, fill: '#8fb77e', stroke: '#fff8ee', 'stroke-width': .7 }, g);
    // side towers
    for (const tx of [-58, 38]) {
      svgEl('rect', { x: tx, y: -62, width: 20, height: 62, fill: '#d5a57f', stroke: '#fff8ee', 'stroke-width': 1 }, g);
      svgEl('path', { d: `M${tx - 2} -62 L${tx + 10} -75 L${tx + 22} -62 Z`, fill: '#7f8a92', stroke: '#fff8ee', 'stroke-width': .8 }, g);
      svgEl('rect', { x: tx + 6, y: -50, width: 8, height: 12, rx: 1, fill: '#8c6b54' }, g);
      svgEl('path', { d: `M${tx + 10} -75 V-88`, stroke: '#7b4a32', 'stroke-width': 1 }, g);
      svgEl('path', { d: `M${tx + 10} -88 h10 v5 h-10 z`, fill: '#c94b3f', stroke: '#fff8ee', 'stroke-width': .5 }, g);
      svgEl('path', { d: `M${tx + 10} -83 h10 v3 h-10 z`, fill: '#e8c86a' }, g);
    }
    // main block
    svgEl('rect', { x: -48, y: -44, width: 96, height: 44, rx: 1.5, fill: '#e8c4a0', stroke: '#fff8ee', 'stroke-width': 1.1 }, g);
    svgEl('rect', { x: -50, y: -48, width: 100, height: 5, rx: 1, fill: '#c88d48', stroke: '#fff8ee', 'stroke-width': .6 }, g);
    svgEl('path', { d: 'M-50 -43 H50', stroke: '#b98257', 'stroke-width': .8 }, g);
    // windows
    for (let i = 0; i < 5; i++) {
      const wx = -36 + i * 16;
      svgEl('rect', { x: wx, y: -37, width: 7, height: 8, rx: .8, fill: '#f7ead7', stroke: '#9b7558', 'stroke-width': .5 }, g);
      svgEl('rect', { x: wx, y: -18, width: 7, height: 9, rx: .8, fill: '#f7ead7', stroke: '#9b7558', 'stroke-width': .5 }, g);
    }
    // central portico
    svgEl('rect', { x: -18, y: -40, width: 36, height: 40, fill: '#f4ddc3', stroke: '#fff8ee', 'stroke-width': .7 }, g);
    for (let i = -12; i <= 12; i += 8) svgEl('rect', { x: i, y: -34, width: 2.4, height: 34, fill: '#d8b18d', stroke: '#a77a58', 'stroke-width': .3 }, g);
    svgEl('path', { d: 'M-22 -40 L0 -54 L22 -40 Z', fill: '#d9ae86', stroke: '#fff8ee', 'stroke-width': .8 }, g);
    svgEl('circle', { cx: 0, cy: -45, r: 2.2, fill: '#e8c86a', stroke: '#a7771e', 'stroke-width': .4 }, g);
    svgEl('path', { d: 'M-50 -9 H50', stroke: '#c88d48', 'stroke-width': 1.8 }, g);
    return g;
  }

  function doodleOpera(parent, x, y, sc = 1) {
    const g = svgEl('g', { class: 'doodle landmark teatro-real', transform: `translate(${x} ${y}) scale(${sc})` }, parent);
    landmarkShadow(g, 0, 4, 50, 6);
    svgEl('rect', { x: -46, y: -34, width: 92, height: 34, fill: '#ead4b8', stroke: '#fff8ee', 'stroke-width': 1.1 }, g);
    svgEl('rect', { x: -48, y: -38, width: 96, height: 4, rx: 1, fill: '#b98257', stroke: '#fff8ee', 'stroke-width': .5 }, g);
    // rustication and side windows
    for (let i = 0; i < 4; i++) {
      svgEl('path', { d: `M${-44 + i * 24} -30 V0`, stroke: '#d3b596', 'stroke-width': .6 }, g);
    }
    for (const wx of [-36, -26, 26, 36]) {
      svgEl('rect', { x: wx, y: -28, width: 8, height: 12, rx: .6, fill: '#f8ead7', stroke: '#a77a58', 'stroke-width': .5 }, g);
    }
    // portico
    svgEl('rect', { x: -20, y: -40, width: 40, height: 40, fill: '#f5e4cd', stroke: '#fff8ee', 'stroke-width': .8 }, g);
    for (let i = -14; i <= 14; i += 9.3) svgEl('rect', { x: i, y: -34, width: 2.6, height: 34, fill: '#d8b18d', stroke: '#a77a58', 'stroke-width': .3 }, g);
    svgEl('path', { d: 'M-24 -40 L0 -52 L24 -40 Z', fill: '#d9ae86', stroke: '#fff8ee', 'stroke-width': .7 }, g);
    // roof statues
    for (const sx of [-34, -12, 12, 34]) {
      svgEl('circle', { cx: sx, cy: -43, r: 2.2, fill: '#8a6a52', stroke: '#fff8ee', 'stroke-width': .4 }, g);
      svgEl('path', { d: `M${sx - 3} -40 h6`, stroke: '#8a6a52', 'stroke-width': 1 }, g);
    }
    svgEl('path', { d: 'M-2 -52 V-60 h12 v4 h-12 z', fill: '#c94b3f', stroke: '#fff8ee', 'stroke-width': .4 }, g);
    return g;
  }

  function doodlePanaderia(parent, x, y, sc = 1) {
    const g = svgEl('g', { class: 'doodle landmark casa-panaderia', transform: `translate(${x} ${y}) scale(${sc})` }, parent);
    landmarkShadow(g, 0, 4, 54, 7);
    svgEl('rect', { x: -46, y: -42, width: 92, height: 42, fill: '#c97a52', stroke: '#fff8ee', 'stroke-width': 1.1 }, g);
    svgEl('rect', { x: -50, y: -48, width: 100, height: 6, rx: 1, fill: '#8f4d35', stroke: '#fff8ee', 'stroke-width': .6 }, g);
    svgEl('path', { d: 'M-50 -48 L-42 -54 L42 -54 L50 -48', fill: '#b4552d', stroke: '#fff8ee', 'stroke-width': .6 }, g);
    // upper gallery
    svgEl('rect', { x: -42, y: -42, width: 84, height: 15, fill: '#e7b07d', stroke: '#fff8ee', 'stroke-width': .5 }, g);
    for (let i = -36; i <= 36; i += 12) {
      svgEl('rect', { x: i, y: -40, width: 6, height: 12, rx: .5, fill: '#f8e5c9', stroke: '#9b5e43', 'stroke-width': .4 }, g);
      svgEl('path', { d: `M${i - 1} -27 h8`, stroke: '#8f4d35', 'stroke-width': .8 }, g);
    }
    // central fresco
    svgEl('rect', { x: -14, y: -40, width: 28, height: 12, rx: .7, fill: '#f0cf85', stroke: '#9b5e43', 'stroke-width': .6 }, g);
    for (let i = 0; i < 4; i++) {
      svgEl('circle', { cx: -9 + i * 6, cy: -35, r: 1.4, fill: '#b4552d' }, g);
      svgEl('path', { d: `M${-9 + i * 6} -33 v4`, stroke: '#6b4a35', 'stroke-width': .7 }, g);
    }
    // arcade
    for (let i = 0; i < 5; i++) {
      const ax = -36 + i * 18;
      svgEl('path', { d: `M${ax} 0 V-18 Q${ax + 7} -26 ${ax + 14} -18 V0 Z`, fill: '#7b4a32', stroke: '#f8e5c9', 'stroke-width': .7 }, g);
      svgEl('path', { d: `M${ax + 2} -16 Q${ax + 7} -21 ${ax + 12} -16`, fill: 'none', stroke: '#e7b07d', 'stroke-width': .8 }, g);
    }
    // twin spires
    for (const tx of [-38, 30]) {
      svgEl('rect', { x: tx, y: -64, width: 8, height: 18, fill: '#d99a70', stroke: '#fff8ee', 'stroke-width': .5 }, g);
      svgEl('path', { d: `M${tx - 2} -64 L${tx + 4} -78 L${tx + 10} -64 Z`, fill: '#7f8a92', stroke: '#fff8ee', 'stroke-width': .5 }, g);
      svgEl('path', { d: `M${tx + 4} -78 V-84`, stroke: '#8a5a3c', 'stroke-width': .8 }, g);
      svgEl('circle', { cx: tx + 4, cy: -85, r: 1.4, fill: '#e8c86a' }, g);
    }
    // flower boxes
    for (const fx of [-30, 22]) {
      svgEl('rect', { x: fx, y: -27, width: 8, height: 3, rx: .4, fill: '#8a5a3c' }, g);
      for (let i = 0; i < 3; i++) svgEl('circle', { cx: fx + 1.4 + i * 2.6, cy: -28.5, r: 1.2, fill: i === 1 ? '#d06a52' : '#e8c86a' }, g);
    }
    return g;
  }

  function doodleMarketHall(parent, x, y, sc = 1) {
    const g = svgEl('g', { class: 'doodle landmark mercado-san-miguel', transform: `translate(${x} ${y}) scale(${sc})` }, parent);
    landmarkShadow(g, 0, 4, 56, 7);
    svgEl('rect', { x: -50, y: -9, width: 100, height: 9, rx: 1, fill: '#c88d48', stroke: '#fff8ee', 'stroke-width': .7 }, g);
    svgEl('rect', { x: -46, y: -31, width: 92, height: 22, fill: '#f6d7a7', stroke: '#fff8ee', 'stroke-width': .7 }, g);
    // iron columns
    for (const cx of [-44, -22, 0, 22, 44]) svgEl('rect', { x: cx - 1.2, y: -31, width: 2.4, height: 31, fill: '#3f6d5a' }, g);
    // glass arcade roof, three bays
    for (let i = 0; i < 3; i++) {
      const bx = -46 + i * 31;
      svgEl('path', { d: `M${bx} -31 Q${bx + 15.5} -55 ${bx + 31} -31 Z`, fill: '#d8e9df', stroke: '#3f6d5a', 'stroke-width': 1 }, g);
      svgEl('path', { d: `M${bx + 4} -31 Q${bx + 15.5} -49 ${bx + 27} -31`, fill: 'none', stroke: '#fff8ee', 'stroke-width': .8, opacity: .85 }, g);
      svgEl('path', { d: `M${bx + 15.5} -53 V-31`, stroke: '#3f6d5a', 'stroke-width': .7 }, g);
    }
    // sign
    svgEl('rect', { x: -21, y: -37, width: 42, height: 7, rx: 1, fill: '#fff8ea', stroke: '#3f6d5a', 'stroke-width': .5 }, g);
    const sign = svgEl('text', { x: 0, y: -31.8, 'font-size': 4.6, 'text-anchor': 'middle', fill: '#3f6d5a', 'font-family': 'Space Grotesk, sans-serif', 'font-weight': 700, 'letter-spacing': .12 }, g);
    sign.textContent = 'MERCADO';
    // produce
    for (let i = 0; i < 5; i++) {
      svgEl('circle', { cx: -38 + i * 19, cy: -13, r: 2.3, fill: i % 2 ? '#d06a52' : '#e8c86a' }, g);
      svgEl('path', { d: `M${-38 + i * 19} -15 q2 -2 4 0`, fill: 'none', stroke: '#3f6d5a', 'stroke-width': .6 }, g);
    }
    return g;
  }

  function doodleCasaVilla(parent, x, y, sc = 1) {
    const g = svgEl('g', { class: 'doodle landmark casa-villa', transform: `translate(${x} ${y}) scale(${sc})` }, parent);
    landmarkShadow(g, 0, 4, 48, 6);
    svgEl('rect', { x: -38, y: -36, width: 76, height: 36, fill: '#d9c3a5', stroke: '#fff8ee', 'stroke-width': 1 }, g);
    svgEl('rect', { x: -40, y: -40, width: 80, height: 5, rx: 1, fill: '#8f4d35', stroke: '#fff8ee', 'stroke-width': .5 }, g);
    // corner towers
    for (const tx of [-48, 32]) {
      svgEl('rect', { x: tx, y: -58, width: 16, height: 58, fill: tx < 0 ? '#b97958' : '#d9c3a5', stroke: '#fff8ee', 'stroke-width': .8 }, g);
      svgEl('path', { d: `M${tx - 2} -58 L${tx + 8} -72 L${tx + 18} -58 Z`, fill: '#7f8a92', stroke: '#fff8ee', 'stroke-width': .6 }, g);
      svgEl('rect', { x: tx + 5, y: -48, width: 6, height: 9, rx: .5, fill: '#7b5a45' }, g);
    }
    // arcade
    for (let i = 0; i < 4; i++) {
      const ax = -28 + i * 16;
      svgEl('path', { d: `M${ax} 0 V-15 Q${ax + 6} -22 ${ax + 12} -15 V0 Z`, fill: '#7b4a32', stroke: '#f3e4cf', 'stroke-width': .6 }, g);
    }
    // coat of arms
    svgEl('circle', { cx: 0, cy: -27, r: 4.6, fill: '#e8c86a', stroke: '#8f4d35', 'stroke-width': .7 }, g);
    svgEl('path', { d: 'M0 -31 v8 M-3 -27 h6', stroke: '#8f4d35', 'stroke-width': .8 }, g);
    svgEl('path', { d: 'M-38 -40 V-47 h10 v7', fill: '#c94b3f', stroke: '#fff8ee', 'stroke-width': .4 }, g);
    return g;
  }

  function doodleSolClock(parent, x, y, sc = 1) {
    const g = svgEl('g', { class: 'doodle landmark casa-correos', transform: `translate(${x} ${y}) scale(${sc})` }, parent);
    landmarkShadow(g, 0, 4, 42, 6);
    // main facade
    svgEl('rect', { x: -38, y: -42, width: 76, height: 42, fill: '#d98a63', stroke: '#fff8ee', 'stroke-width': 1.1 }, g);
    svgEl('rect', { x: -40, y: -46, width: 80, height: 5, rx: 1, fill: '#f2ddc3', stroke: '#fff8ee', 'stroke-width': .6 }, g);
    // facade windows
    for (const wx of [-29, -18, 12, 23]) {
      svgEl('rect', { x: wx, y: -36, width: 7, height: 10, rx: .5, fill: '#f8ead7', stroke: '#9b5e43', 'stroke-width': .4 }, g);
      svgEl('rect', { x: wx, y: -17, width: 7, height: 10, rx: .5, fill: '#f8ead7', stroke: '#9b5e43', 'stroke-width': .4 }, g);
    }
    // central tower
    svgEl('rect', { x: -15, y: -94, width: 30, height: 94, fill: '#e8c3a0', stroke: '#fff8ee', 'stroke-width': 1 }, g);
    svgEl('rect', { x: -18, y: -96, width: 36, height: 5, fill: '#f2ddc3', stroke: '#fff8ee', 'stroke-width': .4 }, g);
    svgEl('path', { d: 'M-19 -96 L0 -114 L19 -96 Z', fill: '#7f8a92', stroke: '#fff8ee', 'stroke-width': .7 }, g);
    // clock
    svgEl('circle', { cx: 0, cy: -74, r: 7.4, fill: '#fff8ea', stroke: '#5b3b2a', 'stroke-width': 1 }, g);
    svgEl('path', { d: 'M0 -74 V-79 M0 -74 L4 -71', stroke: '#5b3b2a', 'stroke-width': 1, 'stroke-linecap': 'round' }, g);
    for (const [dx, dy] of [[0, -80.5], [0, -67.5], [-7.5, -74], [7.5, -74]]) svgEl('circle', { cx: dx, cy: dy, r: .8, fill: '#5b3b2a' }, g);
    // belfry
    svgEl('path', { d: 'M-8 -92 V-100 Q0 -106 8 -100 V-92 Z', fill: '#7b4a32', stroke: '#f2ddc3', 'stroke-width': .5 }, g);
    // flag
    svgEl('path', { d: 'M0 -114 V-126', stroke: '#7b4a32', 'stroke-width': 1 }, g);
    svgEl('path', { d: 'M0 -126 h13 v5 h-13 z', fill: '#c94b3f', stroke: '#fff8ee', 'stroke-width': .4 }, g);
    svgEl('path', { d: 'M0 -121 h13 v3 h-13 z', fill: '#e8c86a' }, g);
    // ground arcade
    for (let i = 0; i < 4; i++) {
      const ax = -30 + i * 18;
      svgEl('path', { d: `M${ax} 0 V-10 Q${ax + 5} -16 ${ax + 10} -10 V0 Z`, fill: '#7b4a32', stroke: '#f2ddc3', 'stroke-width': .5 }, g);
    }
    return g;
  }

  function doodleBear(parent, x, y, sc = 1) {
    const g = svgEl('g', { class: 'doodle landmark oso-madrono', transform: `translate(${x} ${y}) scale(${sc})` }, parent);
    landmarkShadow(g, 0, 4, 22, 4);
    // pedestal
    svgEl('rect', { x: -14, y: -1, width: 28, height: 10, rx: 1, fill: '#d9c3a5', stroke: '#fff8ee', 'stroke-width': .6 }, g);
    svgEl('rect', { x: -11, y: -5, width: 22, height: 5, rx: .7, fill: '#c7ad8a', stroke: '#fff8ee', 'stroke-width': .4 }, g);
    // tree
    svgEl('path', { d: 'M7 -5 V-35', stroke: '#6b4a35', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, g);
    for (const [cx, cy, r] of [[3, -38, 7], [10, -42, 6], [14, -35, 6], [5, -46, 5]]) {
      svgEl('circle', { cx, cy, r, fill: '#6f9b75', stroke: '#fff8ee', 'stroke-width': .5 }, g);
    }
    for (const [cx, cy] of [[2, -41], [11, -45], [14, -34], [6, -47]]) svgEl('circle', { cx, cy, r: 1.2, fill: '#c94b3f' }, g);
    // bear
    svgEl('ellipse', { cx: -5, cy: -16, rx: 7, ry: 11, fill: '#6b5a45', stroke: '#fff8ee', 'stroke-width': .6 }, g);
    svgEl('circle', { cx: -5, cy: -31, r: 5.5, fill: '#6b5a45', stroke: '#fff8ee', 'stroke-width': .6 }, g);
    svgEl('circle', { cx: -8, cy: -35, r: 2.2, fill: '#6b5a45', stroke: '#fff8ee', 'stroke-width': .4 }, g);
    svgEl('circle', { cx: -2, cy: -35, r: 2.2, fill: '#6b5a45', stroke: '#fff8ee', 'stroke-width': .4 }, g);
    svgEl('ellipse', { cx: -5, cy: -29, rx: 2.4, ry: 1.6, fill: '#d9c3a5' }, g);
    svgEl('path', { d: 'M-9 -8 L-10 -4 M-1 -8 L0 -4', stroke: '#6b5a45', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
    svgEl('path', { d: 'M-11 -20 Q-15 -28 -9 -31', fill: 'none', stroke: '#6b5a45', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
    return g;
  }

  function doodleChurros(parent, x, y, sc = 1) {
    const g = svgEl('g', { class: 'doodle landmark san-gines', transform: `translate(${x} ${y}) scale(${sc})` }, parent);
    landmarkShadow(g, 0, 4, 27, 5);
    // cart
    svgEl('rect', { x: -20, y: -13, width: 40, height: 13, rx: 1, fill: '#b4552d', stroke: '#fff8ee', 'stroke-width': .7 }, g);
    svgEl('rect', { x: -22, y: -16, width: 44, height: 4, rx: 1, fill: '#e7b07d', stroke: '#fff8ee', 'stroke-width': .5 }, g);
    for (const wx of [-13, 13]) {
      svgEl('circle', { cx: wx, cy: 0, r: 4, fill: '#f2ddc3', stroke: '#8a5a3c', 'stroke-width': 1 }, g);
      svgEl('circle', { cx: wx, cy: 0, r: 1.2, fill: '#8a5a3c' }, g);
    }
    // striped awning
    svgEl('path', { d: 'M-26 -17 H26 L22 -27 Q14 -31 6 -27 Q0 -31 -6 -27 Q-14 -31 -22 -27 Z', fill: '#fff8ea', stroke: '#b4552d', 'stroke-width': .8 }, g);
    for (let i = -20; i <= 20; i += 8) svgEl('path', { d: `M${i} -17 L${i + 2} -27`, stroke: '#b4552d', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, g);
    // sign
    const sign = svgEl('text', { x: 0, y: -20, 'font-size': 4.5, 'text-anchor': 'middle', fill: '#7b3a28', 'font-family': 'Space Grotesk, sans-serif', 'font-weight': 700, 'letter-spacing': .08 }, g);
    sign.textContent = 'CHURROS';
    // churros and chocolate
    for (let i = 0; i < 4; i++) svgEl('path', { d: `M${-10 + i * 5} -11 q3 -8 6 -10`, fill: 'none', stroke: '#d99a4e', 'stroke-width': 1.2, 'stroke-linecap': 'round' }, g);
    svgEl('path', { d: 'M12 -10 h6 v5 h-6 z', fill: '#fff8ea', stroke: '#8a5a3c', 'stroke-width': .4 }, g);
    svgEl('path', { d: 'M13 -10 v-3', stroke: '#8a5a3c', 'stroke-width': .5 }, g);
    for (let i = 0; i < 2; i++) svgEl('path', { d: `M${-2 + i * 5} -28 q-2 -4 1 -7`, fill: 'none', stroke: '#fff8ee', 'stroke-width': .8, opacity: .75, 'stroke-linecap': 'round' }, g);
    return g;
  }

  function doodleArch(parent, x, y, sc = 1) {
    const g = svgEl('g', { class: 'doodle landmark arco-cuchilleros', transform: `translate(${x} ${y}) scale(${sc})` }, parent);
    landmarkShadow(g, 0, 4, 32, 5);
    svgEl('rect', { x: -30, y: -38, width: 60, height: 38, fill: '#d9c3a5', stroke: '#fff8ee', 'stroke-width': 1 }, g);
    svgEl('rect', { x: -33, y: -42, width: 66, height: 5, rx: 1, fill: '#b98257', stroke: '#fff8ee', 'stroke-width': .5 }, g);
    // opening
    svgEl('path', { d: 'M-16 0 V-22 Q0 -37 16 -22 V0 Z', fill: '#7b4a32', stroke: '#f3e4cf', 'stroke-width': .8 }, g);
    svgEl('path', { d: 'M-18 0 V-22 Q0 -40 18 -22 V0', fill: 'none', stroke: '#f3e4cf', 'stroke-width': 2.4 }, g);
    // stone blocks
    for (let i = 0; i < 4; i++) {
      svgEl('path', { d: `M${-28 + i * 15} -42 V-4`, stroke: '#c7ad8a', 'stroke-width': .5 }, g);
    }
    // steps
    for (let i = 0; i < 3; i++) svgEl('path', { d: `M${-20 + i * 3} ${i * 3} H${20 - i * 3}`, stroke: '#8a6a52', 'stroke-width': 1 }, g);
    // lantern
    svgEl('path', { d: 'M22 -30 h3 v8 h-3 z', fill: '#f4d28a', stroke: '#8a5a3c', 'stroke-width': .4 }, g);
    svgEl('path', { d: 'M20 -30 h7', stroke: '#8a5a3c', 'stroke-width': .7 }, g);
    return g;
  }

  function doodleFountain(parent, x, y, sc = 1) {
    const g = svgEl('g', { class: 'doodle landmark fuente-tritones', transform: `translate(${x} ${y}) scale(${sc})` }, parent);
    landmarkShadow(g, 0, 4, 32, 5);
    // basin
    svgEl('ellipse', { cx: 0, cy: 0, rx: 30, ry: 8, fill: '#cfe3dc', stroke: '#fff8ee', 'stroke-width': 1 }, g);
    svgEl('ellipse', { cx: 0, cy: 0, rx: 25, ry: 5.8, fill: '#9ccfc4', stroke: '#e8f4ef', 'stroke-width': .6 }, g);
    // water arcs
    svgEl('path', { d: 'M-16 -2 Q-8 -14 0 -8 Q8 -14 16 -2', fill: 'none', stroke: '#e8f4ef', 'stroke-width': 1.1, opacity: .9 }, g);
    // pedestal and bowl
    svgEl('rect', { x: -4, y: -20, width: 8, height: 20, rx: 1, fill: '#d9c3a5', stroke: '#fff8ee', 'stroke-width': .6 }, g);
    svgEl('ellipse', { cx: 0, cy: -21, rx: 14, ry: 4, fill: '#f2ddc3', stroke: '#fff8ee', 'stroke-width': .7 }, g);
    svgEl('ellipse', { cx: 0, cy: -22, rx: 10, ry: 2.6, fill: '#9ccfc4' }, g);
    // tritons
    for (const tx of [-11, 11]) {
      svgEl('circle', { cx: tx, cy: -12, r: 2.4, fill: '#6f9b75', stroke: '#fff8ee', 'stroke-width': .4 }, g);
      svgEl('path', { d: `M${tx} -10 q${tx < 0 ? -4 : 4} 4 ${tx < 0 ? -2 : 2} 8`, fill: 'none', stroke: '#6f9b75', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, g);
      svgEl('path', { d: `M${tx} -9 q${tx < 0 ? -7 : 7} -2 ${tx < 0 ? -9 : 9} -6`, fill: 'none', stroke: '#6f9b75', 'stroke-width': 1.2 }, g);
    }
    // reeds
    for (let i = 0; i < 4; i++) svgEl('path', { d: `M${-26 + i * 17} 2 q-2 -8 0 -13`, fill: 'none', stroke: '#6f9b75', 'stroke-width': .9, opacity: .7 }, g);
    return g;
  }

  function doodleCafeShop(parent, x, y, sc = 1, label = 'HEY MY COFFEE') {
    const g = svgEl('g', { class: 'doodle landmark cafe-shop', transform: `translate(${x} ${y}) scale(${sc})` }, parent);
    landmarkShadow(g, 0, 3, 30, 4);
    svgEl('rect', { x: -28, y: -27, width: 56, height: 27, fill: '#f2d8b8', stroke: '#fff8ee', 'stroke-width': .8 }, g);
    svgEl('rect', { x: -30, y: -31, width: 60, height: 5, rx: 1, fill: '#b4552d', stroke: '#fff8ee', 'stroke-width': .5 }, g);
    // awning
    svgEl('path', { d: 'M-26 -21 H26 L23 -13 Q18 -10 13 -13 Q8 -10 3 -13 Q-2 -10 -7 -13 Q-12 -10 -17 -13 Q-22 -10 -26 -13 Z', fill: '#fff8ea', stroke: '#b4552d', 'stroke-width': .6 }, g);
    for (let i = -22; i <= 22; i += 9) svgEl('path', { d: `M${i} -21 L${i + 1} -13`, stroke: '#b4552d', 'stroke-width': 1.8 }, g);
    // sign
    const sign = svgEl('text', { x: 0, y: -24, 'font-size': 4.3, 'text-anchor': 'middle', fill: '#7b3a28', 'font-family': 'Caveat, cursive', 'font-weight': 700 }, g);
    sign.textContent = label;
    // window with cakes
    svgEl('rect', { x: -20, y: -8, width: 22, height: 12, rx: .6, fill: '#f8ead7', stroke: '#8a5a3c', 'stroke-width': .5 }, g);
    for (let i = 0; i < 3; i++) {
      svgEl('circle', { cx: -14 + i * 6, cy: -2, r: 2.2, fill: i === 1 ? '#d06a52' : '#e8c86a' }, g);
      svgEl('path', { d: `M${-14 + i * 6} -4 v4`, stroke: '#8a5a3c', 'stroke-width': .4 }, g);
    }
    // door
    svgEl('rect', { x: 9, y: -8, width: 11, height: 16, rx: .7, fill: '#8a5a3c', stroke: '#f2ddc3', 'stroke-width': .5 }, g);
    svgEl('circle', { cx: 17, cy: 0, r: .7, fill: '#e8c86a' }, g);
    return g;
  }

  function doodleBakeryShop(parent, x, y, sc = 1, label = 'TIKETIKO') {
    const g = svgEl('g', { class: 'doodle landmark bakery-shop', transform: `translate(${x} ${y}) scale(${sc})` }, parent);
    landmarkShadow(g, 0, 3, 30, 4);
    svgEl('rect', { x: -28, y: -27, width: 56, height: 27, fill: '#f4ddc3', stroke: '#fff8ee', 'stroke-width': .8 }, g);
    svgEl('rect', { x: -30, y: -31, width: 60, height: 5, rx: 1, fill: '#a7771e', stroke: '#fff8ee', 'stroke-width': .5 }, g);
    // awning
    svgEl('path', { d: 'M-26 -21 H26 L23 -13 Q18 -10 13 -13 Q8 -10 3 -13 Q-2 -10 -7 -13 Q-12 -10 -17 -13 Q-22 -10 -26 -13 Z', fill: '#fff8ea', stroke: '#a7771e', 'stroke-width': .6 }, g);
    for (let i = -22; i <= 22; i += 9) svgEl('path', { d: `M${i} -21 L${i + 1} -13`, stroke: '#a7771e', 'stroke-width': 1.8 }, g);
    const sign = svgEl('text', { x: 0, y: -24, 'font-size': 4.4, 'text-anchor': 'middle', fill: '#6b4a2b', 'font-family': 'Caveat, cursive', 'font-weight': 700 }, g);
    sign.textContent = label;
    // bread window
    svgEl('rect', { x: -20, y: -8, width: 22, height: 12, rx: .6, fill: '#f8ead7', stroke: '#8a5a3c', 'stroke-width': .5 }, g);
    for (let i = 0; i < 3; i++) {
      svgEl('ellipse', { cx: -14 + i * 6, cy: -2, rx: 3.2, ry: 1.8, fill: '#e0a94a', stroke: '#8a5a3c', 'stroke-width': .4, transform: `rotate(${-12 + i * 12} ${-14 + i * 6} -2)` }, g);
    }
    svgEl('rect', { x: 9, y: -8, width: 11, height: 16, rx: .7, fill: '#8a5a3c', stroke: '#f2ddc3', 'stroke-width': .5 }, g);
    svgEl('circle', { cx: 17, cy: 0, r: .7, fill: '#e8c86a' }, g);
    return g;
  }

  function buildDoodles(parent) {
    // Plaza de Oriente and the start
    doodleTree(parent, 300, 430, 1.2);
    doodleBench(parent, 352, 438, 1.2);
    doodlePerson(parent, 374, 431, '#c88d48', { bag: true, scale: 1.35 });
    doodlePerson(parent, 397, 435, '#315edb', { scale: 1.3 });
    doodlePigeon(parent, 430, 455, 1.25);
    doodlePigeon(parent, 448, 462, 1.2);
    doodleRoyalPalace(parent, 155, 340, 1.3);
    doodleFountain(parent, 265, 410, 1.2);
    landmarkLabel(parent, 265, 450, 'Fuente de los Tritones', 12);

    // Plaza de Isabel II / Teatro Real
    doodleOpera(parent, 520, 470, 1.55);
    landmarkLabel(parent, 645, 500, 'Teatro Real', 13);
    doodleTree(parent, 570, 386, .9);
    doodlePerson(parent, 614, 372, '#7a5cc7', { scale: 1.3 });
    doodleDog(parent, 636, 379, 1.25);

    // Plaza Mayor / Casa de la Panadería
    doodlePanaderia(parent, 815, 660, 1.2);
    doodleArcade(parent, 760, 700, 1.2);
    doodlePerson(parent, 728, 722, '#315edb', { scale: 1.35 });
    doodlePerson(parent, 758, 714, '#b4552d', { bag: true, scale: 1.4 });
    doodlePerson(parent, 842, 722, '#3f6d4b', { scale: 1.3 });
    doodlePerson(parent, 806, 734, '#c88d48', { hat: true, scale: 1.2 });
    doodleCat(parent, 866, 744, 1.35);
    doodlePigeon(parent, 790, 772, 1.25);
    doodlePigeon(parent, 812, 780, 1.15);
    doodleMarketStall(parent, 690, 774, 1.35);
    doodleBirds(parent, 800, 662, 1.1);

    // Mercado de San Miguel and the old town
    doodleMarketHall(parent, 570, 770, 1.2);
    doodlePerson(parent, 660, 792, '#c88d48', { hat: true, scale: 1.3 });
    doodleCasaVilla(parent, 430, 830, 1.25);
    landmarkLabel(parent, 450, 900, 'Casa de la Villa', 12);
    doodleArch(parent, 700, 845, 1.25);
    landmarkLabel(parent, 700, 885, 'Arco de Cuchilleros', 12);
    doodleChurros(parent, 725, 625, 1.3);
    landmarkLabel(parent, 725, 555, 'San Ginés', 12.5);

    // Café and bakery storefront details
    doodleCafeShop(parent, 1150, 390, 1.15, 'HEY MY COFFEE');
    doodleCafeTable(parent, 1185, 440, 1.2);
    doodleAwning(parent, 982, 586, '#b4552d', 1.25);
    doodleCafeTable(parent, 982, 606, 1.4);
    doodlePerson(parent, 1032, 620, '#6f9b75', { bag: true, scale: 1.2 });
    doodleBakeryShop(parent, 550, 975, 1.15, 'TIKETIKO');
    doodleBakeryBasket(parent, 600, 982, 1.2);
    doodlePerson(parent, 560, 606, '#315edb', { scale: 1.2 });

    // Puerta del Sol
    doodleSolClock(parent, 1240, 520, 1.2);
    landmarkLabel(parent, 1288, 430, 'Casa de Correos', 12);
    doodleBear(parent, 1190, 650, 1.5);
    landmarkLabel(parent, 1190, 710, 'El Oso y el Madroño', 12);
    doodlePerson(parent, 1238, 568, '#6f9b75', { scale: 1.35 });
    doodleDog(parent, 1260, 576, 1.25);
    doodleBike(parent, 1090, 690, 1.25);
    doodlePigeon(parent, 1210, 592, 1.2);

    // Calle Mayor
    doodlePerson(parent, 870, 680, '#315edb', { scale: 1.25 });
    doodlePerson(parent, 902, 690, '#b4552d', { scale: 1.15 });
    doodleTree(parent, 720, 800, .85);
  }

  function buildMap() {
    const svg = $('#map');
    svg.setAttribute('viewBox', `0 0 ${D.meta.w} ${D.meta.h}`);

    const defs = svgEl('defs', {}, svg);

    const grain = svgEl('pattern', { id: 'grain', width: 19, height: 19, patternUnits: 'userSpaceOnUse' }, defs);
    svgEl('circle', { cx: 2, cy: 3, r: .7, fill: '#d3c2a6', opacity: .42 }, grain);
    svgEl('circle', { cx: 11, cy: 9, r: .55, fill: '#d3c2a6', opacity: .33 }, grain);
    svgEl('circle', { cx: 6, cy: 14, r: .6, fill: '#d3c2a6', opacity: .28 }, grain);

    const fogGrad = svgEl('linearGradient', { id: 'fogGrad', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    svgEl('stop', { offset: '0', 'stop-color': '#f4e4cf', 'stop-opacity': '0' }, fogGrad);
    svgEl('stop', { offset: '.45', 'stop-color': '#f4e4cf', 'stop-opacity': '.9' }, fogGrad);
    svgEl('stop', { offset: '1', 'stop-color': '#f4e4cf', 'stop-opacity': '1' }, fogGrad);

    const foldGrad = svgEl('linearGradient', { id: 'foldGrad', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    svgEl('stop', { offset: '0', 'stop-color': '#8d7a5f', 'stop-opacity': '.16' }, foldGrad);
    svgEl('stop', { offset: '1', 'stop-color': '#8d7a5f', 'stop-opacity': '0' }, foldGrad);

    const hatch = svgEl('pattern', { id: 'fogHatch', width: 16, height: 16, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(28)' }, defs);
    svgEl('path', { d: 'M0 0V16', stroke: '#c2b094', 'stroke-width': .6, opacity: .32 }, hatch);

    svgEl('rect', { x: 0, y: 0, width: D.meta.w, height: D.meta.h, fill: '#f4e4cf' }, svg);
    svgEl('rect', { x: 0, y: 0, width: D.meta.w, height: D.meta.h, fill: 'url(#grain)', opacity: .55 }, svg);

    const areaGroup = svgEl('g', {}, svg);
    for (const a of D.areas) {
      svgEl('path', { d: pathD(a.p) + 'Z', class: `area-${a.k}` }, areaGroup);
    }

    const shadowGroup = svgEl('g', { class: 'building-shadow', transform: 'translate(3.2,4.4)' }, svg);
    const buildingGroup = svgEl('g', {}, svg);
    const fills = ['#ead6bb', '#e5ceaf', '#eedec7', '#e0c7a7', '#e8d3b6', '#f0e2cf'];
    D.buildings.forEach((b, i) => {
      const d = pathD(b.p) + 'Z';
      svgEl('path', { d }, shadowGroup);
      let fill = fills[(i * 7 + b.p.length) % fills.length];
      if (b.k === 1) fill = '#ddc2a0';
      if (b.k === 2) fill = '#d6ac7d';
      svgEl('path', { d, fill, class: b.k ? 'building landmark' : 'building' }, buildingGroup);
    });

    const widths = {
      secondary: [18.5, 14.5], tertiary: [16, 12.7],
      residential: [11, 8.2], living_street: [10, 7.4],
      service: [8, 5.8], pedestrian: [12.2, 9.5],
      footway: [0, 2.4], steps: [0, 2.8], cycleway: [0, 2], path: [0, 2.2],
    };
    const groups = {};
    for (const r of D.roads) (groups[r.k] ||= []).push(pathD(r.p));
    const casing = svgEl('g', { class: 'road-casing' }, svg);
    const roadFill = svgEl('g', {}, svg);
    for (const k in groups) {
      const [cw, fw] = widths[k] || [9, 6.4];
      const d = groups[k].join('');
      if (cw) svgEl('path', { d, 'stroke-width': cw }, casing);
      let cls = 'road-fill';
      if (k === 'pedestrian') cls += ' pedestrian';
      if (k === 'footway' || k === 'path') cls += ' foot';
      if (k === 'steps') cls += ' steps';
      if (k === 'cycleway') cls += ' cycle';
      svgEl('path', { d, 'stroke-width': fw, class: cls }, roadFill);
    }

    const treeGroup = svgEl('g', {}, svg);
    D.trees.forEach((t, i) => {
      const r = 2.05 + ((i * 13) % 7) / 9;
      svgEl('circle', { cx: t[0], cy: t[1], r: r + .7, fill: '#7fa368', opacity: .5 }, treeGroup);
      svgEl('circle', { cx: t[0] - .4, cy: t[1] - .65, r, fill: '#9cbf83', stroke: '#7fa368', 'stroke-width': .5 }, treeGroup);
    });
    for (const f of D.fountains) {
      svgEl('circle', { cx: f[0], cy: f[1], r: 3.2, fill: '#a9cbcc', stroke: '#8fb4b5', 'stroke-width': .8 }, treeGroup);
    }

    const doodleGroup = svgEl('g', { class: 'doodles' }, svg);
    buildDoodles(doodleGroup);

    const metroGroup = svgEl('g', {}, svg);
    for (const m of D.metro) {
      const g = svgEl('g', { class: 'metro-badge' }, metroGroup);
      svgEl('title', {}, g).textContent = `Metro ${m.n}`;
      svgEl('circle', { cx: m.x, cy: m.y, r: 7.6 }, g);
      const t = svgEl('text', { x: m.x, y: m.y + 3.1, 'font-size': 8.6 }, g);
      t.textContent = 'M';
    }

    const labels = svgEl('g', {}, svg);
    for (const l of D.labels) {
      const t = svgEl('text', {
        x: l.x, y: l.y,
        'font-size': l.s,
        transform: `rotate(${l.a} ${l.x} ${l.y})`,
        class: `map-label ${l.k}`,
      }, labels);
      t.textContent = l.t;
    }

    // The next district is folded away until Unit 0 is finished. The real map
    // continues underneath; this is only the game's unfolding layer.
    fogEl = svgEl('g', { id: 'fog' }, svg);
    svgEl('rect', { x: 1318, y: 0, width: D.meta.w - 1318, height: D.meta.h, fill: 'url(#fogGrad)' }, fogEl);
    svgEl('rect', { x: 1318, y: 0, width: D.meta.w - 1318, height: D.meta.h, fill: 'url(#fogHatch)' }, fogEl);
    svgEl('rect', { x: 1318, y: 0, width: 34, height: D.meta.h, fill: 'url(#foldGrad)' }, fogEl);
    svgEl('path', { d: 'M1322 0 L1298 1240', fill: 'none', stroke: '#bfae92', 'stroke-width': 1.4, 'stroke-dasharray': '7 6' }, fogEl);

    const card = svgEl('g', { class: 'fog-card', transform: 'translate(1472 712)' }, fogEl);
    svgEl('rect', { x: -88, y: -64, width: 176, height: 128, rx: 15 }, card);
    svgEl('path', {
      d: 'M-68 -36v-5a6 6 0 0 1 12 0v5',
      fill: 'none', stroke: '#9c672b', 'stroke-width': 1.7, class: 'lock',
    }, card);
    svgEl('rect', {
      x: -73, y: -36, width: 20, height: 15, rx: 3,
      fill: 'none', stroke: '#9c672b', 'stroke-width': 1.7,
    }, card);
    svgEl('circle', { cx: -63, cy: -28.5, r: 1.4, fill: '#9c672b' }, card);
    fogTitle = svgEl('text', { x: -44, y: -31, class: 'fog-title' }, card);
    fogTitle.textContent = 'NEXT DISTRICT';
    fogName = svgEl('text', { x: -44, y: -10, class: 'fog-name' }, card);
    fogName.textContent = 'El Retiro';
    fogSub1 = svgEl('text', { x: -68, y: 15, class: 'fog-sub' }, card);
    fogSub1.textContent = 'Complete Unit 0';
    fogSub2 = svgEl('text', { x: -68, y: 31, class: 'fog-sub' }, card);
    fogSub2.textContent = 'to open the map';

    // A faint trail connects the mission stops. The active route is drawn on top.
    const trail = svgEl('g', { id: 'journeyTrail' }, svg);
    journeyEls = [
      svgEl('path', { class: 'journey-line', d: '' }, trail),
      svgEl('path', { class: 'journey-line', d: '' }, trail),
    ];

    const route = svgEl('g', { id: 'route' }, svg);
    routeCasing = svgEl('path', { id: 'routeCasing', d: '' }, route);
    routeLine = svgEl('path', { id: 'routeLine', d: '' }, route);

    updateFog(false);
  }

  function updateFog(animate = true) {
    if (!fogEl) return;
    if (allDone()) {
      if (animate) setTimeout(() => fogEl.classList.add('unlocked'), 350);
      else fogEl.classList.add('unlocked');
    } else {
      fogEl.classList.remove('unlocked');
    }
  }

  /* --------------------------------------------------------------- markers */
  const poiEls = {};
  let avatarEl;

  function markerMarkup(t) {
    const disc = t.type === 'discovery';
    const lesson = !disc ? LESSONS[t.lesson] : null;
    const num = disc ? '' : `<span class="num">${t.lesson}</span>`;
    const check = `<span class="check" hidden>${ICON.check}</span>`;
    const lock = `<span class="lock" hidden>${ICON.lock}</span>`;
    const steam = (!disc && t.id === 'cafe') ? `<span class="steam"><i></i><i></i><i></i></span>` : '';
    const icon = disc ? ICON[t.icon] : ICON[t.kind];
    const kicker = disc ? T('Discovery', 'Открытие') : T('Next', 'Следующая');
    return `
      <span class="pin" role="button" tabindex="0" aria-label="${t.name}">
        ${num}${icon}${check}${lock}${steam}
      </span>
      <span class="tag" role="button" tabindex="-1">
        <span class="next-kicker">${kicker}</span>
        <b>${t.name}</b>
        <small>${disc ? `${T('Discovery', 'Открытие')} · +${t.xp || 10} XP` : `${T(isLive() ? 'Lesson' : 'Mission', isLive() ? 'Урок' : 'Миссия')} ${t.lesson} · ${lesson.kind === 'cafe' ? T('Café', 'Кафе') : T('Bakery', 'Пекарня')}`}</small>
      </span>`;
  }

  function buildMarkers() {
    const host = $('#markers');
    host.innerHTML = '';

    for (const t of targets) {
      const el = document.createElement('div');
      el.className = `poi ${t.type === 'discovery' ? 'discovery' : 'mission'}`;
      el.dataset.poi = t.id;
      el.dataset.id = t.id;
      el.dataset.kind = t.type;
      el.innerHTML = markerMarkup(t);
      host.appendChild(el);
      poiEls[t.id] = el;
    }

    avatarEl = document.createElement('div');
    avatarEl.className = 'avatar-marker';
    avatarEl.innerHTML = `
      <span class="shadow"></span>
      <img class="photo" src="assets/elena.jpg" alt="Elena">
      <span class="name">Elena <span>· you</span></span>`;
    host.appendChild(avatarEl);

    host.addEventListener('click', (e) => {
      const el = e.target.closest('[data-poi]');
      if (!el) return;
      e.stopPropagation();
      openSheet(el.dataset.poi);
    });
    host.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const el = e.target.closest('[data-poi]');
      if (!el) return;
      e.preventDefault();
      openSheet(el.dataset.poi);
    });
  }

  function avatarDisplay() {
    if (state.avatar) return state.avatar;
    return { x: state.pos.x, y: state.pos.y };
  }

  function positionMarkers() {
    for (const t of targets) {
      const el = poiEls[t.id];
      if (!el) continue;
      const s = screenOf(t);
      el.style.transform = `translate3d(${s.x}px, ${s.y}px, 0)`;
    }
    if (avatarEl) {
      const a = screenOf(avatarDisplay());
      avatarEl.style.transform = `translate3d(${a.x}px, ${a.y}px, 0)`;
      avatarEl.classList.toggle('walking', !!state.walking);
    }
  }

  function updateMarkerStates() {
    const next = nextLesson();
    for (const t of targets) {
      const el = poiEls[t.id];
      if (!el) continue;
      const disc = t.type === 'discovery';
      const live = !disc ? liveLesson(t.lesson) : null;
      const locked = !disc && isLive() && (!live || live.status === 'locked');
      const done = disc ? !!state.visited[t.id] : live ? live.status === 'done' : !!state.done[t.lesson];
      const isNext = !disc && !locked && next === t.lesson;
      const selected = state.selected === t.id;
      const at = state.pos.at === t.id;
      const walkingTarget = state.walking && state.walking.targetId === t.id;

      el.classList.toggle('done', done);
      el.classList.toggle('locked', locked);
      el.classList.toggle('visited', disc && done);
      el.classList.toggle('next', isNext);
      el.classList.toggle('selected', selected);
      el.classList.toggle('at', at);
      el.classList.toggle('walking-target', !!walkingTarget);

      const check = el.querySelector('.check');
      if (check) check.hidden = !done;
      const lockBadge = el.querySelector('.lock');
      if (lockBadge) lockBadge.hidden = !locked;
      const kicker = el.querySelector('.next-kicker');
      if (kicker) {
        if (disc) kicker.textContent = done ? T('Collected', 'Собрано') : T('Discovery', 'Открытие');
        else if (locked) kicker.textContent = live ? T('Locked', 'Закрыт') : T('Coming soon', 'Скоро');
        else kicker.textContent = T('Next', 'Следующая');
      }
      const small = el.querySelector('.tag small');
      if (small) {
        if (disc) small.textContent = `${T('Discovery', 'Открытие')} · +${t.xp || 10} XP`;
        else {
          const kind = t.kind === 'cafe' ? T('Café', 'Кафе') : T('Bakery', 'Пекарня');
          small.textContent = `${T(isLive() ? 'Lesson' : 'Mission', isLive() ? 'Урок' : 'Миссия')} ${t.lesson} · ${kind}`;
        }
      }
      const pin = el.querySelector('.pin');
      if (pin) {
        const bits = [t.name];
        if (disc) bits.push(T('Discovery', 'Открытие'));
        else bits.push(`${T(isLive() ? 'Lesson' : 'Mission', isLive() ? 'Урок' : 'Миссия')} ${t.lesson}`);
        if (locked) bits.push(T('locked', 'закрыт'));
        else if (done) bits.push(disc ? T('collected', 'собрано') : T('completed', 'пройдена'));
        else if (isNext) bits.push(T('next stop', 'следующая остановка'));
        pin.setAttribute('aria-label', bits.join(', '));
      }
    }
  }

  function updateWalkingProgress(p) {
    const id = state.walking && state.walking.targetId;
    if (id && poiEls[id]) poiEls[id].style.setProperty('--walk', `${Math.round(p * 360)}deg`);
    const bar = $('#walkBar');
    if (bar) bar.style.width = `${Math.round(p * 100)}%`;
  }

  /* ---------------------------------------------------------------- graph -- */
  const N = D.graph.nodes.length;
  const ADJ = Array.from({ length: N }, () => []);
  for (const [a, b, c] of D.graph.edges) {
    ADJ[a].push([b, c]);
    ADJ[b].push([a, c]);
  }

  class MinHeap {
    constructor() { this.h = []; }
    get size() { return this.h.length; }
    push(v, d) {
      const h = this.h;
      h.push({ v, d });
      let i = h.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (h[p].d <= h[i].d) break;
        [h[p], h[i]] = [h[i], h[p]];
        i = p;
      }
    }
    pop() {
      const h = this.h;
      if (!h.length) return null;
      const top = h[0], last = h.pop();
      if (h.length) {
        h[0] = last;
        let i = 0;
        for (;;) {
          const l = 2 * i + 1, r = l + 1;
          let m = i;
          if (l < h.length && h[l].d < h[m].d) m = l;
          if (r < h.length && h[r].d < h[m].d) m = r;
          if (m === i) break;
          [h[i], h[m]] = [h[m], h[i]];
          i = m;
        }
      }
      return top;
    }
  }

  function findPath(from, to) {
    if (from === to) return [from];
    const dist = new Float64Array(N).fill(Infinity);
    const prev = new Int32Array(N).fill(-1);
    const seen = new Uint8Array(N);
    const heap = new MinHeap();
    dist[from] = 0;
    heap.push(from, 0);
    while (heap.size) {
      const top = heap.pop();
      const u = top.v;
      if (seen[u]) continue;
      seen[u] = 1;
      if (u === to) break;
      for (const [v, w] of ADJ[u]) {
        const nd = dist[u] + w;
        if (nd < dist[v] - 1e-9) {
          dist[v] = nd;
          prev[v] = u;
          heap.push(v, nd);
        }
      }
    }
    if (!Number.isFinite(dist[to])) return null;
    const path = [];
    let u = to;
    while (u !== -1) {
      path.push(u);
      u = prev[u];
    }
    return path.reverse();
  }

  function routePoints(toNode, end) {
    const path = findPath(state.pos.node, toNode);
    if (!path) return null;
    const pts = path.map((i) => D.graph.nodes[i]);
    const start = avatarDisplay();
    if (Math.hypot(pts[0][0] - start.x, pts[0][1] - start.y) > 1) pts.unshift([start.x, start.y]);
    if (end) {
      const last = pts[pts.length - 1];
      if (Math.hypot(last[0] - end.x, last[1] - end.y) > 1) pts.push([end.x, end.y]);
    }
    return pts;
  }

  function getJourneyPaths() {
    if (journeyCache) return journeyCache;
    const cafe = poiForLesson(1);
    const bakery = poiForLesson(2);
    const p1 = findPath(D.start.node, cafe.node);
    const p2 = findPath(cafe.node, bakery.node);
    journeyCache = {
      p1: p1 ? p1.map((i) => D.graph.nodes[i]) : null,
      p2: p2 ? p2.map((i) => D.graph.nodes[i]) : null,
    };
    return journeyCache;
  }

  function drawJourneyTrail() {
    if (!journeyEls.length) return;
    const cache = getJourneyPaths();
    const next = nextLesson();
    const segs = [
      { path: cache.p1, cls: state.done[1] ? 'done' : next === 1 ? 'next' : 'future' },
      { path: cache.p2, cls: state.done[2] ? 'done' : next === 2 ? 'next' : 'future' },
    ];
    segs.forEach((s, i) => {
      const el = journeyEls[i];
      if (!el) return;
      el.setAttribute('d', s.path ? pathD(s.path) : '');
      el.setAttribute('class', `journey-line ${s.cls}`);
    });
  }

  /* --------------------------------------------------------------- routing */
  function drawRoute(points, mode) {
    if (!routeLine || !routeCasing) return;
    if (!points || points.length < 2) {
      clearRoute();
      return;
    }
    const d = pathD(points);
    routeLine.setAttribute('d', d);
    routeCasing.setAttribute('d', d);
    routeLine.style.opacity = '1';
    routeCasing.style.opacity = mode === 'walking' ? '.9' : '.55';
    routeLine.classList.toggle('walking', mode === 'walking');
  }

  function clearRoute() {
    if (!routeLine) return;
    routeLine.style.opacity = '0';
    routeCasing.style.opacity = '0';
    routeLine.classList.remove('walking');
    setTimeout(() => {
      if (routeLine.style.opacity === '0') {
        routeLine.setAttribute('d', '');
        routeCasing.setAttribute('d', '');
      }
    }, 420);
  }

  function computePreview() {
    if (state.walking) return null;
    const id = state.selected || (nextLesson() ? poiForLesson(nextLesson()).id : null);
    if (!id) return null;
    const target = targetById[id];
    if (!target) return null;
    if (state.pos.at === id) return { target, points: null, minutes: 0, at: true };
    const pts = routePoints(target.node, arrivalPoint(target));
    if (!pts) return null;
    const meters = pathLength(pts) / D.meta.scale;
    return { target, points: pts, meters, minutes: Math.max(1, Math.round(meters / 78)), at: false };
  }

  function drawPreview() {
    if (state.walking) return;
    if (!state.preview || !state.preview.points) {
      clearRoute();
      return;
    }
    drawRoute(state.preview.points, 'preview');
  }

  function minutesTo(target) {
    if (!target) return 0;
    if (state.pos.at === target.id) return 0;
    const pts = routePoints(target.node, arrivalPoint(target));
    if (!pts) return 0;
    return Math.max(1, Math.round(pathLength(pts) / D.meta.scale / 78));
  }

  /* --------------------------------------------------------------- walking */
  function walkTo(id) {
    if (state.walking) return;
    const target = targetById[id];
    if (!target) return;
    if (isLive() && target.type === 'mission') {
      const live = liveLesson(target.lesson);
      if (!live || live.status === 'locked') { openSheet(id); return; }
    }
    if (state.pos.at === id) {
      openSheet(id);
      return;
    }
    const end = arrivalPoint(target);
    const pts = routePoints(target.node, end);
    if (!pts || pts.length < 2) {
      toast(T('I can\'t find the route. Try again.', 'Не могу найти дорогу. Попробуй ещё раз.'));
      return;
    }
    state.selected = id;
    closeSheet(true);
    state.preview = null;
    const total = pathLength(pts);
    const duration = clamp(total / 150, 1.7, 4.8) * 1000;
    state.walking = {
      targetId: id,
      target,
      points: pts,
      total,
      start: performance.now(),
      duration,
      progress: 0,
    };
    drawRoute(pts, 'walking');
    updateWalkingProgress(0);
    updateChrome();
    updateMarkerStates();
    requestAnimationFrame(stepWalk);
  }

  function stepWalk(now) {
    const w = state.walking;
    if (!w) return;
    const t = clamp((now - w.start) / w.duration, 0, 1);
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const p = pointAt(w.points, w.total * eased);
    state.avatar = p;
    w.progress = eased;
    updateWalkingProgress(eased);
    positionMarkers();
    if (t >= 1) {
      finishWalk();
      return;
    }
    requestAnimationFrame(stepWalk);
  }

  function finishWalk() {
    const w = state.walking;
    if (!w) return;
    const target = w.target;
    state.walking = null;
    state.avatar = null;
    state.pos = { ...arrivalPoint(target), node: target.node, at: target.id };
    updateWalkingProgress(0);
    persist();
    refresh();
    setTimeout(() => openSheet(target.id), 220);
  }

  /* ------------------------------------------------------------------ hud -- */
  function renderJourney() {
    const rail = $('#journeyRail');
    if (!rail) return;
    const next = nextLesson();
    const stops = [1, 2].map((n) => {
      const lesson = LESSONS[n];
      const poi = poiForLesson(n);
      const meta = MISSION_META[n];
      const live = liveLesson(n);
      const locked = isLive() && (!live || live.status === 'locked');
      const done = isLive() ? !!(live && live.status === 'done') : !!state.done[n];
      const current = !locked && next === n;
      const selected = state.selected === poi.id;
      const cls = locked ? 'locked' : done ? 'done' : current ? 'current' : 'upcoming';
      const sub = locked
        ? (live ? T('Locked', 'Закрыт') : T('Coming soon', 'Скоро'))
        : done ? T('Completed', 'Пройден')
          : current ? T('Next', 'Следующая')
            : T('Available', 'Доступен');
      const aria = [
        `${T(isLive() ? 'Lesson' : 'Mission', isLive() ? 'Урок' : 'Миссия')} ${n}: ${lessonTitle(n)}`,
        sub,
      ].filter(Boolean).join(', ');
      return `<button class="jstop ${cls}${selected ? ' selected' : ''}" type="button" data-j="${n}" aria-pressed="${selected}" aria-label="${aria}">
        <span class="jnum">${locked ? ICON.lock : done ? '✓' : n}</span>
        <span class="jico" data-kind="${lesson.kind}">${ICON[lesson.kind]}</span>
        <span class="jcopy"><b>${T(meta.short.en, meta.short.ru)}</b><small>${sub}</small></span>
      </button>`;
    });
    const seg1 = isLive()
      ? (state.done[1] ? 'done' : next === 1 ? 'current' : '')
      : (state.done[1] ? 'done' : next === 1 ? 'current' : '');
    const seg2 = allDone() ? 'done' : (state.done[1] && next === 2) ? 'current' : '';
    const district = `<span class="rail-seg ${seg2}"><i></i></span>
      <button class="jstop district ${allDone() ? 'unlocked' : 'locked'}" type="button" data-district="retiro" aria-label="${T('Next district', 'Следующий район')}: El Retiro">
        <span class="jnum">${allDone() ? ICON.check : ICON.lock}</span>
        <span class="jico">${ICON.pin}</span>
        <span class="jcopy"><b>El Retiro</b><small>${allDone() ? T('Open', 'Открыт') : T('Next district', 'Следующий район')}</small></span>
      </button>`;
    rail.innerHTML = `${stops[0]}<span class="rail-seg ${seg1}"><i></i></span>${stops[1]}${district}`;
  }

  function updateChrome() {
    const total = isLive() ? state.lms.count : 2;
    const doneCount = isLive() ? state.lms.doneCount : ((state.done[1] ? 1 : 0) + (state.done[2] ? 1 : 0));
    const pct = total ? Math.round((doneCount / total) * 100) : 0;
    $('#missionCount').textContent = `${doneCount} / ${total}`;
    $('#missionLabel').textContent = isLive() ? T('lessons', 'уроки') : T('missions', 'миссии');
    $('#progressPct').textContent = `${pct}%`;
    $('#xpCount').textContent = String(state.xp);
    renderJourney();
    updateMarkerStates();
    drawJourneyTrail();

    const dock = $('#dock');
    const icon = $('#dockIcon');
    const eyebrow = $('#dockEyebrow');
    const title = $('#dockTitle');
    const meta = $('#dockMeta');
    const go = $('#dockGo');
    const details = $('#dockDetails');
    const next = nextLesson();

    dock.classList.remove('complete', 'walking');
    go.disabled = false;
    details.disabled = false;
    details.hidden = false;

    if (state.walking) {
      const t = state.walking.target;
      const mins = Math.max(1, Math.round(pathLength(state.walking.points) / D.meta.scale / 78));
      dock.classList.add('walking');
      icon.dataset.kind = t.type === 'discovery' ? 'discovery' : t.kind;
      icon.innerHTML = t.type === 'discovery' ? ICON[t.icon] : ICON[t.kind];
      eyebrow.textContent = T('On the way', 'В пути');
      title.textContent = t.name;
      meta.textContent = `${mins} ${T('min', 'мин')} · ${T('follow the dotted line', 'иди по пунктиру')}`;
      go.textContent = T('On the way…', 'В пути…');
      go.disabled = true;
      details.disabled = true;
      return;
    }

    if (isLive() && state.lms.allDone) {
      dock.classList.add('complete');
      icon.dataset.kind = 'done';
      icon.innerHTML = ICON.check;
      eyebrow.textContent = T('Unit 0 complete', 'Раздел 0 пройден');
      title.textContent = T('Neighbourhood complete!', 'Квартал пройден!');
      meta.textContent = T('El Retiro is now open on the map', 'Эль-Ретиро теперь открыт на карте');
      go.textContent = T('Explore map', 'Смотреть карту');
      details.textContent = T('Back home', 'На главную');
      return;
    }

    if (isLive() && state.lms.trial && state.lms.finished) {
      dock.classList.add('complete');
      icon.dataset.kind = 'done';
      icon.innerHTML = ICON.check;
      eyebrow.textContent = T('Free lesson complete', 'Бесплатный урок пройден');
      title.textContent = T('Unlock the full course', 'Открой полный курс');
      meta.textContent = T('Every lesson, all activities and the Madrid map', 'Все уроки, все задания и карта Мадрида');
      go.textContent = T('Unlock the course', 'Открыть курс');
      details.textContent = T('Back home', 'На главную');
      return;
    }

    if (isLive() && state.lms.finished) {
      dock.classList.add('complete');
      icon.dataset.kind = 'done';
      icon.innerHTML = ICON.check;
      eyebrow.textContent = T('Up to date', 'Всё пройдено');
      title.textContent = T('You’re up to date', 'Ты всё прошёл(а)');
      meta.textContent = T('New lessons are added every week', 'Новые уроки появляются каждую неделю');
      go.textContent = T('Back home', 'На главную');
      details.textContent = T('Course list', 'Список уроков');
      return;
    }

    if (isLive() && !state.lms.count) {
      dock.classList.add('complete');
      icon.dataset.kind = 'done';
      icon.innerHTML = ICON.lock;
      eyebrow.textContent = T('Coming soon', 'Скоро');
      title.textContent = T('Lessons are being prepared', 'Уроки готовятся');
      meta.textContent = T('Check back shortly', 'Загляни чуть позже');
      go.textContent = T('Back home', 'На главную');
      details.textContent = T('Course list', 'Список уроков');
      return;
    }

    if (isLive() && !next) {
      dock.classList.add('complete');
      icon.dataset.kind = 'done';
      icon.innerHTML = ICON.lock;
      eyebrow.textContent = T('Next lesson', 'Следующий урок');
      title.textContent = T('The next lesson is being prepared', 'Следующий урок готовится');
      meta.textContent = T('New lessons are added every week', 'Новые уроки появляются каждую неделю');
      go.textContent = T('Back home', 'На главную');
      details.textContent = T('Course list', 'Список уроков');
      return;
    }

    if (!next) {
      dock.classList.add('complete');
      icon.dataset.kind = 'done';
      icon.innerHTML = ICON.check;
      eyebrow.textContent = T('Unit 0 complete', 'Раздел 0 пройден');
      title.textContent = T('Neighbourhood complete!', 'Квартал пройден!');
      meta.textContent = T('El Retiro is now open on the map', 'Эль-Ретиро теперь открыт на карте');
      go.textContent = T('Explore map', 'Смотреть карту');
      details.textContent = T('Reset demo', 'Сбросить демо');
      return;
    }

    const lesson = LESSONS[next];
    const poi = poiForLesson(next);
    const live = liveLesson(next);
    const at = state.pos.at === poi.id;
    const mins = state.preview && state.preview.target.id === poi.id ? state.preview.minutes : minutesTo(poi);
    icon.dataset.kind = poi.kind;
    icon.innerHTML = ICON[poi.kind];
    eyebrow.textContent = at ? T('You are here', 'Ты здесь') : T(isLive() ? 'Next lesson' : 'Next mission', isLive() ? 'Следующий урок' : 'Следующая миссия');
    title.textContent = isLive() ? lessonTitle(next) : `${T('Mission', 'Миссия')} ${next} · ${lesson.title}`;
    meta.textContent = isLive() && live
      ? `${poi.name} · ${live.minutes} ${T('min', 'мин')} · ${live.activities} ${T('activities', 'заданий')}`
      : at
        ? `${poi.name} · +${lesson.reward} XP`
        : `${poi.name} · ${mins} ${T('min walk', 'мин пешком')} · +${lesson.reward} XP`;
    go.textContent = isLive()
      ? (live && live.pct > 0 ? T('Continue lesson', 'Продолжить урок') : T('Start lesson', 'Начать урок'))
      : at ? T('Start mission', 'Начать миссию') : T('Walk there', 'Идти туда');
    details.textContent = T('Details', 'Подробнее');
  }

  function updatePreviewAndRoute() {
    state.preview = computePreview();
    updateChrome();
    drawPreview();
    positionMarkers();
  }

  /* --------------------------------------------------------------- sheet -- */
  function renderLocalGem(n, done) {
    const el = $('#sheetLocalGem');
    if (!el) return;
    const place = PLACE_STORIES[n];
    if (!place) { el.hidden = true; return; }
    el.hidden = false;
    el.classList.toggle('unlocked', !!done);
    $('#sheetGemBadgeLabel').textContent = done
      ? T('Local tip unlocked', 'Локальный совет открыт')
      : T('Featured local', 'Место из подборки');
    const hasRating = !!place.rating;
    $('#sheetGemRatingWrap').hidden = !hasRating;
    $('#sheetGemCategory').hidden = hasRating;
    if (hasRating) {
      $('#sheetGemRating').textContent = place.rating;
      $('#sheetGemCount').textContent = `· ${place.reviews} ${T('Google reviews', 'отзывов Google')}`;
    } else {
      $('#sheetGemCategory').textContent = place.category[state.lang];
    }
    $('#sheetGemQuote').textContent = `“${place.quote[state.lang]}”`;
    $('#sheetGemSource').textContent = place.attribution[state.lang];
    $('#sheetGemSignature').textContent = `${T('Try', 'Попробуй')}: ${place.signature[state.lang]}`;
    $('#sheetGemMaps').href = place.maps;
    $('#sheetGemMapsLabel').textContent = place.linkLabel
      ? place.linkLabel[state.lang]
      : T('Open in Google Maps', 'Открыть в Google Maps');
  }

  function fillLiveMission(target) {
    const n = target.lesson;
    const live = liveLesson(n);
    const lesson = LESSONS[n];
    const missing = !live;
    const locked = !live || live.status === 'locked';
    const done = !!(live && live.status === 'done');
    const at = state.pos.at === target.id;
    const sheet = $('#sheet');
    const media = $('#sheetMedia');

    sheet.classList.remove('discovery');
    media.classList.remove('discovery');
    $('#sheetHeroImg').src = lesson.img;
    $('#sheetHeroImg').alt = lesson.title;
    $('#sheetStatus').textContent = `${T('Lesson', 'Урок')} ${n}`;
    $('#sheetStatus').className = 'badge';
    $('#sheetDoneBadge').textContent = T('Completed', 'Пройдена');
    $('#sheetDoneBadge').hidden = !done;

    const status = missing
      ? T('Coming soon', 'Скоро')
      : locked ? T('Locked lesson', 'Урок закрыт')
        : done ? T('Completed lesson', 'Урок пройден')
          : live.pct > 0 ? T('In progress', 'В процессе')
            : T('Available lesson', 'Доступный урок');
    const title = live
      ? (state.lang === 'ru' ? (live.titleRu || live.titleEn) : live.titleEn)
      : T(lesson.titleEn, lesson.titleRu);
    const goal = live
      ? (state.lang === 'ru' ? (live.goalRu || live.goalEn) : live.goalEn)
      : lesson.goal[state.lang];
    const meta = live
      ? `${live.activities} ${T('activities', 'заданий')} · ${live.minutes} ${T('min', 'мин')}`
      : T('Not published yet', 'Ещё не опубликован');

    $('#sheetEyebrow').textContent = status;
    $('#sheetEyebrow').style.color = (missing || locked) ? 'var(--gold-deep)' : '';
    $('#sheetMeta').textContent = meta;
    $('#sheetTitle').textContent = title;
    $('#sheetSubtitle').textContent = `${lesson.title} · ${target.name}`;
    $('#sheetGoal').textContent = goal;
    $('#sheetReward').innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 8.4l6.1-.9L12 2Z"/></svg><span>+50 XP</span>`;
    $('#sheetReward').hidden = !live || locked;

    const chips = $('#sheetChips');
    chips.innerHTML = '';
    for (const c of lesson.chips[state.lang]) {
      const span = document.createElement('span');
      span.className = 'chip';
      span.textContent = c;
      chips.appendChild(span);
    }
    $('#sheetLearnLabel').textContent = T('You\'ll learn', 'Ты освоишь');
    $('#sheetMissionBox').hidden = missing;
    $('#sheetMissionLabel').textContent = T('Your mission', 'Твоя миссия');
    $('#sheetMission').textContent = lesson.mission[state.lang];

    $('#sheetPlaceIcon').dataset.kind = target.kind;
    $('#sheetPlaceIcon').innerHTML = ICON[target.kind];
    $('#sheetPlaceName').textContent = target.name;
    $('#sheetPlaceMeta').textContent = target.address;
    renderLocalGem(n, done);

    const routeNote = $('#sheetRouteNote');
    if (missing) {
      routeNote.innerHTML = '';
    } else if (at) {
      routeNote.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg><span>${T('You are here.', 'Ты здесь.')}</span>`;
    } else {
      const mins = minutesTo(target);
      routeNote.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${ICON.walk.replace(/<svg[^>]*>|<\/svg>/g, '')}</svg><span>${mins ? `<b>${mins} ${T('min walk', 'мин пешком')}</b> ${T('from your position', 'от твоего места')}` : T('Calculating the route…', 'Считаю маршрут…')}</span>`;
    }

    const success = $('#sheetSuccess');
    success.classList.toggle('show', done);
    $('#sheetSuccessText').textContent = T('Lesson complete. You can return any time.', 'Урок пройден. Можно вернуться в любой момент.');

    const primary = $('#sheetPrimary');
    const secondary = $('#sheetSecondary');
    secondary.hidden = false;
    primary.disabled = false;
    if (missing) {
      primary.textContent = T('Coming soon', 'Скоро');
      primary.disabled = true;
      secondary.textContent = T('Close', 'Закрыть');
    } else if (locked) {
      primary.textContent = T('Unlock the course', 'Открыть курс');
      secondary.textContent = T('Close', 'Закрыть');
    } else if (done) {
      primary.textContent = T('Review lesson', 'Повторить урок');
      secondary.textContent = `${T('Walk here', 'Идти сюда')} · ${minutesTo(target)} ${T('min', 'мин')}`;
    } else if (live.pct > 0) {
      primary.textContent = T('Continue lesson', 'Продолжить урок');
      secondary.textContent = `${T('Walk here', 'Идти сюда')} · ${minutesTo(target)} ${T('min', 'мин')}`;
    } else {
      primary.textContent = T('Start lesson', 'Начать урок');
      secondary.textContent = `${T('Walk here', 'Идти сюда')} · ${minutesTo(target)} ${T('min', 'мин')}`;
    }

    $('#sheetDemoNote').textContent = missing
      ? T('This stop will open when the lesson is published.', 'Эта остановка откроется, когда урок опубликуют.')
      : locked
        ? T('Included in the full course.', 'Входит в полный курс.')
        : T('Opens the existing lesson player.', 'Открывает существующий урок.');
  }

  function fillSheet(id) {
    const target = targetById[id];
    if (!target) return;
    if (isLive() && target.type === 'mission') { fillLiveMission(target); return; }
    const disc = target.type === 'discovery';
    const sheet = $('#sheet');
    const media = $('#sheetMedia');
    const done = disc ? !!state.visited[id] : !!state.done[target.lesson];
    const at = state.pos.at === id;
    const next = nextLesson();

    sheet.classList.toggle('discovery', disc);
    media.classList.toggle('discovery', disc);
    sheet.classList.toggle('has-img', disc && !!target.img);

    if (disc) {
      $('#sheetFallbackIcon').innerHTML = ICON[target.icon] || ICON.sparkle;
      $('#sheetFallbackName').textContent = target.title;
      $('#sheetFallbackLabel').textContent = T('Discovery', 'Открытие');
      if (target.img) { $('#sheetHeroImg').src = target.img; $('#sheetHeroImg').alt = target.title; }
      $('#sheetStatus').textContent = T('Discovery', 'Открытие');
      $('#sheetStatus').className = 'badge discovery';
      $('#sheetDoneBadge').textContent = T('Completed', 'Пройдено');
    } else {
      const lesson = LESSONS[target.lesson];
      $('#sheetHeroImg').src = lesson.img;
      $('#sheetHeroImg').alt = lesson.title;
      $('#sheetStatus').textContent = `${T('Mission', 'Миссия')} ${target.lesson}`;
      $('#sheetStatus').className = 'badge';
      $('#sheetDoneBadge').textContent = T('Completed', 'Пройдена');
    }
    $('#sheetDoneBadge').hidden = !done;

    const lesson = !disc ? LESSONS[target.lesson] : null;
    const title = disc ? target.title : lesson.title;
    const subtitle = disc ? target.subtitle[state.lang] : `${lesson.subtitle[state.lang]} · ${target.name}`;
    const goal = disc ? (target.quest ? target.quest[state.lang] : target.fact[state.lang]) : lesson.goal[state.lang];
    const meta = disc
      ? `${target.minutes || 9} ${T('min', 'мин')} · A1 · ${T('Listening', 'Аудирование')}`
      : `${lesson.duration[state.lang]} · A1`;
    const status = disc
      ? T('Discovery', 'Открытие')
      : done ? T('Mission complete', 'Миссия выполнена') : T('Available mission', 'Доступная миссия');
    const reward = disc ? (target.xp || 10) : lesson.reward;

    $('#sheetEyebrow').textContent = status;
    $('#sheetEyebrow').style.color = '';
    $('#sheetMeta').textContent = meta;
    $('#sheetReward').innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 8.4l6.1-.9L12 2Z"/></svg><span>+${reward} XP</span>`;
    $('#sheetTitle').textContent = title;
    $('#sheetSubtitle').textContent = subtitle;
    $('#sheetGoal').textContent = goal;

    const chips = $('#sheetChips');
    chips.innerHTML = '';
    const chipList = disc ? target.words : lesson.chips[state.lang];
    for (const c of chipList) {
      const span = document.createElement('span');
      span.className = 'chip';
      span.textContent = c;
      chips.appendChild(span);
    }
    $('#sheetLearnLabel').textContent = disc
      ? T('Words you will hear', 'Слова, которые услышишь')
      : T('You\'ll learn', 'Ты освоишь');

    const missionBox = $('#sheetMissionBox');
    missionBox.hidden = disc;
    if (!disc) {
      $('#sheetMissionLabel').textContent = T('Your mission', 'Твоя миссия');
      $('#sheetMission').textContent = lesson.mission[state.lang];
    }

    if (disc) $('#sheetLocalGem').hidden = true;
    else renderLocalGem(target.lesson, done);
    $('#sheetPlaceIcon').dataset.kind = disc ? 'discovery' : target.kind;
    $('#sheetPlaceIcon').innerHTML = disc ? (ICON[target.icon] || ICON.sparkle) : ICON[target.kind];
    $('#sheetPlaceName').textContent = disc ? target.title : target.name;
    $('#sheetPlaceMeta').innerHTML = disc
      ? `${target.address} · <em>${T('real Madrid landmark', 'настоящая достопримечательность')}</em>`
      : target.address;

    const routeNote = $('#sheetRouteNote');
    if (at) {
      routeNote.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg><span>${T('You are here.', 'Ты здесь.')}</span>`;
    } else {
      const mins = minutesTo(target);
      routeNote.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${ICON.walk.replace(/<svg[^>]*>|<\/svg>/g, '')}</svg><span>${mins ? `<b>${mins} ${T('min walk', 'мин пешком')}</b> ${T('from your position', 'от твоего места')}` : T('Calculating the route…', 'Считаю маршрут…')}</span>`;
    }

    const success = $('#sheetSuccess');
    success.classList.toggle('show', done);
    $('#sheetSuccessText').textContent = disc
      ? T('Discovery complete. +10 XP added.', 'Открытие пройдено. +10 XP.')
      : T('Mission complete. You can come back any time.', 'Миссия выполнена. Можно вернуться в любой момент.');

    const primary = $('#sheetPrimary');
    const secondary = $('#sheetSecondary');
    secondary.hidden = false;
    primary.disabled = false;

    if (disc) {
      primary.textContent = done ? T('Listen again', 'Слушать снова') : T('Start listening', 'Начать аудирование');
      secondary.textContent = at ? T('Close', 'Закрыть') : `${T('Walk here', 'Идти сюда')} · ${minutesTo(target)} ${T('min', 'мин')}`;
    } else if (done && at) {
      primary.textContent = next ? T('Go to next mission', 'К следующей миссии') : T('Close', 'Закрыть');
      secondary.textContent = T('View again', 'Посмотреть снова');
    } else if (done) {
      primary.textContent = `${T('Walk here', 'Идти сюда')} · ${minutesTo(target)} ${T('min', 'мин')}`;
      secondary.textContent = T('View lesson', 'Смотреть урок');
    } else if (at) {
      primary.textContent = `${T('Start mission', 'Начать миссию')} →`;
      secondary.textContent = T('Mark as done (demo)', 'Отметить пройденной (демо)');
    } else {
      primary.textContent = `${T('Walk here', 'Идти сюда')} · ${minutesTo(target)} ${T('min', 'мин')}`;
      secondary.textContent = T('Mark as done (demo)', 'Отметить пройденной (демо)');
    }

    $('#sheetDemoNote').textContent = disc
      ? T('Opens a short listening lesson.', 'Открывает короткий урок аудирования.')
      : T('Demo: the real lesson would open here.', 'Демо: здесь откроется настоящий урок.');
  }

  function openSheet(id) {
    if (state.walking) return;
    const target = targetById[id];
    if (!target) return;
    state.lastFocus = document.activeElement;
    state.selected = id;
    state.openSheet = id;
    fillSheet(id);
    $('#sheet').classList.add('open');
    $('#sheet').setAttribute('aria-hidden', 'false');
    document.body.classList.add('sheet-open');
    if (matchMedia('(max-width: 860px)').matches) $('#scrim').classList.add('show');
    state.preview = computePreview();
    updateMarkerStates();
    drawPreview();
    setTimeout(() => $('#sheetClose').focus(), 80);
  }

  function closeSheet(keepSelection = false) {
    if (!state.openSheet && !keepSelection) return;
    state.openSheet = null;
    if (!keepSelection) state.selected = null;
    $('#sheet').classList.remove('open');
    $('#sheet').setAttribute('aria-hidden', 'true');
    document.body.classList.remove('sheet-open');
    $('#scrim').classList.remove('show');
    updateMarkerStates();
    state.preview = computePreview();
    updateChrome();
    drawPreview();
    if (!keepSelection && state.lastFocus && document.contains(state.lastFocus)) {
      try { state.lastFocus.focus(); } catch (_) {}
    }
  }

  /* --------------------------------------------------------------- modal -- */
  const audio = new Audio();
  audio.preload = 'none';

  function fillModal(id) {
    const poi = poiById[id];
    if (!poi) return;
    const lesson = LESSONS[poi.lesson];
    $('#modalImg').src = lesson.img;
    $('#modalImg').alt = lesson.title;
    $('#modalBadge').textContent = `${T('Mission', 'Миссия')} ${poi.lesson}`;
    $('#modalEyebrow').textContent = T('Mission preview · demo', 'Предпросмотр миссии · демо');
    $('#modalTitle').textContent = lesson.title;
    $('#modalSubtitle').textContent = lesson.subtitle[state.lang];
    $('#modalGoal').textContent = lesson.goal[state.lang];

    const chunks = $('#modalChunks');
    chunks.innerHTML = '';
    lesson.chunks.forEach((c, i) => {
      const row = document.createElement('div');
      row.className = 'chunk';
      const n = document.createElement('span');
      n.textContent = String(i + 1);
      const b = document.createElement('b');
      b.textContent = c;
      row.append(n, b);
      chunks.appendChild(row);
    });

    const play = $('#modalPlay');
    const row = $('#modalAudioRow');
    row.classList.remove('playing');
    play.innerHTML = ICON.play;
    if (lesson.audio) {
      play.disabled = false;
      play.setAttribute('aria-label', T('Play audio', 'Слушать аудио'));
      $('#modalAudioTitle').textContent = lesson.chunks[0];
      $('#modalAudioSub').textContent = lesson.audioLine[state.lang];
    } else {
      play.disabled = true;
      $('#modalAudioTitle').textContent = T('Content in preparation', 'Содержание готовится');
      $('#modalAudioSub').textContent = lesson.audioLine[state.lang];
    }

    const complete = $('#modalComplete');
    const done = !!state.done[poi.lesson];
    complete.disabled = done;
    complete.textContent = done
      ? T('Mission complete', 'Миссия выполнена')
      : T('Complete mission (demo)', 'Завершить миссию (демо)');
    $('#modalNote').textContent = T(
      'In the real app, this button opens the full lesson. Here it only marks the mission as done.',
      'В настоящем приложении эта кнопка открывает весь урок. Здесь она только отмечает миссию пройденной.'
    );
  }

  function openLessonModal(id) {
    if (isLive()) return;
    const poi = poiById[id];
    if (!poi) return;
    state.modalLesson = id;
    fillModal(id);
    $('#modal').classList.add('open');
    $('#modal').setAttribute('aria-hidden', 'false');
    audio.pause();
    setTimeout(() => $('#modalClose').focus(), 80);
  }

  function closeLessonModal() {
    state.modalLesson = null;
    audio.pause();
    audio.currentTime = 0;
    $('#modalAudioRow').classList.remove('playing');
    $('#modal').classList.remove('open');
    $('#modal').setAttribute('aria-hidden', 'true');
  }

  function toggleAudio() {
    const id = state.modalLesson;
    if (!id) return;
    const lesson = LESSONS[poiById[id].lesson];
    if (!lesson.audio) return;
    if (!audio.src || !audio.src.endsWith(lesson.audio.split('/').pop())) {
      audio.src = lesson.audio;
    }
    if (audio.paused) {
      audio.play().then(() => {
        $('#modalAudioRow').classList.add('playing');
        $('#modalPlay').innerHTML = ICON.pause;
        $('#modalPlay').setAttribute('aria-label', T('Pause audio', 'Пауза'));
      }).catch(() => {
        toast(T('Audio isn\'t available.', 'Аудио недоступно.'));
      });
    } else {
      audio.pause();
      $('#modalAudioRow').classList.remove('playing');
      $('#modalPlay').innerHTML = ICON.play;
      $('#modalPlay').setAttribute('aria-label', T('Play audio', 'Слушать аудио'));
    }
  }

  audio.addEventListener('ended', () => {
    $('#modalAudioRow').classList.remove('playing');
    $('#modalPlay').innerHTML = ICON.play;
    $('#modalPlay').setAttribute('aria-label', T('Play audio', 'Слушать аудио'));
  });

  /* ------------------------------------------------------------ completion */
  function markComplete(lessonNumber) {
    if (isLive()) return;
    if (state.done[lessonNumber]) return;
    state.done[lessonNumber] = true;
    state.xp += 50;
    persist();
    const poi = poiForLesson(lessonNumber);
    if (poi) {
      const s = screenOf(poi);
      burst(s.x, s.y - 30);
      xpPop(s.x, s.y - 80, 50);
    }
    updateChrome();
    state.preview = computePreview();
    drawPreview();
    if (state.openSheet) fillSheet(state.openSheet);
    const justFinishedUnit = allDone();
    if (justFinishedUnit) {
      updateFog(true);
      setTimeout(() => {
        toast(T('Unit 0 complete · El Retiro unlocked', 'Раздел 0 пройден · Эль-Ретиро открыт'));
      }, 500);
    } else {
      toast(T('Mission complete · +50 XP', 'Миссия выполнена · +50 XP'));
    }
    if (state.modalLesson) closeLessonModal();
    persist();
  }

  function refresh() {
    state.preview = computePreview();
    updateChrome();
    drawPreview();
    positionMarkers();
  }

  /* ---------------------------------------------------------------- toast -- */
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  function xpPop(x, y, amount) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = document.createElement('span');
    el.textContent = `+${amount} XP`;
    el.style.cssText = `position:fixed;left:${x}px;top:${y}px;z-index:75;pointer-events:none;transform:translate(-50%,-50%);font:700 15px 'Space Grotesk',sans-serif;color:#6B4A00;text-shadow:0 2px 6px rgba(255,252,244,.9);transition:transform .9s ease,opacity .9s ease;`;
    document.body.appendChild(el);
    requestAnimationFrame(() => {
      el.style.transform = 'translate(-50%,-120%)';
      el.style.opacity = '0';
    });
    setTimeout(() => el.remove(), 1000);
  }

  function burst(x, y) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const host = document.createElement('div');
    host.className = 'confetti';
    const colors = ['#3B2BF5', '#FF4438', '#FFD43B', '#4BD3A0', '#0E0E12', '#2A1DD6'];
    for (let i = 0; i < 28; i++) {
      const p = document.createElement('i');
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--dx', `${(Math.random() - 0.5) * 240}px`);
      p.style.setProperty('--dy', `${60 + Math.random() * 180}px`);
      p.style.setProperty('--rot', `${(Math.random() - 0.5) * 540}deg`);
      p.style.animationDelay = `${Math.random() * 0.08}s`;
      host.appendChild(p);
    }
    document.body.appendChild(host);
    setTimeout(() => host.remove(), 1900);
  }

  /* ------------------------------------------------------------- language -- */
  function applyLang() {
    document.documentElement.lang = state.lang;
    $$('.lang [data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang)));
    $('#brandTag').textContent = isLive()
      ? T('Madrid map', 'Карта Мадрида')
      : T('Madrid map · demo', 'Карта Мадрида · демо');
    $('#meLevel').textContent = `${isLive() ? state.lms.level : 'A1'} · ${T('Madrid', 'Мадрид')}`;
    $('#unitEyebrow').textContent = isLive()
      ? `${T('Madrid · Unit', 'Мадрид · Раздел')} ${state.lms.unitPosition}`
      : T('Madrid · Unit 0', 'Мадрид · Раздел 0');
    $('#unitTitle').textContent = isLive()
      ? (state.lang === 'ru' ? state.lms.unitTitleRu : state.lms.unitTitleEn)
      : T('Primeros pasos', 'Первые шаги');
    $('#unitPlace').textContent = isLive() ? state.lms.district : T('Sol & Austrias', 'Соль и Аустрия');
    $('#missionLabel').textContent = isLive() ? T('lessons', 'уроки') : T('missions', 'миссии');
    $('#map').setAttribute('aria-label', T(
      'Real map of Madrid: Sol, Plaza Mayor and the Austrias',
      'Настоящая карта Мадрида: Соль, Пласа-Майор и Аустрия'
    ));
    $('#viewport').setAttribute('aria-label', T('Madrid map', 'Карта Мадрида'));
    const avatarName = document.querySelector('.avatar-marker .name');
    if (avatarName) avatarName.innerHTML = `Elena <span>· ${T('you', 'ты')}</span>`;
    if (fogTitle) {
      fogTitle.textContent = T('NEXT DISTRICT', 'СЛЕДУЮЩИЙ РАЙОН');
      fogName.textContent = T('El Retiro', 'Эль-Ретиро');
      fogSub1.textContent = isLive() && !allDone()
        ? T('More stops open', 'Новые остановки')
        : T('Complete Unit 0', 'Заверши Раздел 0');
      fogSub2.textContent = isLive() && !allDone()
        ? T('as the course grows', 'по мере роста курса')
        : T('to open the map', 'чтобы открыть карту');
    }
    $('#resetBtn').style.display = isLive() ? 'none' : '';
    $('#resetBtn').title = T('Reset demo', 'Сбросить демо');
    $('#resetBtn').setAttribute('aria-label', T('Reset demo', 'Сбросить демо'));
    $('#fitMap').title = T('Show the whole map', 'Показать всю карту');
    $('#locate').title = T('Centre on Elena', 'Найти Елену');
    updateChrome();
    if (state.openSheet) fillSheet(state.openSheet);
    if (state.modalLesson) fillModal(state.modalLesson);
    persist();
  }

  function setLang(lang) {
    state.lang = lang === 'ru' ? 'ru' : 'en';
    applyLang();
  }

  /* --------------------------------------------------------------- events -- */
  function resetDemo() {
    try {
      localStorage.removeItem(STORE);
      Object.keys(localStorage).filter((k) => k.startsWith('es-discovery-v1:')).forEach((k) => localStorage.removeItem(k));
    } catch (_) {}
    location.href = location.pathname;
  }

  function bindEvents() {
    $$('.lang [data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));

    $('#resetBtn').addEventListener('click', () => {
      if (confirm(T('Reset the demo? Your progress will be deleted.', 'Сбросить демо? Прогресс будет удалён.'))) {
        resetDemo();
      }
    });

    $('#dockGo').addEventListener('click', () => {
      if (state.walking) return;
      if (isLive()) {
        if (state.lms.allDone) { closeSheet(); fitInitial(true); return; }
        if (state.lms.trial && state.lms.finished) { location.href = '../home/?view=pricing&from=map'; return; }
        if (state.lms.finished || !state.lms.count) { location.href = '../home/'; return; }
        const n = nextLesson();
        if (!n) { location.href = '../home/'; return; }
        const l = liveLesson(n);
        if (l) location.href = `../lesson/?id=${encodeURIComponent(l.lessonId)}`;
        return;
      }
      if (allDone()) {
        closeSheet();
        fitInitial(true);
        return;
      }
      const next = nextLesson();
      if (!next) return;
      const poi = poiForLesson(next);
      if (state.pos.at === poi.id) openLessonModal(poi.id);
      else walkTo(poi.id);
    });

    $('#dockDetails').addEventListener('click', () => {
      if (state.walking) return;
      if (isLive()) {
        if (state.lms.allDone || state.lms.finished || !state.lms.count) { location.href = '../home/'; return; }
        if (state.lms.trial && state.lms.finished) { location.href = '../home/?view=pricing&from=map'; return; }
        const n = nextLesson();
        if (n) openSheet(poiForLesson(n).id);
        else location.href = '../home/';
        return;
      }
      if (allDone()) {
        if (confirm(T('Reset the demo? Your progress will be deleted.', 'Сбросить демо? Прогресс будет удалён.'))) resetDemo();
        return;
      }
      const next = nextLesson();
      if (next) openSheet(poiForLesson(next).id);
    });

    $('#journeyRail').addEventListener('click', (e) => {
      const district = e.target.closest('[data-district]');
      if (district) {
        closeSheet();
        const p = { x: 1460, y: 610 };
        flyTo(centerOn(p, Math.max(state.cam.s, 0.92)));
        toast(allDone()
          ? T('El Retiro is open · the map can grow east', 'Эль-Ретиро открыт · карта растёт на восток')
          : T('Finish Unit 0 to open El Retiro', 'Заверши Раздел 0, чтобы открыть Эль-Ретиро'));
        return;
      }
      const btn = e.target.closest('[data-j]');
      if (!btn) return;
      const poi = poiForLesson(Number(btn.dataset.j));
      if (poi) openSheet(poi.id);
    });

    $('#sheetClose').addEventListener('click', () => closeSheet());
    $('#scrim').addEventListener('click', () => closeSheet());

    $('#sheetPrimary').addEventListener('click', () => {
      const id = state.openSheet;
      if (!id) return;
      const target = targetById[id];
      if (!target) return;
      if (target.type === 'discovery') {
        const lms = params.get('lms');
        location.href = `../discovery/?id=${encodeURIComponent(id)}&lang=${state.lang}${lms ? `&lms=${encodeURIComponent(lms)}` : ''}`;
        return;
      }
      if (isLive()) {
        const live = liveLesson(target.lesson);
        if (!live) return;
        if (live.status === 'locked') {
          location.href = '../home/?view=pricing&from=map';
          return;
        }
        location.href = `../lesson/?id=${encodeURIComponent(live.lessonId)}`;
        return;
      }
      const lesson = LESSONS[target.lesson];
      const done = !!state.done[lesson.number];
      if (done && state.pos.at === id) {
        const next = nextLesson();
        closeSheet();
        if (next) setTimeout(() => walkTo(poiForLesson(next).id), 180);
        return;
      }
      if (state.pos.at === id) {
        openLessonModal(id);
        return;
      }
      walkTo(id);
    });

    $('#sheetSecondary').addEventListener('click', () => {
      const id = state.openSheet;
      if (!id) return;
      const target = targetById[id];
      if (!target) return;
      if (target.type === 'discovery') {
        if (state.pos.at === id) closeSheet();
        else walkTo(id);
        return;
      }
      if (isLive()) {
        const live = liveLesson(target.lesson);
        if (live && live.status !== 'locked') walkTo(id);
        else closeSheet();
        return;
      }
      const lesson = LESSONS[target.lesson];
      if (state.done[lesson.number]) openLessonModal(id);
      else markComplete(lesson.number);
    });

    $('#modalClose').addEventListener('click', closeLessonModal);
    $('#modal').addEventListener('click', (e) => { if (e.target === $('#modal')) closeLessonModal(); });
    $('#modalPlay').addEventListener('click', toggleAudio);
    $('#modalComplete').addEventListener('click', () => {
      if (!state.modalLesson) return;
      const lesson = LESSONS[poiById[state.modalLesson].lesson];
      markComplete(lesson.number);
    });

    $('#zoomIn').addEventListener('click', () => zoomAt(1.3));
    $('#zoomOut').addEventListener('click', () => zoomAt(1 / 1.3));
    $('#fitMap').addEventListener('click', () => fitInitial(true));
    $('#locate').addEventListener('click', () => {
      const a = avatarDisplay();
      flyTo(centerOn(a, Math.max(state.cam.s, 1.2)));
    });

    const pointers = new Map();
    let drag = null, pinch = null;
    const viewport = $('#viewport');

    viewport.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      if (e.target.closest('.poi, .sheet, .modal, .controls, .topbar, .dock, .attrib, .cartouche, button, a')) return;
      viewport.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        drag = { x: e.clientX, y: e.clientY, moved: 0 };
      } else if (pointers.size === 2) {
        drag = null;
        const [a, b] = [...pointers.values()];
        pinch = {
          d: Math.hypot(a.x - b.x, a.y - b.y),
          mx: (a.x + b.x) / 2,
          my: (a.y + b.y) / 2,
        };
      }
    });

    viewport.addEventListener('pointermove', (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2 && pinch) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        zoomAt(d / pinch.d, mx, my, false);
        state.cam.x += mx - pinch.mx;
        state.cam.y += my - pinch.my;
        clampCam();
        applyCam();
        pinch = { d, mx, my };
        state.userCam = true;
      } else if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        drag.moved += Math.abs(dx) + Math.abs(dy);
        state.cam.x += dx;
        state.cam.y += dy;
        drag.x = e.clientX;
        drag.y = e.clientY;
        clampCam();
        applyCam();
        state.userCam = true;
        viewport.classList.add('dragging');
      }
    });

    const endPointer = (e) => {
      const wasTap = drag && drag.moved < 6;
      pointers.delete(e.pointerId);
      if (pointers.size === 0) {
        viewport.classList.remove('dragging');
        if (wasTap && !e.target.closest('.poi')) {
          if (state.openSheet) closeSheet();
        }
        drag = null;
        pinch = null;
      } else if (pointers.size === 1) {
        const p = [...pointers.values()][0];
        drag = { x: p.x, y: p.y, moved: 99 };
        pinch = null;
      }
    };
    viewport.addEventListener('pointerup', endPointer);
    viewport.addEventListener('pointercancel', endPointer);
    viewport.addEventListener('pointerleave', (e) => {
      if (pointers.has(e.pointerId) && e.buttons === 0) endPointer(e);
    });

    viewport.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * 0.0014);
      zoomAt(factor, e.clientX, e.clientY);
    }, { passive: false });

    viewport.addEventListener('dblclick', (e) => {
      if (e.target.closest('.poi')) return;
      zoomAt(1.55, e.clientX, e.clientY);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if ($('#modal').classList.contains('open')) closeLessonModal();
        else if (state.openSheet) closeSheet();
      }
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if ((e.key === '+' || e.key === '=')) { e.preventDefault(); zoomAt(1.25); }
      if (e.key === '-') { e.preventDefault(); zoomAt(1 / 1.25); }
      if (e.key === '0') { e.preventDefault(); fitInitial(true); }
    });

    let resizeTimer;
    addEventListener('resize', () => {
      view.w = innerWidth;
      view.h = innerHeight;
      computeMinScale();
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!state.userCam) fitInitial(false);
        else { clampCam(); applyCam(); }
      }, 120);
    });
  }

  /* ----------------------------------------------------------------- init -- */
  function applyUrlState() {
    if (params.get('nofog') === '1' && fogEl) fogEl.style.display = 'none';
    if (!isLive() && params.get('done') === '1') {
      const p = poiForLesson(1);
      state.pos = { ...arrivalPoint(p), node: p.node, at: p.id };
    }
    if (!isLive() && params.get('done') === '2') {
      const p = poiForLesson(2);
      state.pos = { ...arrivalPoint(p), node: p.node, at: p.id };
    }
    if (!isLive() && (state.done[1] || state.done[2])) {
      const doneCount = (state.done[1] ? 1 : 0) + (state.done[2] ? 1 : 0);
      const visitedCount = Object.keys(state.visited).length;
      state.xp = Math.max(state.xp, 50 * doneCount + 10 * visitedCount);
    }
    const sheet = params.get('sheet');
    if (sheet === '1' || sheet === '2') {
      const poi = poiForLesson(Number(sheet));
      if (poi) setTimeout(() => openSheet(poi.id), 500);
    }
    const discovery = params.get('discovery');
    if (discovery && discoveryById[discovery]) {
      setTimeout(() => openSheet(discovery), 500);
    }
    if (params.get('walk') === '1') {
      setTimeout(() => walkTo('cafe'), 650);
    }
    if (params.get('done') === '2') updateFog(false);
    persist();
  }

  function init() {
    document.body.classList.toggle('embed', params.get('embed') === '1');
    $('#sheet').setAttribute('aria-hidden', 'true');
    $('#modal').setAttribute('aria-hidden', 'true');
    buildMap();
    buildMarkers();
    computeMinScale();
    fitInitial(false);
    applyLang();
    applyUrlState();
    refresh();
    bindEvents();
    requestAnimationFrame(() => {
      clampCam();
      applyCam();
    });
  }

  try {
    init();
  } catch (err) {
    console.error(err);
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:999;padding:12px 14px;border-radius:12px;background:#7f1d1d;color:#fff;font:13px/1.4 monospace;white-space:pre-wrap';
    box.textContent = `Map error: ${err && err.message ? err.message : err}`;
    document.body.appendChild(box);
  }
})();
