/* Painted unit maps: one illustrated map per city + level + unit, with that unit's six lessons as stops.
   The student home shows them for cities other than Madrid (Madrid keeps its own map in map/).

   How to add a map:
   1. Put the painted picture in map/units/ (1536 × 1152, no text on it), e.g. bilbao-a1-u2.webp.
   2. Add an entry below, keyed "City|Level|unit position" (the unit's position in the editor, so Unit 0 is 0).
   3. One stop per lesson, in lesson order (stop 1 = lesson 1). x/y are pixels on the picture.
      Optional: lx/ly move the name pill (relative to the stop), via = bend points on the route into this stop,
      ax/ay move the student's avatar when this is the next lesson, discovery = the 🎧 listening lesson. */
window.UNIT_MAPS = {
  'Bilbao|A1|0': {
    img: 'bilbao-a1-u0.webp',
    title: { en: 'Hola, Bilbao', ru: 'Hola, Bilbao' },
    alt: { en: 'Illustrated map of the Abando district of Bilbao, from the Guggenheim to Plaza Circular',
           ru: 'Иллюстрированная карта района Абандо в Бильбао, от Гуггенхайма до площади Сиркулар' },
    stops: [
      { name: 'Pastelería Arrese', mission: { en: 'Buy a bollo de mantequilla', ru: 'Купить bollo de mantequilla' }, x: 745, y: 668, lx: 40, ly: -20 },
      { name: 'ARVO Coffee', mission: { en: 'Order a coffee', ru: 'Заказать кофе' }, x: 470, y: 455, via: [[600, 560]] },
      { name: 'Metro Moyúa', mission: { en: 'Buy a Barik travel card', ru: 'Купить проездную карту Barik' }, x: 205, y: 722, via: [[380, 560]], ax: 70, ay: -62 },
      { name: 'Bilbao Turismo', mission: { en: 'Spell your name for a city card', ru: 'Продиктовать имя по буквам для городской карты' }, x: 1420, y: 640, via: [[420, 752], [1180, 752]] },
      { name: 'Café Iruña', mission: { en: 'Greet the waiter properly', ru: 'Правильно поздороваться с официантом' }, x: 1090, y: 418, via: [[1230, 540]] },
      { name: 'Guggenheim', mission: { en: 'Slow audio tour: Puppy and Maman', ru: 'Неспешная аудиоэкскурсия: Puppy и Maman' }, x: 300, y: 290, via: [[860, 340], [600, 300]], discovery: true }
    ]
  },
  'Bilbao|A1|1': {
    img: 'bilbao-a1-u1.webp',
    title: { en: '¿Quién eres?', ru: '¿Quién eres?' },
    alt: { en: 'Illustrated map of central Bilbao, from Doña Casilda park and Indautxu across the river to the old town',
           ru: 'Иллюстрированная карта центра Бильбао: от парка Доньи Касильды и Индаучу через реку к старому городу' },
    stops: [
      { name: 'Cokooncafé', mission: { en: 'Language exchange', ru: 'Языковой обмен' }, x: 505, y: 410 },
      { name: 'Nokora Coffee', mission: { en: 'Meet a new colleague', ru: 'Познакомиться с новым коллегой' }, x: 355, y: 650, via: [[430, 540]] },
      { name: 'Pintxo-pote, Indautxu', mission: { en: 'Introduce your friends', ru: 'Познакомить друзей' }, x: 225, y: 1045, via: [[300, 860]] },
      { name: 'Azkuna Zentroa', mission: { en: 'Sign up for the pool', ru: 'Записаться в бассейн' }, x: 740, y: 1015, via: [[480, 1080]] },
      { name: 'Biblioteca Bidebarrieta', mission: { en: 'Get a library card', ru: 'Получить читательский билет' }, x: 1370, y: 345, lx: -260, ly: -80, via: [[1000, 880], [1110, 612], [1230, 470]] },
      { name: 'Teatro Arriaga', mission: { en: 'The guide’s story of the riverfront', ru: 'Рассказ гида о набережной' }, x: 1290, y: 640, via: [[1470, 470], [1440, 640]], discovery: true }
    ]
  }
};

/* Draws a unit map's overlay as SVG (route, stops, names, avatar) on top of its picture.
   states: one per stop — 'done' | 'now' | 'open' | 'locked' | 'soon'. sel: the selected stop.
   k: how much to enlarge stops and names (1 on a wide screen, up to ~2.4 on a phone).
   phone: show names only for the next and the selected stop, so a small map isn't crowded. */
window.unitMapSvg = function (def, states, sel, k, phone) {
  var W = 1536, H = 1152;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var stops = def.stops, at = states.indexOf('now');
  /* smooth curve through points (Catmull-Rom → cubic Bézier) */
  var curve = function (pts) {
    if (pts.length < 2) return '';
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, t = 0.18;
      d += ' C' + (p1[0] + (p2[0] - p0[0]) * t) + ' ' + (p1[1] + (p2[1] - p0[1]) * t) + ', ' +
        (p2[0] - (p3[0] - p1[0]) * t) + ' ' + (p2[1] - (p3[1] - p1[1]) * t) + ', ' + p2[0] + ' ' + p2[1];
    }
    return d;
  };
  var path = function (a, b) {
    var pts = [];
    for (var i = a; i <= b; i++) { var s = stops[i]; if (i > a && s.via) s.via.forEach(function (v) { pts.push(v); }); pts.push([s.x, s.y]); }
    return curve(pts);
  };
  var lastDone = -1; states.forEach(function (s, i) { if (s === 'done') lastDone = i; });
  var reach = at > -1 ? at : lastDone; // the route is solid up to the student's position
  var doneD = reach > 0 ? path(0, reach) : '', todoD = path(Math.max(0, reach), stops.length - 1);
  var out = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">';
  if (todoD) out += '<path d="' + todoD + '" fill="none" stroke="#fff" stroke-width="' + 13 * k + '" stroke-linecap="round" opacity=".7"/>' +
    '<path class="um-todo" d="' + todoD + '" fill="none" stroke="#6E7280" stroke-width="' + 7 * k + '" stroke-linecap="round" stroke-dasharray="' + 2 * k + ' ' + 16 * k + '"/>';
  if (doneD) out += '<path d="' + doneD + '" fill="none" stroke="#fff" stroke-width="' + 15 * k + '" stroke-linecap="round" opacity=".8"/>' +
    '<path class="um-done" d="' + doneD + '" fill="none" stroke="#3B2BF5" stroke-width="' + 8 * k + '" stroke-linecap="round" stroke-dasharray="' + 4 * k + ' ' + 16 * k + '"/>';
  var hp = function (c) { return '<path d="M-11 4v-3a11 11 0 0 1 22 0v3" fill="none" stroke="' + c + '" stroke-width="3.6" stroke-linecap="round"/><rect x="-13" y="1" width="7" height="10" rx="3" fill="' + c + '"/><rect x="6" y="1" width="7" height="10" rx="3" fill="' + c + '"/>'; };
  var tick = '<path d="M-9 0l6 6 12-13" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>';
  stops.forEach(function (s, i) {
    var st = states[i], on = i === sel, n = i + 1, r = st === 'now' ? 34 : 28;
    var faded = st === 'locked' || st === 'soon';
    var fill = st === 'done' ? '#2FA36B' : st === 'now' ? '#FF4438' : st === 'open' ? '#3B2BF5' : '#fff';
    var ring = faded ? (s.discovery ? '#F2B705' : '#B9BCC4') : '#fff';
    var inner = st === 'done' ? tick : s.discovery ? hp(faded ? '#C99500' : '#fff')
      : '<text y="10" text-anchor="middle" font-family="Onest,Inter,sans-serif" font-weight="800" font-size="29" fill="' + (faded ? '#5C5E66' : '#fff') + '">' + n + '</text>';
    var lw = Math.max(150, s.name.length * 13.2 + 40), ly = s.ly != null ? s.ly : 40;
    var lx = Math.min((W - 10 - s.x) / k - lw, Math.max((10 - s.x) / k, s.lx != null ? s.lx : -lw / 2));
    var label = phone && !on && st !== 'now' ? '' :
      '<g transform="translate(' + lx + ' ' + ly + ')"><rect width="' + lw + '" height="40" rx="20" fill="#fff" stroke="' +
      (on ? '#3B2BF5' : st === 'now' ? '#FF4438' : 'rgba(14,14,18,.12)') + '" stroke-width="' + (on || st === 'now' ? 3.5 : 1.5) + '"/>' +
      '<text x="' + lw / 2 + '" y="26.5" text-anchor="middle" font-family="Onest,Inter,sans-serif" font-weight="700" font-size="19" fill="' + (faded ? '#4A4D55' : '#0E0E12') + '">' +
      (s.discovery ? '🎧 ' : '') + esc(s.name) + '</text></g>';
    out += '<g class="um-stop' + (on ? ' sel' : '') + '" data-stop="' + i + '" transform="translate(' + s.x + ' ' + s.y + ') scale(' + k + ')">' +
      (st === 'now' ? '<circle class="um-pulse" r="40" fill="none" stroke="#FF4438" stroke-width="6"/>' : '') +
      '<circle r="58" fill="transparent"/>' + // a bigger tap target
      '<ellipse cy="' + (r - 2) + '" rx="' + r * 0.8 + '" ry="7" fill="rgba(14,14,18,.18)"/>' +
      '<circle r="' + r + '" fill="' + fill + '" stroke="' + (on && faded ? '#3B2BF5' : ring) + '" stroke-width="' + (on ? 7 : 5) + '"/>' + inner + label + '</g>';
  });
  if (at > -1) {
    var me = stops[at], ax = me.ax != null ? me.ax : -62, ay = me.ay != null ? me.ay : -58;
    out += '<g transform="translate(' + (me.x + ax * k) + ' ' + (me.y + ay * k) + ') scale(' + k + ')"><g class="um-avatar">' +
      '<circle r="30" fill="#F3F4F6" stroke="#3B2BF5" stroke-width="6"/><circle cy="-9" r="10" fill="#0E0E12"/><path d="M-19 19a19 19 0 0 1 38 0z" fill="#0E0E12"/></g></g>';
  }
  return out + '</svg>';
};
