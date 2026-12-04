-- A1 · Unit 0 · Lesson 1 — Hola, buenos días / Hello, good morning
-- Creates the first A1 unit, the lesson row and the ten activities.
-- Run after 008_present_activity_types.sql and 010_speaking_practice.sql.
-- Safe to run again: it updates this unit, lesson and activities to this version.
-- Pictures and audio live in media/lessons/a1-u0-l1/.

-- ---------- Unit 0 ----------
insert into public.units (id, level_id, position, title_en, title_ru) values
  ('00000000-0000-4000-8000-000000000101', 1, 0, 'First steps', 'Первые шаги')
on conflict (id) do update set
  level_id = excluded.level_id,
  position = excluded.position,
  title_en = excluded.title_en,
  title_ru = excluded.title_ru;

-- ---------- Lesson 1 ----------
insert into public.lessons (id, unit_id, position, title_en, title_ru, goal_en, goal_ru, published, is_free) values
  ('00000000-0000-4000-8000-000000001011', '00000000-0000-4000-8000-000000000101', 1,
   'Hello, good morning', 'Привет, доброе утро',
   'Greet the baker at Tiketiko, order a shiopan and a coffee, and say goodbye — choosing tú or usted.', 'Поздороваться с пекарем в Tiketiko, заказать шёпан и кофе и попрощаться — выбирая tú или usted.',
   true, true)
on conflict (id) do update set
  unit_id = excluded.unit_id,
  position = excluded.position,
  title_en = excluded.title_en,
  title_ru = excluded.title_ru,
  goal_en = excluded.goal_en,
  goal_ru = excluded.goal_ru,
  published = excluded.published,
  is_free = excluded.is_free,
  updated_at = now();

-- ---------- Activities ----------
insert into public.activities (id, lesson_id, position, stage, type, title, minutes, content) values
('00000000-0000-4000-8000-000000010111', '00000000-0000-4000-8000-000000001011', 1, 'present', 'pictures',
 'Tiketiko, calle Segovia', 6,
 $json${
  "instructions": {
    "en": "Elena is going to Tiketiko, the Asian bake shop on Calle Segovia, to buy a shiopan and a coffee. Follow her from the door to the counter. At each moment, choose how to greet or what to say.",
    "ru": "Елена идёт в Tiketiko — азиатскую пекарню на улице Сеговия — за шёпаном и кофе. Проследи её путь от двери до прилавка. В каждый момент выбирай, как поздороваться или что сказать."
  },
  "cards": [
    {
      "es": "[Buenos días].",
      "en": "Good morning.",
      "ru": "Доброе утро.",
      "img": "/media/lessons/a1-u0-l1/tike-1.webp",
      "audio": "/media/lessons/a1-u0-l1/tike-1.mp3",
      "context_en": "Elena arrives at Tiketiko at 9:00. The door is open. What does she say as she goes in?",
      "context_ru": "Елена приходит в Tiketiko в 9:00. Дверь открыта. Что она говорит, входя?"
    },
    {
      "es": "Buenos días. [¿Cómo está usted?]",
      "en": "Good morning. How are you? (formal)",
      "ru": "Доброе утро. Как вы поживаете?",
      "img": "/media/lessons/a1-u0-l1/tike-2.webp",
      "audio": "/media/lessons/a1-u0-l1/tike-2.mp3",
      "context_en": "Javier is behind the counter with the shiopan. Elena does not know him. How does she greet him?",
      "context_ru": "Хавьер за прилавком, рядом шёпаны. Елена его не знает. Как она с ним здоровается?"
    },
    {
      "es": "[Un shiopan de matcha y pistacho y un café con crema de sal], por favor.",
      "en": "A matcha-pistachio shiopan and a coffee with salt cream, please.",
      "ru": "Шёпан с матчей и фисташкой и кофе со сливочной солью, пожалуйста.",
      "img": "/media/lessons/a1-u0-l1/tike-3.webp",
      "audio": "/media/lessons/a1-u0-l1/tike-3.mp3",
      "context_en": "Elena sees the shiopan and the coffee. What does she order?",
      "context_ru": "Елена видит шёпаны и кофе. Что она заказывает?"
    },
    {
      "es": "Gracias. [¡Hasta luego!]",
      "en": "Thank you. See you later!",
      "ru": "Спасибо. До скорого!",
      "img": "/media/lessons/a1-u0-l1/tike-4.webp",
      "audio": "/media/lessons/a1-u0-l1/tike-4.mp3",
      "context_en": "Javier gives Elena her order. She says goodbye. What does she say?",
      "context_ru": "Хавьер отдаёт Елене заказ. Она прощается. Что она говорит?"
    }
  ],
  "notes": "Live: one mission, one real place — Tiketiko, Calle Segovia 1. Cover the captions. At the door ask ¿Dónde está Elena? ¿Es por la mañana? At the counter ask ¿Javier es un amigo o un desconocido? (Desconocido → usted.) Point at the display: these are shiopanes, round filled Asian buns — not croissants. At the order, mime the shiopan and the coffee with salt cream. At the goodbye, contrast hasta luego and adiós. Drill the silent h and the clean vowels. Russian speakers: keep buenos = BUE-nos, not «бьенос». English speakers: no aspiration on the t in hasta."
}$json$::jsonb),('00000000-0000-4000-8000-000000010112', '00000000-0000-4000-8000-000000001011', 2, 'present', 'dialogue',
 'En el mostrador de Tiketiko', 5,
 $json${
  "instructions": {
    "en": "Inside Tiketiko, Elena greets Javier and orders a shiopan and a coffee. Listen once, then read.",
    "ru": "В Tiketiko Елена здоровается с Хавьером и заказывает шёпан и кофе. Сначала послушай, потом прочитай."
  },
  "img": "/media/lessons/a1-u0-l1/scene.webp",
  "gist_q": {
    "en": "What does Elena order?",
    "ru": "Что заказывает Елена?"
  },
  "gist_opts": {
    "en": "A shiopan and a coffee | A cake and a tea | Only a coffee",
    "ru": "Шёпан и кофе | Пирожное и чай | Только кофе"
  },
  "gist_answer": 0,
  "lines": [
    {
      "who": "Javier",
      "es": "¡[Buenos días]! [¿Qué tal?]",
      "en": "Good morning! How are you?",
      "ru": "Доброе утро! Как дела?",
      "audio": "/media/lessons/a1-u0-l1/dlg-1.mp3"
    },
    {
      "who": "Elena",
      "es": "[Buenos días]. [Muy bien], gracias. [¿Y usted?]",
      "en": "Good morning. Very well, thanks. And you? (formal)",
      "ru": "Доброе утро. Очень хорошо, спасибо. А вы?",
      "audio": "/media/lessons/a1-u0-l1/dlg-2.mp3"
    },
    {
      "who": "Javier",
      "es": "Bien, gracias. ¿Un shiopan?",
      "en": "Fine, thanks. A shiopan?",
      "ru": "Хорошо, спасибо. Шёпан?",
      "audio": "/media/lessons/a1-u0-l1/dlg-3.mp3"
    },
    {
      "who": "Elena",
      "es": "Sí, uno de matcha y pistacho. Y un café con crema de sal.",
      "en": "Yes, a matcha-pistachio one. And a coffee with salt cream.",
      "ru": "Да, с матчей и фисташкой. И кофе со сливочной солью.",
      "audio": "/media/lessons/a1-u0-l1/dlg-4.mp3"
    },
    {
      "who": "Javier",
      "es": "Marchando.",
      "en": "Coming right up.",
      "ru": "Сейчас будет.",
      "audio": "/media/lessons/a1-u0-l1/dlg-5.mp3"
    },
    {
      "who": "Elena",
      "es": "Gracias. ¡[Hasta luego]!",
      "en": "Thanks. See you later!",
      "ru": "Спасибо. До скорого!",
      "audio": "/media/lessons/a1-u0-l1/dlg-6.mp3"
    },
    {
      "who": "Javier",
      "es": "¡[Adiós]! Buen día.",
      "en": "Bye! Have a good day.",
      "ru": "Пока! Хорошего дня.",
      "audio": "/media/lessons/a1-u0-l1/dlg-7.mp3"
    }
  ],
  "notice": {
    "en": "Find the 7 greetings and polite chunks. Tap them.",
    "ru": "Найди 7 слов и фраз, которыми мы здороваемся, спрашиваем о делах и прощаемся. Нажимай на них."
  },
  "notes": "Live: books closed first. Play once, ask only the gist question. Then read in roles (student = Elena, you = Javier), then swap. Noticing: 7 chunks. Board two columns: SALUDAR / DESPEDIRSE. Point out the real menu items: shiopan (round filled bun), café con crema de sal. Do not say croissant. The rule card that follows explains tú/usted."
}$json$::jsonb),('00000000-0000-4000-8000-000000010113', '00000000-0000-4000-8000-000000001011', 3, 'present', 'explain',
 'La regla: la hora y el registro', 4,
 $json${
  "body": {
    "en": "Greetings follow the clock: Buenos días (morning), Buenas tardes (afternoon/early evening), Buenas noches (night).\n\nChoose the right ‘you’: tú for friends, colleagues and people your age; usted for strangers, older people and formal situations.\n\nSay goodbye with Hasta luego, Hasta mañana or Adiós. At night, Buenas noches can be both hello and goodbye.",
    "ru": "Приветствия зависят от времени: Buenos días (утро), Buenas tardes (день/ранний вечер), Buenas noches (вечер/ночь).\n\nВыбирай «ты»: tú — для друзей, коллег и ровесников; usted — для незнакомых, старших и формальных ситуаций.\n\nПрощайся: Hasta luego, Hasta mañana или Adiós. Вечером Buenas noches может быть и приветствием, и прощанием."
  },
  "examples": [
    "¡[Buenos días]! [¿Qué tal?]",
    "[Buenos días]. [¿Cómo está usted?]",
    "Gracias. [Hasta luego]."
  ],
  "table": [
    " | Mañana | Tarde | Noche",
    "Saludar | Buenos días | Buenas tardes | Buenas noches",
    "Despedirse | Hasta luego | Hasta mañana | Adiós / Buenas noches"
  ],
  "table_note": {
    "en": "In Spain, «buenas» on its own is very common at any time. In Latin America, «buenas» is also common; usted is used more widely in some countries.",
    "ru": "В Испании очень часто говорят просто «buenas» в любое время. В Латинской Америке «buenas» тоже распространено, а usted в некоторых странах используют шире."
  },
  "notes": "Present the table, then ask two or three oral concept-check questions; do not quiz here. The exercises come next. Point out that buenos días is masculine plural, buenas tardes/noches feminine plural, and that the tú/usted choice depends on the person, not the time of day."
}$json$::jsonb),('00000000-0000-4000-8000-000000010114', '00000000-0000-4000-8000-000000001011', 4, 'present', 'explain',
 'Sound check: la h, las vocales y los pares', 4,
 $json${
  "body": {
    "en": "Tap each word and listen. Spanish h is silent: hola sounds like ola. Keep the five vowels short and pure, and make the stressed syllable clear: DÍ-a, DÍ-as.\n\nRussian speakers: don't reduce the unstressed o/e. English speakers: don't aspirate p/t/k and don't turn DÍ-as into “dyas”. The pairs below differ by one sound — listen for it.",
    "ru": "Нажми на каждое слово и послушай. Испанская h немая: hola звучит как ola. Гласные a e i o u — короткие и чистые, ударный слог — ясный: DÍ-a, DÍ-as.\n\nРусскоговорящим: не редуцируй безударные o/e. Англоговорящим: не придыхай p/t/k и не превращай DÍ-as в «дьяс». В парах ниже разница — в одном звуке; услышь её."
  },
  "examples": [
    {
      "es": "hola",
      "en": "hello",
      "ru": "привет",
      "audio": "/media/lessons/a1-u0-l1/sound-hola.mp3",
      "note": "h is silent"
    },
    {
      "es": "ola",
      "en": "wave",
      "ru": "волна",
      "audio": "/media/lessons/a1-u0-l1/sound-ola.mp3",
      "note": "no h: a different word"
    },
    {
      "es": "hasta",
      "en": "until",
      "ru": "до",
      "audio": "/media/lessons/a1-u0-l1/sound-hasta.mp3",
      "note": "h is silent"
    },
    {
      "es": "asta",
      "en": "horn / flagpole",
      "ru": "рог / древко",
      "audio": "/media/lessons/a1-u0-l1/sound-asta.mp3",
      "note": "no h: a different word"
    },
    {
      "es": "buenos",
      "en": "good (masc. pl.)",
      "ru": "хорошие (м. р.)",
      "audio": "/media/lessons/a1-u0-l1/sound-buenos.mp3",
      "note": "BUE-nos; masculine"
    },
    {
      "es": "buenas",
      "en": "good (fem. pl.)",
      "ru": "хорошие (ж. р.)",
      "audio": "/media/lessons/a1-u0-l1/sound-buenas.mp3",
      "note": "BUE-nas; feminine"
    },
    {
      "es": "día",
      "en": "day",
      "ru": "день",
      "audio": "/media/lessons/a1-u0-l1/sound-dia.mp3",
      "note": "DÍ-a, one clear stress"
    },
    {
      "es": "días",
      "en": "days",
      "ru": "дни",
      "audio": "/media/lessons/a1-u0-l1/sound-dias.mp3",
      "note": "DÍ-as, two clear syllables"
    }
  ],
  "notes": "Live: play hola/ola and hasta/asta; ask which word has the h. Clap BUE-nos DÍ-as. English speakers: paper test for p/t/k. Russian speakers: keep the o round in hola. Then move straight into the practice exercises."
}$json$::jsonb),('00000000-0000-4000-8000-000000010115', '00000000-0000-4000-8000-000000001011', 5, 'practice', 'choice',
 'Choose the right greeting', 3,
 $json${
  "instructions": {
    "en": "Choose the best option for each situation.",
    "ru": "Выбери лучший вариант для каждой ситуации."
  },
  "questions": [
    {
      "q": "Son las 9:00. Entras en Tiketiko. Dices:",
      "options": [
        "Buenos días",
        "Buenas noches",
        "Hasta luego"
      ],
      "answer": 0
    },
    {
      "q": "Son las 20:00. Vuelves a casa. Dices:",
      "options": [
        "Buenos días",
        "Buenas tardes",
        "Buenas noches"
      ],
      "answer": 2
    },
    {
      "q": "Hablas con Javier por primera vez. Dices:",
      "options": [
        "¿Qué tal?",
        "¿Cómo está usted?",
        "¿Y tú?"
      ],
      "answer": 1
    },
    {
      "q": "La h de «hola» es…",
      "options": [
        "como la h inglesa",
        "muda",
        "como la j española"
      ],
      "answer": 1
    },
    {
      "q": "«Buenos días» es…",
      "options": [
        "masculino plural",
        "femenino plural",
        "singular"
      ],
      "answer": 0
    }
  ],
  "notes": "If they miss 4 or 5, go back to the gender pair; if they miss 3, drill tú/usted with two people from the class. English speakers often pick the English h; make them say hola without it."
}$json$::jsonb),('00000000-0000-4000-8000-000000010116', '00000000-0000-4000-8000-000000001011', 6, 'practice', 'gap',
 'Complete the greetings', 4,
 $json${
  "instructions": {
    "en": "Write the missing word. Use the context to choose the time of day and the register.",
    "ru": "Впиши пропущенное слово. По контексту выбери время дня и регистр."
  },
  "items": [
    {
      "text": "— [Buenos] días, Javier. ¿Cómo está?",
      "hint": "saludo de la mañana"
    },
    {
      "text": "— Muy bien, [gracias]. ¿Y usted?",
      "hint": "dar las gracias"
    },
    {
      "text": "— [Buenas] tardes, señora García. ¿Qué tal?",
      "hint": "saludo de la tarde"
    },
    {
      "text": "— [Hasta] luego, Javier.",
      "hint": "despedida"
    },
    {
      "text": "— [Adiós], hasta mañana.",
      "hint": "despedida formal"
    }
  ],
  "notes": "Do the first one together. Point out that señora García triggers usted in the next line. If they write «buenas días», mark it and ask which word is masculine."
}$json$::jsonb),('00000000-0000-4000-8000-000000010117', '00000000-0000-4000-8000-000000001011', 7, 'practice', 'match',
 'When do you say it?', 3,
 $json${
  "instructions": {
    "en": "Match each phrase with its time or situation.",
    "ru": "Соедини фразу со временем или ситуацией."
  },
  "pairs": [
    {
      "left": "Buenos días",
      "right": "9:00 · morning"
    },
    {
      "left": "Buenas tardes",
      "right": "17:00 · afternoon"
    },
    {
      "left": "Buenas noches",
      "right": "22:00 · night"
    },
    {
      "left": "¿Qué tal?",
      "right": "informal"
    },
    {
      "left": "¿Cómo está usted?",
      "right": "formal"
    },
    {
      "left": "Hasta luego",
      "right": "goodbye"
    }
  ],
  "notes": "Fast round; then ask them to produce one phrase for each column without looking. English speakers: don't translate ‘how are you?’ literally; both chunks are fixed."
}$json$::jsonb),('00000000-0000-4000-8000-000000010118', '00000000-0000-4000-8000-000000001011', 8, 'rehearse', 'say',
 'Say it: en Tiketiko', 8,
 $json${
  "instructions": {
    "en": "You are Elena at Tiketiko. Listen to Javier, then tap the microphone and say your lines out loud. Keep the h silent and the vowels clean.",
    "ru": "Ты Елена в Tiketiko. Послушай Хавьера, затем нажми на микрофон и скажи свои реплики вслух. h не произноси, гласные — чисто."
  },
  "student": "Elena",
  "lines": [
    {
      "who": "Javier",
      "es": "¡Buenos días! ¿Qué tal?",
      "en": "Good morning! How are you?",
      "ru": "Доброе утро! Как дела?",
      "audio": "/media/lessons/a1-u0-l1/say-1.mp3"
    },
    {
      "who": "Elena",
      "es": "[Buenos días.] Muy bien, gracias. [¿Y usted?]",
      "en": "Good morning. Very well, thanks. And you? (formal)",
      "ru": "Доброе утро. Очень хорошо, спасибо. А вы?",
      "audio": "/media/lessons/a1-u0-l1/say-2.mp3"
    },
    {
      "who": "Javier",
      "es": "Bien, gracias. ¿Un shiopan?",
      "en": "Fine, thanks. A shiopan?",
      "ru": "Хорошо, спасибо. Шёпан?",
      "audio": "/media/lessons/a1-u0-l1/say-3.mp3"
    },
    {
      "who": "Elena",
      "es": "Sí, uno de matcha y pistacho. Y un café con crema de sal.",
      "en": "Yes, a matcha-pistachio one. And a coffee with salt cream.",
      "ru": "Да, с матчей и фисташкой. И кофе со сливочной солью.",
      "audio": "/media/lessons/a1-u0-l1/say-4.mp3"
    },
    {
      "who": "Javier",
      "es": "Marchando.",
      "en": "Coming right up.",
      "ru": "Сейчас будет.",
      "audio": "/media/lessons/a1-u0-l1/say-5.mp3"
    },
    {
      "who": "Elena",
      "es": "Gracias. [¡Hasta luego!]",
      "en": "Thanks. See you later!",
      "ru": "Спасибо. До скорого!",
      "audio": "/media/lessons/a1-u0-l1/say-6.mp3"
    },
    {
      "who": "Javier",
      "es": "¡Adiós! Buen día.",
      "en": "Bye! Have a good day.",
      "ru": "Пока! Хорошего дня.",
      "audio": "/media/lessons/a1-u0-l1/say-7.mp3"
    }
  ],
  "notes": "Teacher-led: the student's three lines are the drill. First listen and repeat, then cover the text and say from memory. Drill ¿Y usted? with a falling, polite melody. h in hasta is silent. English speakers: no aspiration on the t in hasta or the p in por favor. Russian speakers: keep the o in por round, not reduced. Shiopan: /ʃoˈpan/."
}$json$::jsonb),('00000000-0000-4000-8000-000000010119', '00000000-0000-4000-8000-000000001011', 9, 'produce', 'speak',
 'Your turn: at Tiketiko', 6,
 $json${
  "prompt": "Estás en Tiketiko, en la calle Segovia. Saluda a Javier, pregunta cómo está, pide un shiopan y un café con crema de sal y despídete.",
  "tips": {
    "en": "Use one greeting for the time of day, one question, one order and one goodbye. Aim for 4–5 sentences.",
    "ru": "Используй одно приветствие по времени, один вопрос, один заказ и одно прощание. Скажи 4–5 предложений."
  },
  "useful": [
    "Buenos días",
    "¿Cómo está usted?",
    "Un shiopan de matcha y pistacho, por favor",
    "Un café con crema de sal",
    "Gracias. ¡Hasta luego!"
  ],
  "notes": "Live: play Javier. Answer in role, then push one follow-up: ¿Algo más? ¿Para tomar aquí o para llevar? Keep it warm, not an exam."
}$json$::jsonb),('00000000-0000-4000-8000-000000010120', '00000000-0000-4000-8000-000000001011', 10, 'produce', 'roleplay',
 'En Tiketiko', 7,
 $json${
  "situation": {
    "en": "It is 9:00 at Tiketiko, the Asian bake shop on Calle Segovia. You are at the counter and you want a shiopan and a coffee.",
    "ru": "9:00 утра, Tiketiko — азиатская пекарня на улице Сеговия. Ты у прилавка и хочешь шёпан и кофе."
  },
  "student_role": {
    "en": "Greet the baker, ask how he is, order a shiopan and a coffee, and say goodbye. Choose tú or usted.",
    "ru": "Поздоровайся с пекарем, спроси, как дела, закажи шёпан и кофе и попрощайся. Выбери tú или usted."
  },
  "teacher_role": {
    "en": "Play Javier, the baker. Greet the customer, ask ¿algo más?, give the order and say goodbye. React naturally.",
    "ru": "Сыграй Хавьера, пекаря. Поздоровайся, спроси «¿Algo más?», отдай заказ и попрощайся. Реагируй естественно."
  },
  "useful": [
    "Buenos días, ¿cómo está usted?",
    "Un shiopan de matcha y pistacho, por favor",
    "Un café con crema de sal",
    "¿Algo más?",
    "Gracias. ¡Hasta luego!"
  ],
  "notes": "Live: one place, one mission. The target is the greeting/order/goodbye sequence and the tú/usted choice. If the student uses tú with Javier, answer a little more formally so they hear the mismatch; then try again. Correct “croissant” to “shiopan”."
}$json$::jsonb)
on conflict (id) do update set
  position = excluded.position,
  stage = excluded.stage,
  type = excluded.type,
  title = excluded.title,
  minutes = excluded.minutes,
  content = excluded.content,
  updated_at = now();
