-- Bilbao · A1 · Unit 0 · Lesson 1 — Un bollo, por favor / A bun, please
-- Creates the Bilbao A1 Unit 0 ("Hola, Bilbao"), the lesson row (not published yet) and the 12 activities.
-- Run after 008_present_activity_types.sql, 010_speaking_practice.sql and 019_units_city.sql
-- (the city split: Bilbao units only show to students who picked Bilbao). Don't run it before 019.
-- Safe to run again: it updates this unit, lesson and activities to this version.
-- Pictures and audio live in media/lessons/bilbao-a1-u0-l1/.

-- ---------- Bilbao Unit 0 ----------
insert into public.units (id, level_id, position, title_en, title_ru, city) values
  ('00000000-0000-4000-8000-00000b000101', 1, 0, 'Hello, Bilbao', 'Привет, Бильбао', 'Bilbao')
on conflict (id) do update set
  city = excluded.city,
  level_id = excluded.level_id,
  position = excluded.position,
  title_en = excluded.title_en,
  title_ru = excluded.title_ru;

-- ---------- Lesson 1 ----------
insert into public.lessons (id, unit_id, position, title_en, title_ru, goal_en, goal_ru, published, is_free) values
  ('00000000-0000-4000-8000-00000b001011', '00000000-0000-4000-8000-00000b000101', 1,
   'A bun, please', 'Булочку, пожалуйста',
   'At Arrese on Gran Vía, greet the shop assistant, order a bollo de mantequilla and a carolina with un/una and por favor, then say thank you and goodbye.', 'В кондитерской Arrese на Гран-Виа поздороваться с продавцом, заказать bollo de mantequilla и каролину с un/una и por favor, поблагодарить и попрощаться.',
   false, true)
on conflict (id) do update set
  unit_id = excluded.unit_id,
  position = excluded.position,
  title_en = excluded.title_en,
  title_ru = excluded.title_ru,
  goal_en = excluded.goal_en,
  goal_ru = excluded.goal_ru,
  is_free = excluded.is_free,
  updated_at = now();

-- ---------- Removed activities ----------
-- (none)
-- ---------- Activities ----------
insert into public.activities (id, lesson_id, position, stage, type, title, minutes, content) values
('00000000-0000-4000-8000-0000b0010111', '00000000-0000-4000-8000-00000b001011', 1, 'present', 'pictures',
 'Los pasteles de Arrese', 3,
 $json${
  "instructions": {
    "en": "Elena is going to order breakfast at Arrese. First, learn the four pastries: tap each picture, listen to its name and repeat. Then check yourself: listen to the name and tap the pastry. After that, listen to her order.",
    "ru": "Елена собирается заказать завтрак в Arrese. Сначала выучи четыре вида выпечки: нажми на картинку, послушай название и повтори. Потом проверь себя: услышь название и нажми на выпечку. После этого послушай её заказ."
  },
  "cards": [
    {
      "es": "un bollo de mantequilla",
      "en": "a butter bun",
      "ru": "булочка с масляным кремом",
      "context_en": "A round butter bun, the Bilbao classic.",
      "context_ru": "Круглая булочка с масляным кремом — классика Бильбао.",
      "img": "/media/lessons/bilbao-a1-u0-l1/pic-1.webp",
      "audio": "/media/lessons/bilbao-a1-u0-l1/pic-1.mp3"
    },
    {
      "es": "una carolina",
      "en": "a carolina",
      "ru": "каролина",
      "context_en": "A small tart with a tall meringue top, half chocolate, half yolk.",
      "context_ru": "Маленькая корзиночка с высокой меренгой, наполовину шоколад, наполовину желток.",
      "img": "/media/lessons/bilbao-a1-u0-l1/pic-2.webp",
      "audio": "/media/lessons/bilbao-a1-u0-l1/pic-2.mp3"
    },
    {
      "es": "un pastel de arroz",
      "en": "a rice custard tart",
      "ru": "пирог с заварным кремом",
      "context_en": "A golden custard tart, a Bilbao favourite.",
      "context_ru": "Золотистый пирог с заварным кремом, любимец Бильбао.",
      "img": "/media/lessons/bilbao-a1-u0-l1/pic-3.webp",
      "audio": "/media/lessons/bilbao-a1-u0-l1/pic-3.mp3"
    },
    {
      "es": "una palmera",
      "en": "a palmier",
      "ru": "пальмера",
      "context_en": "A heart of crispy puff pastry.",
      "context_ru": "Сердечко из хрустящего слоёного теста.",
      "img": "/media/lessons/bilbao-a1-u0-l1/pic-4.webp",
      "audio": "/media/lessons/bilbao-a1-u0-l1/pic-4.mp3"
    }
  ],
  "notes": "Vocabulary prep before the dialogue. Use the four small noun cards: picture + name + audio. Students match the picture to the name, repeat, then go straight into the dialogue. Do not turn this into a story montage. Russian speakers: булочка is feminine in Russian, but bollo is masculine. Real Arrese products: bollo de mantequilla, carolina, pastel de arroz, palmera, trufas. No croissants.",
  "compact": true
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010112', '00000000-0000-4000-8000-00000b001011', 2, 'present', 'dialogue',
 'En el mostrador de Arrese', 6,
 $json${
  "instructions": {
    "en": "Now listen to Elena's order at Arrese. Iker is behind the counter. Listen once, answer the gist question, then read.",
    "ru": "Теперь послушай заказ Елены в Arrese. За прилавком — Икер. Сначала послушай, ответь на вопрос, потом прочитай."
  },
  "gist_q": {
    "en": "What does Elena buy?",
    "ru": "Что покупает Елена?"
  },
  "gist_opts": {
    "en": "A butter bun and a carolina | A pastel de arroz and a palmera | Two carolinas",
    "ru": "Булочку с кремом и каролину | Пастель де аррос и пальмеру | Две каролины"
  },
  "gist_answer": 0,
  "lines": [
    {
      "who": "Iker",
      "es": "¡[Hola], buenos días!",
      "en": "Hello, good morning!",
      "ru": "Здравствуйте, доброе утро!",
      "audio": "/media/lessons/bilbao-a1-u0-l1/dlg-1.mp3"
    },
    {
      "who": "Elena",
      "es": "[Hola]. [Un bollo de mantequilla], [por favor].",
      "en": "Hello. A butter bun, please.",
      "ru": "Здравствуйте. Булочку с масляным кремом, пожалуйста.",
      "audio": "/media/lessons/bilbao-a1-u0-l1/dlg-2.mp3"
    },
    {
      "who": "Iker",
      "es": "¿Normal o mini?",
      "en": "Regular or mini?",
      "ru": "Обычную или мини?",
      "audio": "/media/lessons/bilbao-a1-u0-l1/dlg-3.mp3"
    },
    {
      "who": "Elena",
      "es": "Normal. Y [una carolina], [por favor].",
      "en": "Regular. And a carolina, please.",
      "ru": "Обычную. И каролину, пожалуйста.",
      "audio": "/media/lessons/bilbao-a1-u0-l1/dlg-4.mp3"
    },
    {
      "who": "Iker",
      "es": "Muy bien. ¿Algo más?",
      "en": "Very good. Anything else?",
      "ru": "Отлично. Что-нибудь ещё?",
      "audio": "/media/lessons/bilbao-a1-u0-l1/dlg-5.mp3"
    },
    {
      "who": "Elena",
      "es": "No, nada más. [Gracias].",
      "en": "No, nothing else. Thank you.",
      "ru": "Нет, больше ничего. Спасибо.",
      "audio": "/media/lessons/bilbao-a1-u0-l1/dlg-6.mp3"
    },
    {
      "who": "Iker",
      "es": "De nada. ¡Agur!",
      "en": "You're welcome. Bye! (Basque)",
      "ru": "Не за что. Пока! (по-баскски)",
      "audio": "/media/lessons/bilbao-a1-u0-l1/dlg-7.mp3"
    },
    {
      "who": "Elena",
      "es": "¡Adiós, hasta luego!",
      "en": "Bye, see you later!",
      "ru": "До свидания, до скорого!",
      "audio": "/media/lessons/bilbao-a1-u0-l1/dlg-8.mp3"
    }
  ],
  "notes": "After the compact vocabulary prep. Live: play once, gist question only. Then read in roles (student = Elena, you = Iker), then swap. Point out ¿Normal o mini?: Arrese really makes the bun in two sizes. Agur is Basque for goodbye; locals mix it into Spanish all the time. Elena answers in Spanish, and that's fine.",
  "img": "/media/lessons/bilbao-a1-u0-l1/scene.webp"
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010121', '00000000-0000-4000-8000-00000b001011', 3, 'present', 'dialogue',
 'Las frases de Elena', 3,
 $json${
  "highlight": true,
  "instructions": {
    "en": "Here are three lines from the dialogue. Find the 6 key phrases: greeting, order, please and thank you. Tap them. The counter stays visible with the excerpts.",
    "ru": "Вот три реплики из диалога. Найди 6 ключевых фраз: приветствие, заказ, «пожалуйста» и «спасибо». Нажимай на них. Счётчик остаётся на виду рядом с репликами."
  },
  "lines": [
    {
      "who": "Iker",
      "es": "¡[Hola], buenos días!",
      "en": "Hello, good morning!",
      "ru": "Здравствуйте, доброе утро!"
    },
    {
      "who": "Elena",
      "es": "[Un bollo de mantequilla], [por favor]. Y [una carolina], [por favor].",
      "en": "A butter bun, please. And a carolina, please.",
      "ru": "Булочку с маслом, пожалуйста. И каролину, пожалуйста."
    },
    {
      "who": "Elena",
      "es": "No, nada más. [Gracias].",
      "en": "No, nothing else. Thank you.",
      "ru": "Нет, больше ничего. Спасибо."
    }
  ],
  "notice": {
    "en": "Find the 6 highlighted phrases.",
    "ru": "Найди 6 выделенных фраз."
  },
  "notes": "Separate noticing exercise: only 3 excerpts, so the counter is visible without scrolling. Do not put this highlight task back into the full dialogue. Ask students to say what each phrase does (greet, order, be polite, thank)."
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010113', '00000000-0000-4000-8000-00000b001011', 4, 'present', 'explain',
 'La regla: un / una', 4,
 $json${
  "body": {
    "en": "Every Spanish noun is masculine or feminine, and the word for 'a' changes with it: un for masculine, una for feminine. Most nouns in -o are masculine (un bollo); most in -a are feminine (una carolina, una palmera). For other endings, learn the word together with un or una: un pastel, un café.\n\nTo ask for something in a shop, say the thing + por favor: Un bollo, por favor. When you get it, say gracias. Hola works at any time of day; Spanish shops often say Hola, buenos días together.",
    "ru": "Каждое испанское существительное — мужского или женского рода, и слово «один / какой-то» меняется вместе с ним: un — мужской род, una — женский. Слова на -o обычно мужского рода (un bollo), на -a — женского (una carolina, una palmera). Другие окончания запоминай сразу с un или una: un pastel, un café.\n\nКак в русском, род есть всегда, но он не всегда совпадает: булочка — женского рода, а bollo — мужского.\n\nЧтобы попросить что-то в магазине, скажи название + por favor: Un bollo, por favor. Когда получаешь — gracias. Hola подходит в любое время дня; в испанских магазинах часто говорят Hola, buenos días вместе."
  },
  "examples": [
    "[Un bollo de mantequilla], [por favor].",
    "[Una carolina], [por favor].",
    "No, nada más. [Gracias]."
  ],
  "table": [
    " | Masculino | Femenino",
    "un / una | un bollo | una carolina",
    "En Arrese | un pastel de arroz | una palmera",
    "-o / -a | bollo → un | palmera → una"
  ],
  "table_note": {
    "en": "Bilbao touch: you'll hear Basque mixed into Spanish. Kaixo = hello, agur = goodbye, eskerrik asko = thank you. When Iker says ¡Agur!, you can answer ¡Agur! or ¡Adiós!",
    "ru": "Бильбао: здесь в испанскую речь часто вплетают баскский. Kaixo — привет, agur — пока, eskerrik asko — спасибо. Если Икер говорит ¡Agur!, можно ответить ¡Agur! или ¡Adiós!"
  },
  "notes": "Show the table; two quick oral checks (¿un o una palmera? ¿un o una pastel?). No quiz here: the exercises come next. Russian speakers: watch for gender carried over from Russian (una bollo because булочка is feminine)."
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010114', '00000000-0000-4000-8000-00000b001011', 5, 'present', 'explain',
 'Sound check: h, ll, ñ y r', 3,
 $json${
  "body": {
    "en": "Tap each word and listen. Each pair differs by one sound. The h is silent: hola sounds like ola. In Spain ll sounds like the y in yes, so bollo is not bolo. ñ is like the ny in canyon: una is not uña. One r between vowels is a quick tap (pero, carolina, por favor); rr is a roll (perro).\n\nRussian speakers: keep the unstressed o round, BO-llo, not «бала». English speakers: the h is silent, and tap the r like the tt in American 'butter'.",
    "ru": "Нажми на каждое слово и послушай. В каждой паре различается один звук. h не читается: hola звучит как ola. ll в Испании звучит почти как «й»: bollo ≈ «бойо», а не bolo. ñ — как «нь»: una — не uña. Одна r между гласными — короткий удар (pero, carolina, por favor), rr — раскатистая (perro).\n\nРусскоговорящим: не редуцируй безударную o — BO-llo, а не «бала». Англоговорящим: h не произносится, а r — как tt в американском «butter»."
  },
  "examples": [
    {
      "es": "hola",
      "en": "hello",
      "ru": "привет",
      "note": "h is silent",
      "audio": "/media/lessons/bilbao-a1-u0-l1/sound-hola.mp3"
    },
    {
      "es": "ola",
      "en": "wave",
      "ru": "волна",
      "note": "same sound, different word",
      "audio": "/media/lessons/bilbao-a1-u0-l1/sound-ola.mp3"
    },
    {
      "es": "bollo",
      "en": "bun",
      "ru": "булочка",
      "note": "ll ≈ y: BO-yo",
      "audio": "/media/lessons/bilbao-a1-u0-l1/sound-bollo.mp3"
    },
    {
      "es": "bolo",
      "en": "skittle",
      "ru": "кегля",
      "note": "a plain l",
      "audio": "/media/lessons/bilbao-a1-u0-l1/sound-bolo.mp3"
    },
    {
      "es": "una",
      "en": "a (fem.)",
      "ru": "одна",
      "note": "n",
      "audio": "/media/lessons/bilbao-a1-u0-l1/sound-una.mp3"
    },
    {
      "es": "uña",
      "en": "fingernail",
      "ru": "ноготь",
      "note": "ñ ≈ ny: U-nya",
      "audio": "/media/lessons/bilbao-a1-u0-l1/sound-una-tilde.mp3"
    },
    {
      "es": "pero",
      "en": "but",
      "ru": "но",
      "note": "one quick tap",
      "audio": "/media/lessons/bilbao-a1-u0-l1/sound-pero.mp3"
    },
    {
      "es": "perro",
      "en": "dog",
      "ru": "собака",
      "note": "rr: a roll",
      "audio": "/media/lessons/bilbao-a1-u0-l1/sound-perro.mp3"
    }
  ],
  "notes": "Play each pair; ask which word they heard. Drill bollo de mantequilla slowly (BO-yo de man-te-KI-ya). Then carolina and por favor with a tapped r. Move straight into practice.",
  "pairs": true
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010115', '00000000-0000-4000-8000-00000b001011', 6, 'practice', 'choice',
 '¿Qué dices?', 3,
 $json${
  "instructions": {
    "en": "Choose the best option for each situation.",
    "ru": "Выбери лучший вариант для каждой ситуации."
  },
  "questions": [
    {
      "q": "You want the round butter bun. You say:",
      "q_ru": "Ты хочешь круглую булочку с кремом. Ты говоришь:",
      "options": [
        "Un bollo de mantequilla, por favor.",
        "Una bollo de mantequilla, por favor.",
        "Bollo, adiós."
      ],
      "answer": 0
    },
    {
      "q": "You want the tart with the tall meringue top. You say:",
      "q_ru": "Ты хочешь корзиночку с высокой меренгой. Ты говоришь:",
      "options": [
        "Un carolina, por favor.",
        "Una carolina, por favor.",
        "Carolina, hola."
      ],
      "answer": 1
    },
    {
      "q": "Iker says «¡Hola, buenos días!». You answer:",
      "q_ru": "Икер говорит «¡Hola, buenos días!». Ты отвечаешь:",
      "options": [
        "¡Hola, buenos días!",
        "¡Agur!",
        "Nada más."
      ],
      "answer": 0
    },
    {
      "q": "Iker asks «¿Algo más?». You don't want anything else. You say:",
      "q_ru": "Икер спрашивает «¿Algo más?». Тебе больше ничего не нужно. Ты говоришь:",
      "options": [
        "Sí, una palmera.",
        "No, nada más. Gracias.",
        "Por favor."
      ],
      "answer": 1
    },
    {
      "q": "Which one is correct?",
      "q_ru": "Какой вариант правильный?",
      "options": [
        "una pastel de arroz",
        "un palmera",
        "un pastel de arroz"
      ],
      "answer": 2
    }
  ],
  "notes": "If they miss 1, 2 or 5, go back to the UN | UNA columns. Question 4 recycles ¿Algo más? from the dialogue."
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010116', '00000000-0000-4000-8000-00000b001011', 7, 'practice', 'gap',
 'Completa el pedido', 3,
 $json${
  "instructions": {
    "en": "Write the missing word to complete Elena's order.",
    "ru": "Впиши пропущенное слово в заказ Елены."
  },
  "items": [
    {
      "text": "— [Hola], buenos días.",
      "hint": "hello · привет"
    },
    {
      "text": "— [Un] bollo de mantequilla, por favor.",
      "hint": "un / una?"
    },
    {
      "text": "— Y [una] palmera, por favor.",
      "hint": "un / una?"
    },
    {
      "text": "— Una carolina, por [favor].",
      "hint": "please · пожалуйста"
    },
    {
      "text": "— No, nada más. [Gracias].",
      "hint": "thank you · спасибо"
    }
  ],
  "notes": "Do the first one together. If they write una bollo, ask: what's the last letter of bollo?"
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010117', '00000000-0000-4000-8000-00000b001011', 8, 'practice', 'match',
 '¿Qué significa? (1)', 3,
 $json${
  "instructions": {
    "en": "Match the first three phrases with their meaning.",
    "ru": "Соедини первые три фразы с их значением."
  },
  "pairs": [
    {
      "left": "Hola",
      "right": "hello · привет"
    },
    {
      "left": "Por favor",
      "right": "please · пожалуйста"
    },
    {
      "left": "Gracias",
      "right": "thank you · спасибо"
    }
  ],
  "notes": "Fast round. Then cover the right column and ask for each phrase from memory."
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010122', '00000000-0000-4000-8000-00000b001011', 9, 'practice', 'match',
 '¿Qué significa? (2)', 3,
 $json${
  "instructions": {
    "en": "Match the next three phrases with their meaning.",
    "ru": "Соедини следующие три фразы с их значением."
  },
  "pairs": [
    {
      "left": "¿Algo más?",
      "right": "anything else? · что-нибудь ещё?"
    },
    {
      "left": "Nada más",
      "right": "nothing else · больше ничего"
    },
    {
      "left": "¡Agur!",
      "right": "bye (Basque) · пока (по-баскски)"
    }
  ],
  "notes": "Second 3-pair set. Keep it short; mobile users should not have to scan six pairs."
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010118', '00000000-0000-4000-8000-00000b001011', 10, 'rehearse', 'say',
 'Say it: en Arrese', 7,
 $json${
  "instructions": {
    "en": "You are Elena at Arrese. Listen to Iker, then tap the microphone and say your lines out loud. Keep the h silent and say bollo like BO-yo.",
    "ru": "Ты Елена в Arrese. Послушай Икера, затем нажми на микрофон и скажи свои реплики вслух. h не произноси, а bollo говори как «БО-йо»."
  },
  "student": "Elena",
  "lines": [
    {
      "who": "Iker",
      "es": "¡[Hola], buenos días!",
      "en": "Hello, good morning!",
      "ru": "Здравствуйте, доброе утро!",
      "audio": "/media/lessons/bilbao-a1-u0-l1/say-1.mp3"
    },
    {
      "who": "Elena",
      "es": "[Hola]. [Un bollo de mantequilla], [por favor].",
      "en": "Hello. A butter bun, please.",
      "ru": "Здравствуйте. Булочку с масляным кремом, пожалуйста.",
      "audio": "/media/lessons/bilbao-a1-u0-l1/say-2.mp3"
    },
    {
      "who": "Iker",
      "es": "¿Normal o mini?",
      "en": "Regular or mini?",
      "ru": "Обычную или мини?",
      "audio": "/media/lessons/bilbao-a1-u0-l1/say-3.mp3"
    },
    {
      "who": "Elena",
      "es": "Normal. Y [una carolina], [por favor].",
      "en": "Regular. And a carolina, please.",
      "ru": "Обычную. И каролину, пожалуйста.",
      "audio": "/media/lessons/bilbao-a1-u0-l1/say-4.mp3"
    },
    {
      "who": "Iker",
      "es": "Muy bien. ¿Algo más?",
      "en": "Very good. Anything else?",
      "ru": "Отлично. Что-нибудь ещё?",
      "audio": "/media/lessons/bilbao-a1-u0-l1/say-5.mp3"
    },
    {
      "who": "Elena",
      "es": "No, nada más. [Gracias].",
      "en": "No, nothing else. Thank you.",
      "ru": "Нет, больше ничего. Спасибо.",
      "audio": "/media/lessons/bilbao-a1-u0-l1/say-6.mp3"
    },
    {
      "who": "Iker",
      "es": "De nada. ¡Agur!",
      "en": "You're welcome. Bye! (Basque)",
      "ru": "Не за что. Пока! (по-баскски)",
      "audio": "/media/lessons/bilbao-a1-u0-l1/say-7.mp3"
    },
    {
      "who": "Elena",
      "es": "¡Adiós, hasta luego!",
      "en": "Bye, see you later!",
      "ru": "До свидания, до скорого!",
      "audio": "/media/lessons/bilbao-a1-u0-l1/say-8.mp3"
    }
  ],
  "notes": "Teacher-led: the student's four lines are the drill. Listen and repeat, then cover and say from memory. Watch un/una: un bollo, una carolina. Tapped r in carolina and por favor."
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010119', '00000000-0000-4000-8000-00000b001011', 11, 'produce', 'speak',
 'Your turn: en Arrese', 5,
 $json${
  "prompt": "Estás en Arrese, en la Gran Vía de Bilbao. Saluda, pide un bollo de mantequilla y una cosa más (una carolina, una palmera o un pastel de arroz), di gracias y despídete.",
  "tips": {
    "en": "Greet, order two things with un or una and por favor, answer ¿Algo más?, then say thank you and goodbye. Aim for 4–5 sentences.",
    "ru": "Поздоровайся, закажи две вещи с un или una и por favor, ответь на ¿Algo más?, поблагодари и попрощайся. Скажи 4–5 предложений."
  },
  "useful": [
    "Hola, buenos días",
    "Un bollo de mantequilla, por favor",
    "Una carolina, por favor",
    "No, nada más. Gracias",
    "¡Adiós! / ¡Agur!"
  ],
  "notes": "Live: play Iker. Add one follow-up the student has already heard: ¿Normal o mini? Keep it warm, not an exam."
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010120', '00000000-0000-4000-8000-00000b001011', 12, 'produce', 'roleplay',
 'En Arrese', 7,
 $json${
  "situation": {
    "en": "It's 9:00 at Arrese, the old pastry shop on Gran Vía in Bilbao. You want breakfast for yourself and something sweet for a friend.",
    "ru": "9:00 утра, Arrese — старая кондитерская на Гран-Виа в Бильбао. Ты хочешь завтрак себе и что-нибудь сладкое для друга."
  },
  "student_role": {
    "en": "Greet Iker, order two pastries with un or una and por favor, answer his questions, then say thank you and goodbye.",
    "ru": "Поздоровайся с Икером, закажи две выпечки с un или una и por favor, ответь на его вопросы, поблагодари и попрощайся."
  },
  "teacher_role": {
    "en": "Play Iker, the shop assistant. Greet the customer, ask ¿Normal o mini? and ¿Algo más?, then say goodbye with ¡Agur!",
    "ru": "Сыграй Икера, продавца. Поздоровайся, спроси «¿Normal o mini?» и «¿Algo más?», потом попрощайся: ¡Agur!"
  },
  "useful": [
    "Hola, buenos días",
    "Un bollo de mantequilla, por favor",
    "Una palmera, por favor",
    "Normal / Mini",
    "No, nada más. Gracias",
    "¡Agur!"
  ],
  "notes": "One place, one mission. If the student says una bollo, repeat it back correctly (¿Un bollo? ¡Claro!) and carry on. Run it twice: the second time, the student chooses two different pastries."
}$json$::jsonb)
on conflict (id) do update set
  position = excluded.position,
  stage = excluded.stage,
  type = excluded.type,
  title = excluded.title,
  minutes = excluded.minutes,
  content = excluded.content,
  updated_at = now();
