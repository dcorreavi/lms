-- A2 · Unit 1 · Lesson 1 — ¿Qué hiciste el fin de semana? / What did you do at the weekend?
-- Rebuilds the A2 sample lesson as a dialogue-first mission at Mercado de San Antón (9 activities).
-- Run after 008_present_activity_types.sql and 010_speaking_practice.sql.
-- Safe to run again: it updates this unit, lesson and activities to this version.
-- Pictures and audio live in media/lessons/a2-u1-l1/.

-- ---------- Unit 1 ----------
insert into public.units (id, level_id, position, title_en, title_ru) values
  ('00000000-0000-4000-8000-000000000201', 2, 1, 'Talking about the past', 'Говорим о прошлом')
on conflict (id) do update set
  level_id = excluded.level_id,
  position = excluded.position,
  title_en = excluded.title_en,
  title_ru = excluded.title_ru;

-- ---------- Lesson 1 ----------
insert into public.lessons (id, unit_id, position, title_en, title_ru, goal_en, goal_ru, published, is_free) values
  ('00000000-0000-4000-8000-000000002011', '00000000-0000-4000-8000-000000000201', 1,
   'What did you do at the weekend?', 'Что ты делал на выходных?',
   'Tell a colleague at Mercado de San Antón what you did last weekend, using the preterite of regular verbs.', 'Рассказать коллеге в Mercado de San Antón, что ты делал на прошлых выходных, используя pretérito indefinido правильных глаголов.',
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
delete from public.activities where id in ('00000000-0000-4000-8000-000000020111', '00000000-0000-4000-8000-000000020112', '00000000-0000-4000-8000-000000020113', '00000000-0000-4000-8000-000000020114', '00000000-0000-4000-8000-000000020115', '00000000-0000-4000-8000-000000020116', '00000000-0000-4000-8000-000000020117', '00000000-0000-4000-8000-000000020118', '00000000-0000-4000-8000-000000020119', '00000000-0000-4000-8000-00000002011a');
-- ---------- Activities ----------
insert into public.activities (id, lesson_id, position, stage, type, title, minutes, content) values
('00000000-0000-4000-8000-000000030111', '00000000-0000-4000-8000-000000002011', 1, 'present', 'dialogue',
 'Lunes en San Antón', 7,
 $json${
  "instructions": {
    "en": "It's Monday lunchtime at Mercado de San Antón. Lucía and her colleague Marcos talk about the weekend over tortilla, jamón and vermut. Listen once, then read.",
    "ru": "Понедельник, обед в Mercado de San Antón. Лусия и её коллега Маркос говорят о выходных за тортильей, хамоном и вермутом. Сначала послушай, потом прочитай."
  },
  "img": "/media/lessons/a2-u1-l1/scene.webp",
  "gist_q": {
    "en": "How was Marcos's Saturday?",
    "ru": "Как прошла суббота у Маркоса?"
  },
  "gist_opts": {
    "en": "He worked all day | He went dancing | He cooked with his brother",
    "ru": "Он работал весь день | Он ходил танцевать | Он готовил с братом"
  },
  "gist_answer": 0,
  "lines": [
    {
      "who": "Marcos",
      "es": "¡Hola, Lucía! ¿Qué tal el finde?",
      "en": "Hi, Lucía! How was the weekend?",
      "ru": "Привет, Лусия! Как выходные?",
      "audio": "/media/lessons/a2-u1-l1/dlg-1.mp3"
    },
    {
      "who": "Lucía",
      "es": "¡Genial! El sábado [salí] con mis amigas y [bailé] hasta tarde.",
      "en": "Great! On Saturday I went out with my friends and danced until late.",
      "ru": "Отлично! В субботу я гуляла с подругами и танцевала до позднего.",
      "audio": "/media/lessons/a2-u1-l1/dlg-2.mp3"
    },
    {
      "who": "Marcos",
      "es": "¡Qué bien! ¿Y el domingo [descansaste]?",
      "en": "Nice! And did you rest on Sunday?",
      "ru": "Здорово! А в воскресенье ты отдыхала?",
      "audio": "/media/lessons/a2-u1-l1/dlg-3.mp3"
    },
    {
      "who": "Lucía",
      "es": "Sí. [Desayuné] en casa y luego [comí] con mis padres. ¿Y tú? ¿Qué [hiciste]?",
      "en": "Yes. I had breakfast at home and then had lunch with my parents. And you? What did you do?",
      "ru": "Да. Позавтракала дома, а потом пообедала с родителями. А ты? Что ты делал?",
      "audio": "/media/lessons/a2-u1-l1/dlg-4.mp3"
    },
    {
      "who": "Marcos",
      "es": "Pues… el sábado [trabajé] todo el día.",
      "en": "Well… on Saturday I worked all day.",
      "ru": "Ну… в субботу я работал весь день.",
      "audio": "/media/lessons/a2-u1-l1/dlg-5.mp3"
    },
    {
      "who": "Lucía",
      "es": "¡Uf, qué pena! ¿Y el domingo?",
      "en": "Oh no, what a shame! And on Sunday?",
      "ru": "Ох, как жаль! А в воскресенье?",
      "audio": "/media/lessons/a2-u1-l1/dlg-6.mp3"
    },
    {
      "who": "Marcos",
      "es": "El domingo [llegó] mi hermano de Valencia y [cocinamos] una paella.",
      "en": "On Sunday my brother arrived from Valencia and we cooked a paella.",
      "ru": "В воскресенье приехал мой брат из Валенсии, и мы приготовили паэлью.",
      "audio": "/media/lessons/a2-u1-l1/dlg-7.mp3"
    },
    {
      "who": "Lucía",
      "es": "¡Qué rico! ¿Y qué [preparaste]?",
      "en": "Yum! And what did you make?",
      "ru": "Как вкусно! А что ты приготовил?",
      "audio": "/media/lessons/a2-u1-l1/dlg-8.mp3"
    },
    {
      "who": "Marcos",
      "es": "Una paella de marisco. ¡Mi hermano [comió] dos platos!",
      "en": "A seafood paella. My brother ate two plates!",
      "ru": "Паэлью с морепродуктами. Мой брат съел две тарелки!",
      "audio": "/media/lessons/a2-u1-l1/dlg-9.mp3"
    }
  ],
  "notice": {
    "en": "Find the 11 verbs that tell us what Lucía and Marcos did at the weekend. Tap them.",
    "ru": "Найди 11 глаголов, которые рассказывают, что Лусия и Маркос делали на выходных. Нажимай на них."
  },
  "notes": "Entry point: no picture cards. Real place: Mercado de San Antón, Calle de Augusto Figueroa 24, first-floor food market. Live: books closed, play once, ask only the gist question. Then read in roles (student = Lucía, you = Marcos, then swap). Noticing: 11 past verbs; write them in two columns, -ar and -er/-ir, without explaining yet. Point out the Spain details: vermut, tortilla, paella de marisco, brother from Valencia. ¿Qué hiciste? is a fixed chunk: hacer is irregular (hice, hizo), but hiciste has the normal tú ending -iste."
}$json$::jsonb),('00000000-0000-4000-8000-000000030112', '00000000-0000-4000-8000-000000002011', 2, 'present', 'explain',
 'La regla: el pretérito de los verbos regulares', 5,
 $json${
  "body": {
    "en": "Use the preterite (pretérito indefinido) for finished actions at a definite time: ayer, el sábado, el finde pasado, el domingo por la mañana.\n\n-AR verbs (hablar): hablé, hablaste, habló, hablamos, hablasteis, hablaron.\n-ER / -IR verbs (comer, salir): comí, comiste, comió, comimos, comisteis, comieron.\n\nThe stressed ending carries the accent: hablé, habló, comí, comió. Without the accent it is another tense or person: hablo = I speak, habló = he/she spoke.\n\nWith nosotros, -ar and -ir verbs look the same in the present and the past: hablamos, salimos. The time expression tells you which: el sábado salimos = we went out on Saturday. ¿Qué hiciste? is a fixed chunk; hacer is irregular (hice, hiciste, hizo).",
    "ru": "Pretérito indefinido используется для законченных действий в конкретный момент: ayer, el sábado, el finde pasado, el domingo por la mañana.\n\nГлаголы на -AR (hablar): hablé, hablaste, habló, hablamos, hablasteis, hablaron.\nГлаголы на -ER / -IR (comer, salir): comí, comiste, comió, comimos, comisteis, comieron.\n\nУдарное окончание несёт ударение: hablé, habló, comí, comió. Без ударения — другое время или лицо: hablo — я говорю, habló — он/она говорил(а).\n\nС nosotros глаголы на -ar и -ir в настоящем и прошедшем выглядят одинаково: hablamos, salimos. Время подсказывает контекст: el sábado salimos — в субботу мы ходили. ¿Qué hiciste? — устойчивая фраза; hacer неправильный (hice, hiciste, hizo)."
  },
  "examples": [
    "El sábado [salí] con mis amigas y [bailé] hasta tarde.",
    "¿El domingo [descansaste]?",
    "[Desayuné] en casa y luego [comí] con mis padres.",
    "El domingo [cocinamos] una paella."
  ],
  "table": [
    " | -ar: hablar | -er / -ir: comer, salir",
    "yo | hablé | comí · salí",
    "tú | hablaste | comiste · saliste",
    "él, ella, usted | habló | comió · salió",
    "nosotros | hablamos | comimos · salimos",
    "vosotros | hablasteis | comisteis · salisteis",
    "ellos, ellas, ustedes | hablaron | comieron · salieron"
  ],
  "table_note": {
    "en": "In Spain, use vosotros: hablasteis, comisteis. In Latin America, use ustedes: hablaron, comieron. The accent is the difference between hablo (I speak) and habló (he/she spoke).",
    "ru": "В Испании используется vosotros: hablasteis, comisteis. В Латинской Америке — ustedes: hablaron, comieron. Ударение различает hablo (я говорю) и habló (он/она говорил)."
  },
  "notes": "Present the table, then two oral checks: ¿hablo o habló? ¿comimos o comemos? Do not quiz here; the exercises come next. Point at the accent and clap the stressed syllable: ha-BLÉ, ha-BLÓ, co-MÍ, co-MIÓ. Remind them that ¿Qué hiciste? is a chunk, not a regular form."
}$json$::jsonb),('00000000-0000-4000-8000-000000030113', '00000000-0000-4000-8000-000000002011', 3, 'present', 'explain',
 'Sound check: el acento cambia el tiempo', 4,
 $json${
  "body": {
    "en": "Tap each word and listen. The stress at the end is the past tense: ha-BLÉ, ha-BLÓ, co-MÍ, co-MIÓ. Without the stress, you hear the present: HA-blo, CO-mo.\n\nEnglish speakers: don't reduce the final vowel. Russian speakers: don't shift the stress to the stem; the ending is strong.",
    "ru": "Нажми на каждое слово и послушай. Ударение в конце — это прошедшее время: ha-BLÉ, ha-BLÓ, co-MÍ, co-MIÓ. Без ударения слышится настоящее: HA-blo, CO-mo.\n\nАнглоговорящим: не редуцируй конечный гласный. Русскоговорящим: не переноси ударение на основу; окончание сильное."
  },
  "examples": [
    {
      "es": "hablé",
      "en": "I spoke",
      "ru": "я говорил",
      "audio": "/media/lessons/a2-u1-l1/sound-hable.mp3",
      "note": "ha-BLÉ; past"
    },
    {
      "es": "hablo",
      "en": "I speak",
      "ru": "я говорю",
      "audio": "/media/lessons/a2-u1-l1/sound-hablo.mp3",
      "note": "HA-blo; present"
    },
    {
      "es": "trabajé",
      "en": "I worked",
      "ru": "я работал",
      "audio": "/media/lessons/a2-u1-l1/sound-trabaje.mp3",
      "note": "tra-ba-JÉ; past"
    },
    {
      "es": "trabajo",
      "en": "I work",
      "ru": "я работаю",
      "audio": "/media/lessons/a2-u1-l1/sound-trabajo.mp3",
      "note": "tra-BA-jo; present"
    },
    {
      "es": "comí",
      "en": "I ate",
      "ru": "я ел",
      "audio": "/media/lessons/a2-u1-l1/sound-comi.mp3",
      "note": "co-MÍ; past"
    },
    {
      "es": "como",
      "en": "I eat",
      "ru": "я ем",
      "audio": "/media/lessons/a2-u1-l1/sound-como.mp3",
      "note": "CO-mo; present"
    },
    {
      "es": "habló",
      "en": "he / she spoke",
      "ru": "он / она говорил(а)",
      "audio": "/media/lessons/a2-u1-l1/sound-hablo3.mp3",
      "note": "ha-BLÓ; third person"
    },
    {
      "es": "comió",
      "en": "he / she ate",
      "ru": "он / она ел(а)",
      "audio": "/media/lessons/a2-u1-l1/sound-comio.mp3",
      "note": "co-MIÓ; third person"
    }
  ],
  "notes": "Play hablé/hablo and ask which one is past. Clap ha-BLÉ. Then habló/hablo: same letters, different stress, different person. Play comí/como and comió/como. English speakers: hold the final vowel; Russian speakers: keep the stress on the ending."
}$json$::jsonb),('00000000-0000-4000-8000-000000030114', '00000000-0000-4000-8000-000000002011', 4, 'practice', 'choice',
 'Choose the past form', 4,
 $json${
  "instructions": {
    "en": "Choose the phrase that fits each situation.",
    "ru": "Выбери фразу, подходящую к ситуации."
  },
  "questions": [
    {
      "q": "Yesterday you spoke to your mother on the phone. You say:",
      "q_ru": "Вчера ты говорил с мамой по телефону. Ты говоришь:",
      "options": [
        "Hablé con mi madre",
        "Hablo con mi madre",
        "Habló con mi madre"
      ],
      "answer": 0
    },
    {
      "q": "On Saturday you worked all day. You say:",
      "q_ru": "В субботу ты работал весь день. Ты говоришь:",
      "options": [
        "Trabajé todo el día",
        "Trabajo todo el día",
        "Trabajó todo el día"
      ],
      "answer": 0
    },
    {
      "q": "You ask a friend what they did. You say:",
      "q_ru": "Ты спрашиваешь друга, что он делал. Ты говоришь:",
      "options": [
        "¿Qué hiciste?",
        "¿Qué haces?",
        "¿Qué hizo?"
      ],
      "answer": 0
    },
    {
      "q": "Lucía danced all night. You say:",
      "q_ru": "Лусия танцевала всю ночь. Ты говоришь:",
      "options": [
        "Lucía bailó toda la noche",
        "Lucía bailo toda la noche",
        "Lucía bailé toda la noche"
      ],
      "answer": 0
    },
    {
      "q": "We ate paella on Sunday. You say:",
      "q_ru": "В воскресенье мы ели паэлью. Ты говоришь:",
      "options": [
        "Comimos paella el domingo",
        "Comemos paella el domingo",
        "Comieron paella el domingo"
      ],
      "answer": 0
    },
    {
      "q": "They went out on Friday. You say:",
      "q_ru": "В пятницу они куда-то ходили. Ты говоришь:",
      "options": [
        "Salieron el viernes",
        "Salen el viernes",
        "Salimos el viernes"
      ],
      "answer": 0
    }
  ],
  "notes": "Check answers together. For each one ask: what word tells you it's past? (ayer, el sábado, el domingo, el viernes). Q3 is the fixed chunk ¿Qué hiciste?, not a regular form."
}$json$::jsonb),('00000000-0000-4000-8000-000000030115', '00000000-0000-4000-8000-000000002011', 5, 'practice', 'gap',
 'Complete the weekend story', 4,
 $json${
  "instructions": {
    "en": "Write the verb in the preterite.",
    "ru": "Поставь глагол в pretérito indefinido."
  },
  "items": [
    {
      "text": "Ayer [hablé] con mi madre por teléfono.",
      "hint": "hablar — yo"
    },
    {
      "text": "El sábado [trabajé] todo el día.",
      "hint": "trabajar — yo"
    },
    {
      "text": "¿El domingo [descansaste]?",
      "hint": "descansar — tú"
    },
    {
      "text": "Lucía [bailó] toda la noche.",
      "hint": "bailar — ella"
    },
    {
      "text": "Nosotros [comimos] paella.",
      "hint": "comer — nosotros"
    },
    {
      "text": "Mis amigos [salieron] el viernes.",
      "hint": "salir — ellos"
    }
  ],
  "notes": "Watch the accents: hablé, trabajé, bailó, comimos. If a student writes hablo for habló, ask who did it and clap the stress."
}$json$::jsonb),('00000000-0000-4000-8000-000000030116', '00000000-0000-4000-8000-000000002011', 6, 'practice', 'match',
 'When was it?', 4,
 $json${
  "instructions": {
    "en": "Match each time expression with its meaning.",
    "ru": "Соедини выражение времени с его значением."
  },
  "pairs": [
    {
      "left": "ayer",
      "right": "yesterday · вчера"
    },
    {
      "left": "el finde pasado",
      "right": "last weekend · на прошлых выходных"
    },
    {
      "left": "anoche",
      "right": "last night · вчера вечером"
    },
    {
      "left": "por la mañana",
      "right": "in the morning · утром"
    },
    {
      "left": "el domingo",
      "right": "on Sunday · в воскресенье"
    },
    {
      "left": "hace dos días",
      "right": "two days ago · два дня назад"
    }
  ],
  "notes": "Point out that el finde is colloquial for el fin de semana. Ask for one true sentence with each expression."
}$json$::jsonb),('00000000-0000-4000-8000-000000030117', '00000000-0000-4000-8000-000000002011', 7, 'rehearse', 'say',
 'Say it: el lunes en San Antón', 8,
 $json${
  "instructions": {
    "en": "You are Lucía at San Antón. Listen to Marcos, then say your lines. Stress the ending: sa-LÍ, bai-LÉ, co-MÍ.",
    "ru": "Ты Лусия в San Antón. Послушай Маркоса, затем скажи свои реплики. Ударение на окончании: sa-LÍ, bai-LÉ, co-MÍ."
  },
  "student": "Lucía",
  "lines": [
    {
      "who": "Marcos",
      "es": "¡Hola, Lucía! ¿Qué tal el finde?",
      "en": "Hi, Lucía! How was the weekend?",
      "ru": "Привет, Лусия! Как выходные?",
      "audio": "/media/lessons/a2-u1-l1/dlg-1.mp3"
    },
    {
      "who": "Lucía",
      "es": "¡Genial! El sábado salí con mis amigas y bailé hasta tarde.",
      "en": "Great! On Saturday I went out with my friends and danced until late.",
      "ru": "Отлично! В субботу я гуляла с подругами и танцевала до позднего.",
      "audio": "/media/lessons/a2-u1-l1/dlg-2.mp3"
    },
    {
      "who": "Marcos",
      "es": "¡Qué bien! ¿Y el domingo descansaste?",
      "en": "Nice! And did you rest on Sunday?",
      "ru": "Здорово! А в воскресенье ты отдыхала?",
      "audio": "/media/lessons/a2-u1-l1/dlg-3.mp3"
    },
    {
      "who": "Lucía",
      "es": "Sí. Desayuné en casa y luego comí con mis padres. ¿Y tú? ¿Qué hiciste?",
      "en": "Yes. I had breakfast at home and then had lunch with my parents. And you? What did you do?",
      "ru": "Да. Позавтракала дома, а потом пообедала с родителями. А ты? Что ты делал?",
      "audio": "/media/lessons/a2-u1-l1/dlg-4.mp3"
    },
    {
      "who": "Marcos",
      "es": "Pues… el sábado trabajé todo el día.",
      "en": "Well… on Saturday I worked all day.",
      "ru": "Ну… в субботу я работал весь день.",
      "audio": "/media/lessons/a2-u1-l1/dlg-5.mp3"
    },
    {
      "who": "Lucía",
      "es": "¡Uf, qué pena! ¿Y el domingo?",
      "en": "Oh no, what a shame! And on Sunday?",
      "ru": "Ох, как жаль! А в воскресенье?",
      "audio": "/media/lessons/a2-u1-l1/dlg-6.mp3"
    },
    {
      "who": "Marcos",
      "es": "El domingo llegó mi hermano de Valencia y cocinamos una paella.",
      "en": "On Sunday my brother arrived from Valencia and we cooked a paella.",
      "ru": "В воскресенье приехал мой брат из Валенсии, и мы приготовили паэлью.",
      "audio": "/media/lessons/a2-u1-l1/dlg-7.mp3"
    },
    {
      "who": "Lucía",
      "es": "¡Qué rico! ¿Y qué preparaste?",
      "en": "Yum! And what did you make?",
      "ru": "Как вкусно! А что ты приготовил?",
      "audio": "/media/lessons/a2-u1-l1/dlg-8.mp3"
    },
    {
      "who": "Marcos",
      "es": "Una paella de marisco. ¡Mi hermano comió dos platos!",
      "en": "A seafood paella. My brother ate two plates!",
      "ru": "Паэлью с морепродуктами. Мой брат съел две тарелки!",
      "audio": "/media/lessons/a2-u1-l1/dlg-9.mp3"
    }
  ],
  "notes": "Teacher-led: Lucía's three lines are the drill: salí, bailé, desayuné, comí. First listen and repeat, then cover the text and say from memory. Clap the stress: sa-LÍ, bai-LÉ, de-sa-yu-NÉ, co-MÍ. Then swap roles."
}$json$::jsonb),('00000000-0000-4000-8000-000000030118', '00000000-0000-4000-8000-000000002011', 8, 'produce', 'speak',
 'Your weekend at San Antón', 6,
 $json${
  "prompt": "Estás comiendo en San Antón con Marcos. Cuéntale qué hiciste el fin de semana pasado: ¿con quién?, ¿dónde?, ¿qué tal?",
  "tips": {
    "en": "Talk for 1–2 minutes. Use at least five verbs in the preterite and two time expressions.",
    "ru": "Говори 1–2 минуты. Используй минимум пять глаголов в pretérito indefinido и два выражения времени."
  },
  "useful": [
    "El sábado…",
    "Por la mañana / tarde / noche…",
    "Lo pasé genial / fatal",
    "¿Y tú? ¿Qué hiciste?",
    "No hice nada especial"
  ],
  "notes": "Live: play Marcos. The student tells you two or three things and asks about your weekend. Push for one follow-up: ¿con quién?, ¿dónde?, ¿qué tal?"
}$json$::jsonb),('00000000-0000-4000-8000-000000030119', '00000000-0000-4000-8000-000000002011', 9, 'produce', 'roleplay',
 'Lunes en el mercado', 8,
 $json${
  "situation": {
    "en": "It's Monday lunchtime at Mercado de San Antón. You meet your colleague Marcos at a high table. He asks about your weekend.",
    "ru": "Понедельник, обед в Mercado de San Antón. Ты встречаешь коллегу Маркоса за высоким столом. Он спрашивает о твоих выходных."
  },
  "student_role": {
    "en": "Tell Marcos about two things you did at the weekend and ask about his. Use time expressions.",
    "ru": "Расскажи Маркосу о двух вещах, которые ты делал на выходных, и спроси о его. Используй выражения времени."
  },
  "teacher_role": {
    "en": "Play Marcos. Ask ¿qué tal el finde?, ¿qué hiciste?, ¿con quién?, and share your own weekend. React naturally.",
    "ru": "Сыграй Маркоса. Спроси «¿qué tal el finde?», «¿qué hiciste?», «¿con quién?» и расскажи о своих выходных. Реагируй естественно."
  },
  "useful": [
    "¿Qué tal el finde?",
    "El sábado salí con…",
    "El domingo comí con…",
    "Lo pasé genial",
    "¿Y tú, qué hiciste?"
  ],
  "notes": "Live: success = two past actions with time expressions + one follow-up question. Listen for the accent: hablé/habló, comí/comió. If the student uses the present, ask ¿cuándo? and point at the time expression."
}$json$::jsonb)
on conflict (id) do update set
  position = excluded.position,
  stage = excluded.stage,
  type = excluded.type,
  title = excluded.title,
  minutes = excluded.minutes,
  content = excluded.content,
  updated_at = now();
