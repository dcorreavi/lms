-- A1 · Unit 0 · Lesson 2 — En el café / At the café
-- Pilot Lesson 2: reuses the full café lesson authored in the original A1 U0 L1 cafe version.
-- Creates Unit 0 row (idempotent), the Lesson 2 row and the ten activities.
-- Run after 014_a1_u0_l1.sql, 008_present_activity_types.sql and 010_speaking_practice.sql.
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

-- ---------- Lesson 2 ----------
insert into public.lessons (id, unit_id, position, title_en, title_ru, goal_en, goal_ru, published, is_free) values
  ('00000000-0000-4000-8000-000000001012', '00000000-0000-4000-8000-000000000101', 2,
   'At the café', 'В кафе',
   'Order coffee, greet the staff and say goodbye.', 'Заказать кофе, поздороваться с персоналом и попрощаться.',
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
('00000000-0000-4000-8000-000000020111', '00000000-0000-4000-8000-000000001012', 1, 'present', 'pictures',
 'Un día en Madrid', 6,
 $json${
  "instructions": {
    "en": "Elena is spending a day in Madrid. Tap each picture to hear how she greets people. Notice when she is formal and when she is informal.",
    "ru": "Елена проводит день в Мадриде. Нажми на каждую картинку и послушай, как она здоровается. Обрати внимание, когда она говорит формально, а когда неформально."
  },
  "cards": [
    {
      "es": "Buenos días. [¿Qué tal?]",
      "en": "Good morning. How are you?",
      "ru": "Доброе утро. Как дела?",
      "img": "/media/lessons/a1-u0-l1/pic-1.webp",
      "audio": "/media/lessons/a1-u0-l1/pic-1.mp3"
    },
    {
      "es": "Buenos días. [¿Cómo está usted?]",
      "en": "Good morning. How are you? (formal)",
      "ru": "Доброе утро. Как вы поживаете?",
      "img": "/media/lessons/a1-u0-l1/pic-2.webp",
      "audio": "/media/lessons/a1-u0-l1/pic-2.mp3"
    },
    {
      "es": "[Buenas tardes]. ¿Qué tal?",
      "en": "Good afternoon. How are you?",
      "ru": "Добрый день. Как дела?",
      "img": "/media/lessons/a1-u0-l1/pic-3.webp",
      "audio": "/media/lessons/a1-u0-l1/pic-3.mp3"
    },
    {
      "es": "Hola. [¿Cómo estás?]",
      "en": "Hi. How are you?",
      "ru": "Привет. Как дела?",
      "img": "/media/lessons/a1-u0-l1/pic-4.webp",
      "audio": "/media/lessons/a1-u0-l1/pic-4.mp3"
    },
    {
      "es": "[Buenas noches.] [Hasta luego.]",
      "en": "Good evening. See you later.",
      "ru": "Добрый вечер. До скорого.",
      "img": "/media/lessons/a1-u0-l1/pic-5.webp",
      "audio": "/media/lessons/a1-u0-l1/pic-5.mp3"
    },
    {
      "es": "[Buenas noches.] [Hasta mañana.]",
      "en": "Good evening. See you tomorrow.",
      "ru": "Добрый вечер. До завтра.",
      "img": "/media/lessons/a1-u0-l1/pic-6.webp",
      "audio": "/media/lessons/a1-u0-l1/pic-6.mp3"
    }
  ],
  "notes": "Live: cover the captions. Show the six pictures in order and ask only two things: ¿Es por la mañana, por la tarde o por la noche? ¿Es formal o informal? Then play. Café and metro are informal; panadería is formal (Carmen is older); park is a goodbye between friends; supermarket is a formal goodbye to a neighbour. Drill the silent h: /ˈola/, /ˈasta/. Contrast buenos días (masculine) with buenas tardes/noches (feminine). Russian speakers: keep the unstressed vowels clean, buenos = BUE-nos, not «бьенос». English speakers: no aspiration on the t in tardes."
}$json$::jsonb),('00000000-0000-4000-8000-000000020112', '00000000-0000-4000-8000-000000001012', 2, 'present', 'dialogue',
 'En el café', 5,
 $json${
  "instructions": {
    "en": "It's 8:30 in the morning at a café in Madrid. Elena greets Javier and orders breakfast. Listen once, then read.",
    "ru": "8:30 утра, кафе в Мадриде. Елена здоровается с Хавьером и заказывает завтрак. Сначала послушай, потом прочитай."
  },
  "img": "/media/lessons/a1-u0-l1/scene.webp",
  "gist_q": {
    "en": "What does Elena order?",
    "ru": "Что заказывает Елена?"
  },
  "gist_opts": {
    "en": "A coffee and a croissant | A tea and a cake | Only a coffee",
    "ru": "Кофе и круассан | Чай и пирожное | Только кофе"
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
      "es": "Bien, gracias. ¿Un café con leche?",
      "en": "Fine, thanks. A latte?",
      "ru": "Хорошо, спасибо. Кофе с молоком?",
      "audio": "/media/lessons/a1-u0-l1/dlg-3.mp3"
    },
    {
      "who": "Elena",
      "es": "Sí, por favor. Y un croissant.",
      "en": "Yes, please. And a croissant.",
      "ru": "Да, пожалуйста. И круассан.",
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
  "notes": "Live: books closed first. Play once, ask only the gist question. Then read in roles (student = Elena, you = Javier), then swap. Noticing: 7 chunks. Board two columns: SALUDAR / DESPEDIRSE. Point out that Javier says ¿Qué tal? (informal) and Elena answers ¿Y usted? (formal): the register is mixed because she is being polite to a stranger. Chunks: marchando = coming right up; buen día is common in Spain. Do not explain the whole paradigm yet; the discover activity does that."
}$json$::jsonb),('00000000-0000-4000-8000-000000020113', '00000000-0000-4000-8000-000000001012', 3, 'present', 'discover',
 'How greetings work', 5,
 $json${
  "instructions": {
    "en": "Look at the greetings from the café and work out the rule: time of day, tú or usted, and how to say goodbye.",
    "ru": "Посмотри на приветствия из кафе и выведи правило: время дня, tú или usted и как прощаться."
  },
  "examples": [
    "¡[Buenos días]! [¿Qué tal?]",
    "[Buenos días]. [Muy bien], gracias. [¿Y usted?]",
    "[Buenas tardes], Pablo. ¿Qué tal?",
    "[Buenas noches]. [Hasta luego].",
    "[Adiós]. [Hasta mañana]."
  ],
  "questions": [
    {
      "q_en": "It's 9:00 in the morning. Which greeting do you use?",
      "q_ru": "9:00 утра. Какое приветствие ты используешь?",
      "options": [
        "Buenos días",
        "Buenas tardes",
        "Buenas noches"
      ],
      "answer": 0,
      "why_en": "Buenos días is the morning greeting, roughly until lunch. In Spain it often lasts until 14:00.",
      "why_ru": "Buenos días — утреннее приветствие, примерно до обеда. В Испании его часто говорят до 14:00."
    },
    {
      "q_en": "It's 21:00. Which greeting do you use?",
      "q_ru": "21:00. Какое приветствие ты используешь?",
      "options": [
        "Buenos días",
        "Buenas tardes",
        "Buenas noches"
      ],
      "answer": 2,
      "why_en": "Buenas noches works as both a greeting and a goodbye at night.",
      "why_ru": "Buenas noches работает и как приветствие, и как прощание вечером и ночью."
    },
    {
      "q_en": "Elena says «¿Y usted?» to Javier. Why?",
      "q_ru": "Елена говорит Хавьеру «¿Y usted?». Почему?",
      "options": [
        "She is informal",
        "She is formal",
        "She is saying goodbye"
      ],
      "answer": 1,
      "why_en": "Usted is the formal ‘you’. Use it with strangers, older people, and in formal situations. Tú is for friends, colleagues and people your age.",
      "why_ru": "Usted — формальное «вы». Используй его с незнакомыми, старшими и в формальных ситуациях. Tú — для друзей, коллег и ровесников."
    },
    {
      "q_en": "Which word is more final?",
      "q_ru": "Какое слово более окончательное?",
      "options": [
        "Hasta luego",
        "Adiós",
        "Buenas"
      ],
      "answer": 1,
      "why_en": "Hasta luego = see you later; adiós is a fuller goodbye. Hasta mañana = see you tomorrow.",
      "why_ru": "Hasta luego — до скорого; adiós — более полное прощание. Hasta mañana — до завтра."
    },
    {
      "q_en": "Why «buenos días» and not «buenas días»?",
      "q_ru": "Почему «buenos días», а не «buenas días»?",
      "options": [
        "Días is masculine plural",
        "Días is feminine plural",
        "It is an exception"
      ],
      "answer": 0,
      "why_en": "Días is masculine plural, so buenos. Tardes and noches are feminine plural, so buenas. Russian speakers: this is not the Russian gender system; learn the chunk as a pair.",
      "why_ru": "Días — мужской род, множественное число, поэтому buenos. Tardes и noches — женский род, поэтому buenas. Не переноси русскую систему родов: учи фразу целиком."
    }
  ],
  "rule": {
    "en": "Greet by the clock: Buenos días (morning) · Buenas tardes (afternoon) · Buenas noches (evening/night).\n\nChoose your ‘you’: tú for friends, colleagues and people your age; usted for strangers, older people and formal situations.\n\nSay goodbye: Hasta luego · Hasta mañana · Adiós. At night, Buenas noches can do both jobs.",
    "ru": "Здоровайся по времени: Buenos días (утро) · Buenas tardes (день) · Buenas noches (вечер/ночь).\n\nВыбирай «ты»: tú — для друзей, коллег и ровесников; usted — для незнакомых, старших и формальных ситуаций.\n\nПрощайся: Hasta luego · Hasta mañana · Adiós. Вечером Buenas noches может быть и приветствием, и прощанием."
  },
  "table": [
    " | Mañana | Tarde | Noche",
    "Saludar | Buenos días | Buenas tardes | Buenas noches",
    "Despedirse | Hasta luego | Hasta luego | Adiós / Buenas noches"
  ],
  "table_note": {
    "en": "In Spain, «buenas» on its own is very common at any time. In Latin America, «buenas» is also common; usted is used more widely in some countries. The course uses Spain as the core and adds Latin American notes.",
    "ru": "В Испании очень часто говорят просто «buenas» в любое время. В Латинской Америке «buenas» тоже распространено, а usted в некоторых странах используют шире. В курсе основа — Испания, а региональные варианты даются примечаниями."
  },
  "notes": "Ask each question before revealing. Concept-check: ¿A las 15:00, buenos días o buenas tardes? (Buenas tardes.) ¿A un amigo, tú o usted? (Tú.) ¿Y a una señora de 70 años? (Usted.) Point out the gender pair buenos días / buenas tardes·noches. Russian speakers often default to one form; make them choose. English speakers: don't translate ‘good morning’ word for word; the chunk is fixed."
}$json$::jsonb),('00000000-0000-4000-8000-000000020114', '00000000-0000-4000-8000-000000001012', 4, 'present', 'explain',
 'Sound check: la h y las vocales', 3,
 $json${
  "body": {
    "en": "Spanish h is always silent: hola = «ola», hasta = «asta». Keep the five vowels short and pure: a e i o u. In buenos días, say DÍ-as, two clear syllables — not «dyas».\n\nRussian speakers: don't reduce the unstressed o/e; say BUE-nos DÍ-as with clean vowels. English speakers: don't aspirate the t in tardes or the p in por favor; Spanish p/t/k have no puff of air. Listen to the café audio again and copy the melody.",
    "ru": "Испанская h всегда немая: hola = «ола», hasta = «аста». Гласные a e i o u произносятся коротко и чисто. В buenos días два слога: DÍ-as, не «дьяс».\n\nРусскоговорящим: не редуцируй безударные o/e; говори BUE-nos DÍ-as чисто. Англоговорящим: не придыхай t в tardes и p в por favor; у испанских p/t/k нет придыхания. Послушай аудио из кафе ещё раз и повтори мелодию."
  },
  "examples": [
    {
      "es": "hola",
      "en": "hello",
      "ru": "привет"
    },
    {
      "es": "hasta luego",
      "en": "see you later",
      "ru": "до скорого"
    },
    {
      "es": "buenos días",
      "en": "good morning",
      "ru": "доброе утро"
    },
    {
      "es": "buenas tardes",
      "en": "good afternoon",
      "ru": "добрый день"
    }
  ],
  "notes": "Live: this is a 2–3 minute sound clinic, not a grammar explanation. Say hola with and without the h; make them hear the difference. Clap the syllables of buenos días (BUE-nos DÍ-as). Drill hasta luego with a silent h. English speakers: hold a sheet of paper in front of your mouth for p/t/k; it should not move. Russian speakers: keep the o in hola round, not reduced to «а»."
}$json$::jsonb),('00000000-0000-4000-8000-000000020115', '00000000-0000-4000-8000-000000001012', 5, 'practice', 'choice',
 'Choose the right greeting', 3,
 $json${
  "instructions": {
    "en": "Choose the best option for each situation.",
    "ru": "Выбери лучший вариант для каждой ситуации."
  },
  "questions": [
    {
      "q": "Son las 9:00. Entras en el café. Dices:",
      "options": [
        "Buenos días",
        "Buenas noches",
        "Hasta luego"
      ],
      "answer": 0
    },
    {
      "q": "Son las 20:00. Llegas al hotel. Dices:",
      "options": [
        "Buenos días",
        "Buenas tardes",
        "Buenas noches"
      ],
      "answer": 2
    },
    {
      "q": "Hablas con la profesora. Es una situación formal. Dices:",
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
}$json$::jsonb),('00000000-0000-4000-8000-000000020116', '00000000-0000-4000-8000-000000001012', 6, 'practice', 'gap',
 'Complete the greetings', 4,
 $json${
  "instructions": {
    "en": "Write the missing word. Use the context to choose the time of day and the register.",
    "ru": "Впиши пропущенное слово. По контексту выбери время дня и регистр."
  },
  "items": [
    {
      "text": "— [Buenos] días, señora García. ¿Cómo está?",
      "hint": "saludo de la mañana"
    },
    {
      "text": "— Muy bien, [gracias]. ¿Y usted?",
      "hint": "dar las gracias"
    },
    {
      "text": "— [Buenas] tardes, Pablo. ¿Qué tal?",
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
}$json$::jsonb),('00000000-0000-4000-8000-000000020117', '00000000-0000-4000-8000-000000001012', 7, 'practice', 'match',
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
}$json$::jsonb),('00000000-0000-4000-8000-000000020118', '00000000-0000-4000-8000-000000001012', 8, 'rehearse', 'say',
 'Say it: at the café', 8,
 $json${
  "instructions": {
    "en": "You are Elena at the café. Listen to Javier, then tap the microphone and say your lines out loud. Keep the h silent and the vowels clean.",
    "ru": "Ты Елена в кафе. Послушай Хавьера, затем нажми на микрофон и скажи свои реплики вслух. h не произноси, гласные — чисто."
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
      "es": "Bien, gracias. ¿Un café con leche?",
      "en": "Fine, thanks. A latte?",
      "ru": "Хорошо, спасибо. Кофе с молоком?",
      "audio": "/media/lessons/a1-u0-l1/say-3.mp3"
    },
    {
      "who": "Elena",
      "es": "Sí, por favor. Y un croissant.",
      "en": "Yes, please. And a croissant.",
      "ru": "Да, пожалуйста. И круассан.",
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
  "notes": "Teacher-led: the student's three lines are the drill. First listen and repeat, then cover the text and say from memory. Drill ¿Y usted? with a falling, polite melody; don't let it sound like a question to a friend. h in hasta is silent. English speakers: no aspiration on the t in hasta or the p in por favor. Russian speakers: keep the o in por round, not reduced."
}$json$::jsonb),('00000000-0000-4000-8000-000000020119', '00000000-0000-4000-8000-000000001012', 9, 'produce', 'speak',
 'Your turn: at the café', 6,
 $json${
  "prompt": "Estás en un café en Madrid. Saluda al camarero, pregunta cómo está, pide un café y despídete.",
  "tips": {
    "en": "Use one greeting for the time of day, one question, one order and one goodbye. Aim for 4–5 sentences.",
    "ru": "Используй одно приветствие по времени, один вопрос, один заказ и одно прощание. Скажи 4–5 предложений."
  },
  "useful": [
    "Buenos días / Buenas tardes",
    "¿Qué tal? / ¿Cómo está usted?",
    "Un café con leche, por favor",
    "Gracias. ¡Hasta luego!"
  ],
  "notes": "Live: play the barista. Answer in role, then push one follow-up: ¿Algo más? ¿Para tomar aquí o para llevar? Keep it warm, not an exam."
}$json$::jsonb),('00000000-0000-4000-8000-000000020120', '00000000-0000-4000-8000-000000001012', 10, 'produce', 'roleplay',
 'First day in Madrid', 7,
 $json${
  "situation": {
    "en": "It's your first day at a language school in Madrid. You meet the receptionist (formal), a classmate (informal) and the teacher (formal).",
    "ru": "Твой первый день в языковой школе в Мадриде. Ты знакомишься с администратором (формально), одногруппником (неформально) и преподавателем (формально)."
  },
  "student_role": {
    "en": "Greet each person, ask how they are, and say goodbye. Choose tú or usted each time.",
    "ru": "Поздоровайся с каждым, спроси, как дела, и попрощайся. Каждый раз выбирай tú или usted."
  },
  "teacher_role": {
    "en": "Play the three people. Change your register: formal with the receptionist and teacher, informal with the classmate. React naturally and correct only the register or the greeting.",
    "ru": "Сыграй трёх человек. Меняй регистр: формально с администратором и преподавателем, неформально с одногруппником. Реагируй естественно и исправляй только регистр или приветствие."
  },
  "useful": [
    "Buenos días, ¿cómo está usted?",
    "¡Hola! ¿Qué tal?",
    "Mucho gusto",
    "Hasta luego / Hasta mañana"
  ],
  "notes": "Live: set up three quick stations around the room or on screen. The target is the tú/usted choice, not perfect grammar. If the student uses tú with the teacher, respond a little more formally so they hear the mismatch; then ask them to try again."
}$json$::jsonb)
on conflict (id) do update set
  position = excluded.position,
  stage = excluded.stage,
  type = excluded.type,
  title = excluded.title,
  minutes = excluded.minutes,
  content = excluded.content,
  updated_at = now();
