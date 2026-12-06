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
   'Introduce yourself and your friend Marta at Hey My Coffee - Sol — using me llamo, te presento a and este/esta.', 'Представиться и представить свою подругу Марту в Hey My Coffee - Sol — используя me llamo, te presento a и este/esta.',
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
 'En Hey My Coffee', 8,
 $json${
  "instructions": {
    "en": "Elena meets her friend Marta at Hey My Coffee - Sol. Elena introduces Marta to Pablo, the barista. Listen once, then read.",
    "ru": "Елена встречается с подругой Мартой в Hey My Coffee - Sol. Елена представляет Марту Пабло, бариста. Сначала послушай, потом прочитай."
  },
  "img": "/media/lessons/a1-u0-l2/hmc-scene.webp",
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
      "who": "Pablo",
      "es": "¡Buenos días! ¿Qué tal, Elena?",
      "en": "Good morning! How are you, Elena?",
      "ru": "Доброе утро! Как дела, Елена?",
      "audio": "/media/lessons/a1-u0-l2/dlg-1.mp3"
    },
    {
      "who": "Elena",
      "es": "Buenos días, Pablo. [Te presento a Marta].",
      "en": "Good morning, Pablo. This is Marta.",
      "ru": "Доброе утро, Пабло. Это Марта.",
      "audio": "/media/lessons/a1-u0-l2/dlg-2.mp3"
    },
    {
      "who": "Marta",
      "es": "Hola, Pablo. [Me llamo Marta]. [Encantada].",
      "en": "Hello, Pablo. My name is Marta. Nice to meet you.",
      "ru": "Привет, Пабло. Меня зовут Марта. Очень приятно.",
      "audio": "/media/lessons/a1-u0-l2/dlg-3.mp3"
    },
    {
      "who": "Pablo",
      "es": "[Encantado]. ¿Qué os pongo?",
      "en": "Nice to meet you. What can I get you?",
      "ru": "Очень приятно. Что вам принести?",
      "audio": "/media/lessons/a1-u0-l2/dlg-4.mp3"
    },
    {
      "who": "Elena",
      "es": "Un café con leche y un New York roll de pistacho, por favor.",
      "en": "A latte and a pistachio New York roll, please.",
      "ru": "Кофе с молоком и «Нью-Йорк ролл» с фисташкой, пожалуйста.",
      "audio": "/media/lessons/a1-u0-l2/dlg-5.mp3"
    },
    {
      "who": "Marta",
      "es": "Para mí, un flat white y una tarta de zanahoria.",
      "en": "For me, a flat white and a carrot cake.",
      "ru": "Мне флэт уайт и морковный торт.",
      "audio": "/media/lessons/a1-u0-l2/dlg-6.mp3"
    },
    {
      "who": "Pablo",
      "es": "Marchando.",
      "en": "Coming right up.",
      "ru": "Сейчас будет.",
      "audio": "/media/lessons/a1-u0-l2/dlg-7.mp3"
    },
    {
      "who": "Marta",
      "es": "Gracias.",
      "en": "Thank you.",
      "ru": "Спасибо.",
      "audio": "/media/lessons/a1-u0-l2/dlg-8.mp3"
    }
  ],
  "notice": {
    "en": "Find the 4 chunks for introducing yourself and other people.",
    "ru": "Найди 4 фразы для знакомства и представления других."
  },
  "notes": "Entry point: no picture cards; the dialogue carries the introductions. Live: books closed, play once, ask only the gist question. Then read in roles: student = Marta, you = Pablo, a third voice = Elena. Noticing: 4 chunks. Board ME LLAMO / TE PRESENTO A / ENCANTADO-A. Point at the real counter: New York roll, carrot cake, flat white. Marta says encantada; Pablo says encantado. Do not explain the whole rule yet — the next card does that."
}$json$::jsonb),('00000000-0000-4000-8000-000000020212', '00000000-0000-4000-8000-000000001012', 2, 'present', 'explain',
 'La regla: me llamo, te llamas, se llama', 4,
 $json${
  "body": {
    "en": "To give your name, use me llamo + your name. To ask a friend, use ¿cómo te llamas?; to ask an older stranger or someone formal, ¿cómo se llama?.\n\nTo introduce a person, use te presento a + name: Te presento a Marta. You can also say este es + man or esta es + woman: Este es Pablo. Esta es Marta.\n\nMucho gusto means 'nice to meet you'. The answer is encantado if you are a man and encantada if you are a woman — it agrees with the speaker, not the other person. Soy + name also works: Soy Pablo.",
    "ru": "Чтобы назвать своё имя, используй me llamo + имя. Друга спроси ¿cómo te llamas?; старшего незнакомого человека или официально — ¿cómo se llama?.\n\nЧтобы представить человека, используй te presento a + имя: Te presento a Marta. Можно сказать este es + мужчина или esta es + женщина: Este es Pablo. Esta es Marta.\n\nMucho gusto — «очень приятно». Ответ: encantado, если говорит мужчина, и encantada, если женщина: слово согласуется с говорящим, а не с собеседником. Soy + имя тоже работает: Soy Pablo."
  },
  "examples": [
    "[Me llamo] Elena. [¿Y tú?]",
    "[Te presento a] Marta.",
    "[Este] es Pablo. [Esta] es Marta."
  ],
  "table": [
    " | Singular | Use",
    "Me llamo | Elena | I give my name",
    "Te llamas | ¿Cómo te llamas? | informal",
    "Se llama | ¿Cómo se llama? | formal",
    "Presentar | Te presento a Marta | introduce a person",
    "Este / Esta | Este es Pablo / Esta es Marta | masculine / feminine"
  ],
  "table_note": {
    "en": "In Spain, ¿cómo te llamas? is normal with people your age; use ¿cómo se llama? with an older stranger. Encantado/encantada agrees with the speaker. In Latin America, mucho gusto is also the standard answer; encantado/a is understood everywhere.",
    "ru": "В Испании ¿cómo te llamas? — нормально с ровесниками; с пожилым незнакомцем — ¿cómo se llama? Encantado/encantada согласуется с говорящим. В Латинской Америке тоже говорят mucho gusto; encantado/a понимают везде."
  },
  "notes": "Present the table, then two oral checks: ¿tú o usted? ¿encantado o encantada? Do not quiz here; the exercises come next. Point out that me llamo is literally \"I call myself\", but the natural translation is \"my name is\"."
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
      "q": "You introduce yourself. You say:",
      "options": [
        "Me llamo Elena",
        "Te llamas Elena",
        "Se llama Elena"
      ],
      "answer": 0,
      "q_ru": "Ты представляешься. Ты говоришь:"
    },
    {
      "q": "You ask a friend's name. You say:",
      "options": [
        "¿Cómo te llamas?",
        "¿Cómo se llama?",
        "¿Cómo me llamo?"
      ],
      "answer": 0,
      "q_ru": "Ты спрашиваешь имя друга. Ты говоришь:"
    },
    {
      "q": "You ask an elderly lady's name. You say:",
      "options": [
        "¿Cómo se llama?",
        "¿Cómo te llamas?",
        "¿Cómo me llamo?"
      ],
      "answer": 0,
      "q_ru": "Ты спрашиваешь имя пожилой женщины. Ты говоришь:"
    },
    {
      "q": "You introduce your friend Marta. You say:",
      "options": [
        "Te presento a Marta",
        "Me llamo Marta",
        "Soy Marta"
      ],
      "answer": 0,
      "q_ru": "Ты представляешь свою подругу Марту. Ты говоришь:"
    },
    {
      "q": "You are a man. You answer «Mucho gusto»:",
      "options": [
        "Encantado",
        "Encantada",
        "Encantados"
      ],
      "answer": 0,
      "q_ru": "Ты мужчина. Ты отвечаешь на «Mucho gusto»:"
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
      "text": "[Este] es Pablo.",
      "hint": "Pablo es un hombre"
    },
    {
      "text": "[Esta] es Marta.",
      "hint": "Marta es una mujer"
    }
  ],
  "notes": "Watch the gender in encantada/este/esta. If the student writes encantado for Marta, point at the speaker, not at Pablo."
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
      "left": "Este es Pablo",
      "right": "masculine"
    },
    {
      "left": "Encantada",
      "right": "a woman says it"
    }
  ],
  "notes": "If the student matches formal/informal backwards, go back to the table and ask: ¿a Pablo o a la señora?"
}$json$::jsonb),('00000000-0000-4000-8000-000000020217', '00000000-0000-4000-8000-000000001012', 7, 'rehearse', 'say',
 'Say it: con Marta', 8,
 $json${
  "instructions": {
    "en": "You are Marta at Hey My Coffee. Listen to Pablo and Elena, then say your lines. Keep ll soft and h silent.",
    "ru": "Ты Марта в Hey My Coffee. Послушай Пабло и Елену, затем скажи свои реплики. ll — мягко, h не произноси."
  },
  "student": "Marta",
  "lines": [
    {
      "who": "Pablo",
      "es": "¡Buenos días! ¿Qué tal, Elena?",
      "en": "Good morning! How are you, Elena?",
      "ru": "Доброе утро! Как дела, Елена?",
      "audio": "/media/lessons/a1-u0-l2/dlg-1.mp3"
    },
    {
      "who": "Elena",
      "es": "Buenos días, Pablo. [Te presento a Marta].",
      "en": "Good morning, Pablo. This is Marta.",
      "ru": "Доброе утро, Пабло. Это Марта.",
      "audio": "/media/lessons/a1-u0-l2/dlg-2.mp3"
    },
    {
      "who": "Marta",
      "es": "Hola, Pablo. [Me llamo Marta]. [Encantada].",
      "en": "Hello, Pablo. My name is Marta. Nice to meet you.",
      "ru": "Привет, Пабло. Меня зовут Марта. Очень приятно.",
      "audio": "/media/lessons/a1-u0-l2/dlg-3.mp3"
    },
    {
      "who": "Pablo",
      "es": "[Encantado]. ¿Qué os pongo?",
      "en": "Nice to meet you. What can I get you?",
      "ru": "Очень приятно. Что вам принести?",
      "audio": "/media/lessons/a1-u0-l2/dlg-4.mp3"
    },
    {
      "who": "Elena",
      "es": "Un café con leche y un New York roll de pistacho, por favor.",
      "en": "A latte and a pistachio New York roll, please.",
      "ru": "Кофе с молоком и «Нью-Йорк ролл» с фисташкой, пожалуйста.",
      "audio": "/media/lessons/a1-u0-l2/dlg-5.mp3"
    },
    {
      "who": "Marta",
      "es": "Para mí, un flat white y una tarta de zanahoria.",
      "en": "For me, a flat white and a carrot cake.",
      "ru": "Мне флэт уайт и морковный торт.",
      "audio": "/media/lessons/a1-u0-l2/dlg-6.mp3"
    },
    {
      "who": "Pablo",
      "es": "Marchando.",
      "en": "Coming right up.",
      "ru": "Сейчас будет.",
      "audio": "/media/lessons/a1-u0-l2/dlg-7.mp3"
    },
    {
      "who": "Marta",
      "es": "Gracias.",
      "en": "Thank you.",
      "ru": "Спасибо.",
      "audio": "/media/lessons/a1-u0-l2/dlg-8.mp3"
    }
  ],
  "notes": "Teacher-led: Marta's three lines are the drill: introduce yourself, order, thank. First listen and repeat, then cover the text and say from memory. Drill me llamo /me ˈʝa.mo/ and encantada. English speakers: no g in uña; Russian speakers: ll is not l."
}$json$::jsonb),('00000000-0000-4000-8000-000000020218', '00000000-0000-4000-8000-000000001012', 8, 'produce', 'speak',
 'Your turn: introduce yourself and Marta', 6,
 $json${
  "prompt": "Estás en Hey My Coffee con tu amiga Marta. Preséntate y preséntala a Pablo. Pide un café y una tarta.",
  "tips": {
    "en": "Give your name, introduce Marta, and say nice to meet you. Aim for 4 sentences.",
    "ru": "Назови своё имя, представь Марту и скажи «очень приятно». Скажи 4 предложения."
  },
  "useful": [
    "Me llamo…",
    "Te presento a Marta.",
    "Un café con leche, por favor.",
    "Una tarta de zanahoria.",
    "Mucho gusto. Encantado / Encantada."
  ],
  "notes": "Live: play Pablo. The student should use me llamo + te presento a + the order in one short turn. If they only give their own name, ask ¿Y Marta?"
}$json$::jsonb),('00000000-0000-4000-8000-000000020219', '00000000-0000-4000-8000-000000001012', 9, 'produce', 'roleplay',
 'En Hey My Coffee', 8,
 $json${
  "situation": {
    "en": "It is 9:00 at Hey My Coffee - Sol, on Calle de Tetuán. You come in with your friend Marta. Pablo is behind the counter.",
    "ru": "9:00 утра, Hey My Coffee - Sol на улице Тетуан. Ты входишь с подругой Мартой. Пабло за прилавком."
  },
  "student_role": {
    "en": "Greet Pablo, introduce yourself and Marta, order a coffee and a carrot cake, and say thank you.",
    "ru": "Поздоровайся с Пабло, представься, представь Марту, закажи кофе и морковный торт и скажи спасибо."
  },
  "teacher_role": {
    "en": "Play Pablo. Greet them, ask their names, say mucho gusto, take the order and say Marchando. React naturally.",
    "ru": "Сыграй Пабло. Поздоровайся, спроси имена, скажи mucho gusto, прими заказ и скажи Marchando. Реагируй естественно."
  },
  "useful": [
    "Buenos días. Me llamo…",
    "Te presento a Marta.",
    "Un café con leche, por favor.",
    "Una tarta de zanahoria.",
    "Gracias."
  ],
  "notes": "Live: success = me llamo + te presento a + a simple order in one turn. If the student says «Me llamo es…», correct to «Me llamo…»; if they say «Te presento Marta», add the personal a: «Te presento a Marta»."
}$json$::jsonb)
on conflict (id) do update set
  position = excluded.position,
  stage = excluded.stage,
  type = excluded.type,
  title = excluded.title,
  minutes = excluded.minutes,
  content = excluded.content,
  updated_at = now();
