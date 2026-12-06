-- A1 · Unit 0 · Lesson 2 — Me llamo… / My name is…
-- Updates the pilot Lesson 2 row and replaces its activities with 9 dialogue-first ones.
-- Run after 008_present_activity_types.sql and 010_speaking_practice.sql.
-- Safe to run again: it updates this unit, lesson and activities to this version.
-- Pictures and audio live in media/lessons/a1-u0-l2/.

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
  ('00000000-0000-4000-8000-000000001012', '00000000-0000-4000-8000-000000000101', 2,
   'My name is…', 'Меня зовут…',
   'Introduce yourself and your friend Marta at Tiketiko — using me llamo, te presento a and este/esta.', 'Представиться и представить свою подругу Марту в Tiketiko — используя me llamo, te presento a и este/esta.',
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

-- ---------- Removed activities ----------
delete from public.activities where id in ('00000000-0000-4000-8000-000000020111', '00000000-0000-4000-8000-000000020112', '00000000-0000-4000-8000-000000020113', '00000000-0000-4000-8000-000000020114', '00000000-0000-4000-8000-000000020115', '00000000-0000-4000-8000-000000020116', '00000000-0000-4000-8000-000000020117', '00000000-0000-4000-8000-000000020118', '00000000-0000-4000-8000-000000020119', '00000000-0000-4000-8000-000000020120');
-- ---------- Activities ----------
insert into public.activities (id, lesson_id, position, stage, type, title, minutes, content) values
('00000000-0000-4000-8000-000000020211', '00000000-0000-4000-8000-000000001012', 1, 'present', 'dialogue',
 'En Tiketiko con Marta', 8,
 $json${
  "instructions": {
    "en": "Elena comes to Tiketiko with her friend Marta. She introduces herself and Marta to Javier. Listen once, then read.",
    "ru": "Елена приходит в Tiketiko с подругой Мартой. Она представляется Хавьеру и представляет ему Марту. Сначала послушай, потом прочитай."
  },
  "img": "/media/lessons/a1-u0-l2/l2-scene.webp",
  "gist_q": {
    "en": "Who does Elena introduce?",
    "ru": "Кого представляет Елена?"
  },
  "gist_opts": {
    "en": "Her friend Marta | Her sister | Her teacher",
    "ru": "Свою подругу Марту | Свою сестру | Свою учительницу"
  },
  "gist_answer": 0,
  "lines": [
    {
      "who": "Javier",
      "es": "¡Buenos días! ¿Qué tal?",
      "en": "Good morning! How's it going?",
      "ru": "Доброе утро! Как дела?",
      "audio": "/media/lessons/a1-u0-l2/dlg-1.mp3"
    },
    {
      "who": "Elena",
      "es": "Buenos días. [Me llamo Elena]. [¿Y tú?]",
      "en": "Good morning. My name is Elena. And you?",
      "ru": "Доброе утро. Меня зовут Елена. А ты?",
      "audio": "/media/lessons/a1-u0-l2/dlg-2.mp3"
    },
    {
      "who": "Javier",
      "es": "[Yo soy Javier]. [Mucho gusto].",
      "en": "I'm Javier. Nice to meet you.",
      "ru": "Я Хавьер. Очень приятно.",
      "audio": "/media/lessons/a1-u0-l2/dlg-3.mp3"
    },
    {
      "who": "Elena",
      "es": "Mucho gusto. [Te presento a Marta].",
      "en": "Nice to meet you. This is Marta.",
      "ru": "Очень приятно. Это Марта.",
      "audio": "/media/lessons/a1-u0-l2/dlg-4.mp3"
    },
    {
      "who": "Marta",
      "es": "Hola, Javier. [Encantada].",
      "en": "Hello, Javier. Nice to meet you.",
      "ru": "Привет, Хавьер. Очень приятно.",
      "audio": "/media/lessons/a1-u0-l2/dlg-5.mp3"
    },
    {
      "who": "Javier",
      "es": "[Encantado]. ¿Un café?",
      "en": "Nice to meet you. A coffee?",
      "ru": "Очень приятно. Кофе?",
      "audio": "/media/lessons/a1-u0-l2/dlg-6.mp3"
    },
    {
      "who": "Elena",
      "es": "Sí, por favor. Un café con leche y un shiopan.",
      "en": "Yes, please. A latte and a shiopan.",
      "ru": "Да, пожалуйста. Кофе с молоком и шёпан.",
      "audio": "/media/lessons/a1-u0-l2/dlg-7.mp3"
    }
  ],
  "notice": {
    "en": "Find the 7 chunks for introducing yourself and other people.",
    "ru": "Найди 7 фраз для знакомства и представления других."
  },
  "notes": "Entry point: no picture cards; the dialogue carries the introductions. Live: books closed, play once, ask only the gist question. Then read in roles: student = Elena, you = Javier, a third voice = Marta. Noticing: 7 chunks. Board ME LLAMO / TE PRESENTO A / ESTE ES / ESTA ES. Point out that Elena uses tú with Javier because they already know each other from the first visit. Marta says encantada; Javier says encantado. Do not explain the whole rule yet — the next card does that."
}$json$::jsonb),('00000000-0000-4000-8000-000000020212', '00000000-0000-4000-8000-000000001012', 2, 'present', 'explain',
 'La regla: me llamo, te llamas, se llama', 4,
 $json${
  "body": {
    "en": "To give your name, use me llamo + your name. To ask a friend, use ¿cómo te llamas?; to ask an older stranger or someone formal, ¿cómo se llama?.\n\nTo introduce a person, use te presento a + name: Te presento a Marta. You can also say este es + man or esta es + woman: Este es Javier. Esta es Marta.\n\nMucho gusto means 'nice to meet you'. The answer is encantado if you are a man and encantada if you are a woman — it agrees with the speaker, not the other person. Soy + name also works: Soy Javier.",
    "ru": "Чтобы назвать своё имя, используй me llamo + имя. Друга спроси ¿cómo te llamas?; старшего незнакомого человека или официально — ¿cómo se llama?.\n\nЧтобы представить человека, используй te presento a + имя: Te presento a Marta. Можно сказать este es + мужчина или esta es + женщина: Este es Javier. Esta es Marta.\n\nMucho gusto — «очень приятно». Ответ: encantado, если говорит мужчина, и encantada, если женщина: слово согласуется с говорящим, а не с собеседником. Soy + имя тоже работает: Soy Javier."
  },
  "examples": [
    "[Me llamo] Elena. [¿Y tú?]",
    "[Te presento a] Marta.",
    "[Este] es Javier. [Esta] es Marta."
  ],
  "table": [
    " | Singular | Use",
    "Me llamo | Elena | I give my name",
    "Te llamas | ¿Cómo te llamas? | informal",
    "Se llama | ¿Cómo se llama? | formal",
    "Presentar | Te presento a Marta | introduce a person",
    "Este / Esta | Este es Javier / Esta es Marta | masculine / feminine"
  ],
  "table_note": {
    "en": "In Spain, ¿cómo te llamas? is normal with people your age; use ¿cómo se llama? with an older stranger. Encantado/encantada agrees with the speaker. In Latin America, mucho gusto is also the standard answer; encantado/a is understood everywhere.",
    "ru": "В Испании ¿cómo te llamas? — нормально с ровесниками; с пожилым незнакомцем — ¿cómo se llama? Encantado/encantada согласуется с говорящим. В Латинской Америке тоже говорят mucho gusto; encantado/a понимают везде."
  },
  "notes": "Present the table, then two oral checks: ¿tú o usted? ¿encantado o encantada? Do not quiz here; the exercises come next. Point out that me llamo is literally 'I call myself', but the natural translation is 'my name is'."
}$json$::jsonb),('00000000-0000-4000-8000-000000020213', '00000000-0000-4000-8000-000000001012', 3, 'present', 'explain',
 'Sound check: ll, ñ y la h', 4,
 $json${
  "body": {
    "en": "Tap each word and listen. ll sounds like the y in yes in most of Spain: me llamo = me yamo, not me lamo. ñ sounds like ny in canyon: uña. h is silent: hola = ola.\n\nThe pairs below differ by one sound. Russian speakers: don't turn ll into a hard l. English speakers: don't add a g sound after n in uña.",
    "ru": "Нажми на каждое слово и послушай. ll в большей части Испании звучит как русское «й»: me llamo = me yamo, а не me lamo. ñ — как «нь»: uña. h немая: hola = ola.\n\nПары ниже различаются одним звуком. Русскоговорящим: не превращай ll в твёрдую l. Англоговорящим: не добавляй g после n в uña."
  },
  "examples": [
    {
      "es": "llamo",
      "en": "I call myself",
      "ru": "меня зовут",
      "audio": "/media/lessons/a1-u0-l2/sound-llamo.mp3",
      "note": "ll = y"
    },
    {
      "es": "lamo",
      "en": "I lick",
      "ru": "я лижу",
      "audio": "/media/lessons/a1-u0-l2/sound-lamo.mp3",
      "note": "l is a different sound"
    },
    {
      "es": "uña",
      "en": "nail",
      "ru": "ноготь",
      "audio": "/media/lessons/a1-u0-l2/sound-uña.mp3",
      "note": "ñ = ny"
    },
    {
      "es": "una",
      "en": "one",
      "ru": "одна",
      "audio": "/media/lessons/a1-u0-l2/sound-una.mp3",
      "note": "n is a different sound"
    },
    {
      "es": "hola",
      "en": "hello",
      "ru": "привет",
      "audio": "/media/lessons/a1-u0-l2/sound-hola.mp3",
      "note": "h is silent"
    },
    {
      "es": "ola",
      "en": "wave",
      "ru": "волна",
      "audio": "/media/lessons/a1-u0-l2/sound-ola.mp3",
      "note": "no h: a different word"
    },
    {
      "es": "hasta",
      "en": "until",
      "ru": "до",
      "audio": "/media/lessons/a1-u0-l2/sound-hasta.mp3",
      "note": "h is silent"
    },
    {
      "es": "asta",
      "en": "horn / flagpole",
      "ru": "рог / древко",
      "audio": "/media/lessons/a1-u0-l2/sound-asta.mp3",
      "note": "no h: a different word"
    }
  ],
  "notes": "Play llamo/lamo and ask which one has ll. Clap the two syllables of u-ña. Play hola/ola and hasta/asta as a quick review from Lesson 1. Then move straight into practice."
}$json$::jsonb),('00000000-0000-4000-8000-000000020214', '00000000-0000-4000-8000-000000001012', 4, 'practice', 'choice',
 'Choose the introduction', 4,
 $json${
  "instructions": {
    "en": "Choose the phrase that fits each situation.",
    "ru": "Выбери фразу, подходящую к ситуации."
  },
  "questions": [
    {
      "q": "Te presentas. Dices:",
      "options": [
        "Me llamo Elena",
        "Te llamas Elena",
        "Se llama Elena"
      ],
      "answer": 0
    },
    {
      "q": "Preguntas el nombre a un amigo. Dices:",
      "options": [
        "¿Cómo te llamas?",
        "¿Cómo se llama?",
        "¿Cómo me llamo?"
      ],
      "answer": 0
    },
    {
      "q": "Preguntas el nombre a una señora mayor. Dices:",
      "options": [
        "¿Cómo se llama?",
        "¿Cómo te llamas?",
        "¿Cómo me llamo?"
      ],
      "answer": 0
    },
    {
      "q": "Presentas a tu amiga Marta. Dices:",
      "options": [
        "Te presento a Marta",
        "Me llamo Marta",
        "Soy Marta"
      ],
      "answer": 0
    },
    {
      "q": "Eres hombre. Respondes a «Mucho gusto»:",
      "options": [
        "Encantado",
        "Encantada",
        "Encantados"
      ],
      "answer": 0
    }
  ],
  "notes": "Check answers together. For Q2/Q3 ask why te vs se. For Q5 draw two stick figures: man → encantado, woman → encantada."
}$json$::jsonb),('00000000-0000-4000-8000-000000020215', '00000000-0000-4000-8000-000000001012', 5, 'practice', 'gap',
 'Complete the introductions', 4,
 $json${
  "instructions": {
    "en": "Write the missing word.",
    "ru": "Впиши пропущенное слово."
  },
  "items": [
    {
      "text": "— ¿Cómo te [llamas]? — Me llamo Elena.",
      "hint": "el verbo para el nombre"
    },
    {
      "text": "— Mucho gusto. — [Encantada]. (habla Marta)",
      "hint": "Marta responde"
    },
    {
      "text": "Te [presento] a Marta.",
      "hint": "presentar"
    },
    {
      "text": "[Este] es Javier.",
      "hint": "Javier es un hombre"
    },
    {
      "text": "[Esta] es Marta.",
      "hint": "Marta es una mujer"
    }
  ],
  "notes": "Watch the gender in encantada/este/esta. If the student writes encantado for Marta, point at the speaker, not at Javier."
}$json$::jsonb),('00000000-0000-4000-8000-000000020216', '00000000-0000-4000-8000-000000001012', 6, 'practice', 'match',
 'What is each phrase for?', 4,
 $json${
  "instructions": {
    "en": "Match each phrase with its function.",
    "ru": "Соедини фразу с её функцией."
  },
  "pairs": [
    {
      "left": "Me llamo…",
      "right": "I give my name"
    },
    {
      "left": "¿Cómo te llamas?",
      "right": "informal question"
    },
    {
      "left": "¿Cómo se llama?",
      "right": "formal question"
    },
    {
      "left": "Te presento a Marta",
      "right": "introduce a friend"
    },
    {
      "left": "Este es Javier",
      "right": "masculine"
    },
    {
      "left": "Encantada",
      "right": "a woman says it"
    }
  ],
  "notes": "If the student matches formal/informal backwards, go back to the table and ask: ¿a Javier o a la señora?"
}$json$::jsonb),('00000000-0000-4000-8000-000000020217', '00000000-0000-4000-8000-000000001012', 7, 'rehearse', 'say',
 'Say it: con Marta', 8,
 $json${
  "instructions": {
    "en": "You are Elena at Tiketiko. Listen to Javier and Marta, then say your lines. Keep ll soft and h silent.",
    "ru": "Ты Елена в Tiketiko. Послушай Хавьера и Марту, затем скажи свои реплики. ll — мягко, h не произноси."
  },
  "student": "Elena",
  "lines": [
    {
      "who": "Javier",
      "es": "¡Buenos días! ¿Qué tal?",
      "en": "Good morning! How's it going?",
      "ru": "Доброе утро! Как дела?",
      "audio": "/media/lessons/a1-u0-l2/dlg-1.mp3"
    },
    {
      "who": "Elena",
      "es": "Buenos días. Me llamo Elena. ¿Y tú?",
      "en": "Good morning. My name is Elena. And you?",
      "ru": "Доброе утро. Меня зовут Елена. А ты?",
      "audio": "/media/lessons/a1-u0-l2/dlg-2.mp3"
    },
    {
      "who": "Javier",
      "es": "Yo soy Javier. Mucho gusto.",
      "en": "I'm Javier. Nice to meet you.",
      "ru": "Я Хавьер. Очень приятно.",
      "audio": "/media/lessons/a1-u0-l2/dlg-3.mp3"
    },
    {
      "who": "Elena",
      "es": "Mucho gusto. Te presento a Marta.",
      "en": "Nice to meet you. This is Marta.",
      "ru": "Очень приятно. Это Марта.",
      "audio": "/media/lessons/a1-u0-l2/dlg-4.mp3"
    },
    {
      "who": "Marta",
      "es": "Hola, Javier. Encantada.",
      "en": "Hello, Javier. Nice to meet you.",
      "ru": "Привет, Хавьер. Очень приятно.",
      "audio": "/media/lessons/a1-u0-l2/dlg-5.mp3"
    },
    {
      "who": "Javier",
      "es": "Encantado. ¿Un café?",
      "en": "Nice to meet you. A coffee?",
      "ru": "Очень приятно. Кофе?",
      "audio": "/media/lessons/a1-u0-l2/dlg-6.mp3"
    },
    {
      "who": "Elena",
      "es": "Sí, por favor. Un café con leche y un shiopan.",
      "en": "Yes, please. A latte and a shiopan.",
      "ru": "Да, пожалуйста. Кофе с молоком и шёпан.",
      "audio": "/media/lessons/a1-u0-l2/dlg-7.mp3"
    }
  ],
  "notes": "Teacher-led: the student's three lines are the drill. First listen and repeat, then cover the text and say from memory. Drill me llamo /me ˈʝa.mo/ and te presento. Marta says encantada; Javier says encantado. English speakers: no g in uña; Russian speakers: ll is not l."
}$json$::jsonb),('00000000-0000-4000-8000-000000020218', '00000000-0000-4000-8000-000000001012', 8, 'produce', 'speak',
 'Your turn: introduce yourself and Marta', 6,
 $json${
  "prompt": "Estás en Tiketiko con tu amiga Marta. Preséntate y preséntala a Javier.",
  "tips": {
    "en": "Give your name, introduce Marta, and say nice to meet you. Aim for 4 sentences.",
    "ru": "Назови своё имя, представь Марту и скажи «очень приятно». Скажи 4 предложения."
  },
  "useful": [
    "Me llamo…",
    "Te presento a Marta.",
    "Mucho gusto.",
    "Encantado / Encantada."
  ],
  "notes": "Live: play Javier. The student should use me llamo + te presento a + mucho gusto in one short turn. If they only give their own name, ask ¿Y Marta?"
}$json$::jsonb),('00000000-0000-4000-8000-000000020219', '00000000-0000-4000-8000-000000001012', 9, 'produce', 'roleplay',
 'En Tiketiko con una amiga', 8,
 $json${
  "situation": {
    "en": "It is 9:00 at Tiketiko. You come in with your friend Marta. Javier is behind the counter.",
    "ru": "9:00 утра, Tiketiko. Ты входишь с подругой Мартой. Хавьер за прилавком."
  },
  "student_role": {
    "en": "Greet Javier, introduce yourself, introduce Marta, and respond to mucho gusto. Choose tú or usted.",
    "ru": "Поздоровайся с Хавьером, представься, представь Марту и ответь на mucho gusto. Выбери tú или usted."
  },
  "teacher_role": {
    "en": "Play Javier. Greet them, ask their names, say mucho gusto, and offer a coffee. React naturally.",
    "ru": "Сыграй Хавьера. Поздоровайся, спроси имена, скажи mucho gusto и предложи кофе. Реагируй естественно."
  },
  "useful": [
    "Buenos días. Me llamo…",
    "Te presento a Marta.",
    "Mucho gusto.",
    "¿Cómo te llamas?",
    "Encantado / Encantada."
  ],
  "notes": "Live: success = me llamo + te presento a + gender agreement in encantado/a, in one turn. If the student says «Me llamo es…», correct to «Me llamo…»; if they say «Te presento Marta», add the personal a: «Te presento a Marta»."
}$json$::jsonb)
on conflict (id) do update set
  position = excluded.position,
  stage = excluded.stage,
  type = excluded.type,
  title = excluded.title,
  minutes = excluded.minutes,
  content = excluded.content,
  updated_at = now();
