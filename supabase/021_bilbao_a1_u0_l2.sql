-- Bilbao · A1 · Unit 0 · Lesson 2 — Un café, por favor / A coffee, please
-- Creates the Bilbao A1 Unit 0 ("Hola, Bilbao"), the lesson row (not published yet) and the 11 activities.
-- Run after 008_present_activity_types.sql, 010_speaking_practice.sql and 019_units_city.sql
-- (the city split: Bilbao units only show to students who picked Bilbao). Don't run it before 019.
-- Safe to run again: it updates this unit, lesson and activities to this version.
-- Pictures and audio live in media/lessons/bilbao-a1-u0-l2/.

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
  ('00000000-0000-4000-8000-00000b001012', '00000000-0000-4000-8000-00000b000101', 2,
   'A coffee, please', 'Кофе, пожалуйста',
   'At ARVO Specialty Coffee by the Guggenheim, order a flat white to take away with quiero and ¿para tomar aquí o para llevar?', 'В ARVO Specialty Coffee рядом с Гуггенхаймом заказать flat white с собой, используя quiero и ¿para tomar aquí o para llevar?',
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
('00000000-0000-4000-8000-0000b0010211', '00000000-0000-4000-8000-00000b001012', 1, 'present', 'pictures',
 'Las bebidas de ARVO', 3,
 $json${
  "compact": true,
  "instructions": {
    "en": "Elena is going to order at ARVO. First, learn the three drinks: tap each picture, listen to its name and repeat. Then check yourself: hear the name and tap the drink. After that, listen to her order.",
    "ru": "Елена собирается сделать заказ в ARVO. Сначала выучи три напитка: нажми на картинку, послушай название и повтори. Потом проверь себя: услышь название и нажми на напиток. После этого послушай её заказ."
  },
  "cards": [
    {
      "es": "un flat white",
      "en": "a flat white",
      "ru": "флэт уайт",
      "context_en": "ARVO’s signature: espresso with silky milk.",
      "context_ru": "Фирменный напиток ARVO: эспрессо с шелковистым молоком.",
      "img": "/media/lessons/bilbao-a1-u0-l2/pic-1.webp",
      "audio": "/media/lessons/bilbao-a1-u0-l2/pic-1.mp3"
    },
    {
      "es": "un matcha latte",
      "en": "a matcha latte",
      "ru": "матча-латте",
      "context_en": "Ceremonial matcha from Japan.",
      "context_ru": "Церемониальная матча из Японии.",
      "img": "/media/lessons/bilbao-a1-u0-l2/pic-2.webp",
      "audio": "/media/lessons/bilbao-a1-u0-l2/pic-2.mp3"
    },
    {
      "es": "un latte",
      "en": "a latte",
      "ru": "латте",
      "context_en": "Espresso with steamed milk.",
      "context_ru": "Эспрессо с горячим молоком.",
      "img": "/media/lessons/bilbao-a1-u0-l2/pic-3.webp",
      "audio": "/media/lessons/bilbao-a1-u0-l2/pic-3.mp3"
    }
  ],
  "notes": "Vocabulary prep before the dialogue. Three small noun cards: picture + name + audio. Students match the picture to the name, repeat, then go straight into the dialogue. ARVO’s real menu: flat white (signature), latte, ceremonial matcha latte. No croissants."
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010212', '00000000-0000-4000-8000-00000b001012', 2, 'present', 'dialogue',
 'En el mostrador de ARVO', 7,
 $json${
  "instructions": {
    "en": "Elena orders at ARVO, two minutes from the Guggenheim. Nerea is behind the counter. Listen once, answer the gist question, then read.",
    "ru": "Елена делает заказ в ARVO, в двух минутах от Гуггенхайма. За прилавком — Нереа. Сначала послушай, ответь на вопрос, потом прочитай."
  },
  "img": "/media/lessons/bilbao-a1-u0-l2/scene.webp",
  "gist_q": {
    "en": "What does Elena order?",
    "ru": "Что заказывает Елена?"
  },
  "gist_opts": {
    "en": "A flat white to take away | A matcha latte to have here | A latte and a tostada",
    "ru": "Флэт уайт с собой | Матча-латте в зале | Латте и тостаду"
  },
  "gist_answer": 0,
  "lines": [
    {
      "who": "Nerea",
      "es": "¡Hola! ¿Qué quieres?",
      "en": "Hi! What would you like?",
      "ru": "Привет! Что ты хочешь?",
      "audio": "/media/lessons/bilbao-a1-u0-l2/dlg-1.mp3"
    },
    {
      "who": "Elena",
      "es": "Hola. [Quiero un flat white], por favor.",
      "en": "Hi. I want a flat white, please.",
      "ru": "Привет. Я хочу флэт уайт, пожалуйста.",
      "audio": "/media/lessons/bilbao-a1-u0-l2/dlg-2.mp3"
    },
    {
      "who": "Nerea",
      "es": "¿[Para tomar aquí] o [para llevar]?",
      "en": "To have here or to take away?",
      "ru": "Здесь или с собой?",
      "audio": "/media/lessons/bilbao-a1-u0-l2/dlg-3.mp3"
    },
    {
      "who": "Elena",
      "es": "Para llevar, por favor.",
      "en": "To take away, please.",
      "ru": "С собой, пожалуйста.",
      "audio": "/media/lessons/bilbao-a1-u0-l2/dlg-4.mp3"
    },
    {
      "who": "Nerea",
      "es": "¿Algo más?",
      "en": "Anything else?",
      "ru": "Что-нибудь ещё?",
      "audio": "/media/lessons/bilbao-a1-u0-l2/dlg-5.mp3"
    },
    {
      "who": "Elena",
      "es": "No, gracias.",
      "en": "No, thank you.",
      "ru": "Нет, спасибо.",
      "audio": "/media/lessons/bilbao-a1-u0-l2/dlg-6.mp3"
    },
    {
      "who": "Nerea",
      "es": "Marchando.",
      "en": "Coming right up.",
      "ru": "Сейчас будет.",
      "audio": "/media/lessons/bilbao-a1-u0-l2/dlg-7.mp3"
    },
    {
      "who": "Elena",
      "es": "Gracias. ¡Hasta luego!",
      "en": "Thank you. See you later!",
      "ru": "Спасибо. До скорого!",
      "audio": "/media/lessons/bilbao-a1-u0-l2/dlg-8.mp3"
    }
  ],
  "notes": "After the compact vocabulary prep. Live: play once, gist only. Read in roles (student = Elena, you = Nerea). Point out that quiero is the yo form of querer (e → ie); quisiera is more polite but not needed at A1. ARVO is two minutes from the Guggenheim; the flat white is their signature. Agur is Basque for goodbye."
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010213', '00000000-0000-4000-8000-00000b001012', 3, 'present', 'dialogue',
 'Las frases de Elena', 3,
 $json${
  "highlight": true,
  "instructions": {
    "en": "Here are three lines from the dialogue. Find the 5 key phrases: what she wants, please, here/take away, thank you. Tap them. The counter stays visible with the excerpts.",
    "ru": "Вот три реплики из диалога. Найди 5 ключевых фраз: что она хочет, пожалуйста, здесь/с собой, спасибо. Нажимай на них. Счётчик остаётся на виду рядом с репликами."
  },
  "lines": [
    {
      "who": "Nerea",
      "es": "¿[Para tomar aquí] o [para llevar]?",
      "en": "To have here or to take away?",
      "ru": "Здесь или с собой?"
    },
    {
      "who": "Elena",
      "es": "[Quiero un flat white], [por favor].",
      "en": "I want a flat white, please.",
      "ru": "Я хочу флэт уайт, пожалуйста."
    },
    {
      "who": "Elena",
      "es": "Para llevar. [Gracias].",
      "en": "To take away. Thank you.",
      "ru": "С собой. Спасибо."
    }
  ],
  "notice": {
    "en": "Find the 5 highlighted phrases.",
    "ru": "Найди 5 выделенных фраз."
  },
  "notes": "Separate noticing exercise: 3 excerpts, so the counter is visible without scrolling. Do not put this task back into the full dialogue. Ask what each phrase does: ask here/take away, order, be polite, thank."
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010214', '00000000-0000-4000-8000-00000b001012', 4, 'present', 'explain',
 'La regla: quiero y para llevar', 4,
 $json${
  "body": {
    "en": "Quiero means “I want”. It is the yo form of querer; the e changes to ie: quiero. Use quiero + un/una + thing + por favor: Quiero un flat white, por favor. Quisiera is a more polite option, but quiero is normal in a café.\n\nTo ask where the drink is going, use ¿Para tomar aquí o para llevar? Answer Para tomar aquí (to have here) or Para llevar (to take away). Para + infinitive is a useful pattern: para tomar, para llevar.\n\nRemember un/una: un flat white, un latte, un matcha latte; una tostada if you order food.",
    "ru": "Quiero — «я хочу». Это форма yo глагола querer; e переходит в ie: quiero. Используй quiero + un/una + напиток + por favor: Quiero un flat white, por favor. Quisiera — вежливее, но в кафе нормально и quiero.\n\nЧтобы спросить, где будет напиток, используй ¿Para tomar aquí o para llevar? Ответ: Para tomar aquí (здесь) или Para llevar (с собой). Конструкция para + инфинитив: para tomar, para llevar.\n\nПомни un/una: un flat white, un latte, un matcha latte; una tostada, если заказываешь еду."
  },
  "examples": [
    "[Quiero] un flat white, por favor.",
    "¿[Para tomar aquí] o [para llevar]?",
    "Para llevar, por favor."
  ],
  "table": [
    " | Quiero… | ¿Para…?",
    "un flat white | Quiero un flat white. | ¿Para tomar aquí?",
    "un latte | Quiero un latte. | ¿Para llevar?",
    "un matcha latte | Quiero un matcha latte. | Para llevar, por favor."
  ],
  "table_note": {
    "en": "ARVO’s real menu: flat white, latte, ceremonial matcha latte, plus tostadas and brunch. They do not take reservations. The café is at Barraincúa Kalea 9, two minutes from the Guggenheim.",
    "ru": "Настоящее меню ARVO: flat white, latte, церемониальная матча-латте, тостады и бранч. Бронирования нет. Кафе на Barraincúa Kalea 9, в двух минутах от Гуггенхайма."
  },
  "notes": "Show the table; two oral checks (¿quiero o quieres? ¿para tomar o para llevar?). No quiz here. Point out quiero is yo; quieres is tú."
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010215', '00000000-0000-4000-8000-00000b001012', 5, 'present', 'explain',
 'Sound check: qu, ll y la entonación', 3,
 $json${
  "pairs": true,
  "body": {
    "en": "Tap each phrase and listen. qu in quiero and aquí sounds like k, not kw. ll in llevar sounds like the y in yes. The r in quiero, para and tomar is a quick tap. Questions rise at the end: ¿Para tomar aquí? ¿Para llevar? The two options sit side by side so you can hear the contrast.",
    "ru": "Нажми на каждую фразу и послушай. qu в quiero и aquí звучит как «к», а не «кв». ll в llevar звучит как «й». r в quiero, para и tomar — короткий удар. В вопросах голос идёт вверх: ¿Para tomar aquí? ¿Para llevar? Два варианта стоят рядом, чтобы услышать контраст."
  },
  "examples": [
    {
      "es": "¿Para tomar aquí?",
      "en": "To have here?",
      "ru": "Здесь?",
      "audio": "/media/lessons/bilbao-a1-u0-l2/sound-tomar.mp3",
      "note": "qu = k; question rises"
    },
    {
      "es": "¿Para llevar?",
      "en": "To take away?",
      "ru": "С собой?",
      "audio": "/media/lessons/bilbao-a1-u0-l2/sound-llevar.mp3",
      "note": "ll = y; question rises"
    },
    {
      "es": "Quiero un flat white.",
      "en": "I want a flat white.",
      "ru": "Я хочу флэт уайт.",
      "audio": "/media/lessons/bilbao-a1-u0-l2/sound-quiero-flat.mp3",
      "note": "QUIE-ro; qu = k"
    },
    {
      "es": "Quiero un matcha latte.",
      "en": "I want a matcha latte.",
      "ru": "Я хочу матча-латте.",
      "audio": "/media/lessons/bilbao-a1-u0-l2/sound-quiero-matcha.mp3",
      "note": "same qu, clean vowels"
    }
  ],
  "notes": "Play the two questions first; ask which one means here and which one means take away. Then quiero: qu = k, not kw. Drill llevar with a y sound. Keep the question melody light."
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010216', '00000000-0000-4000-8000-00000b001012', 6, 'practice', 'choice',
 '¿Qué dices?', 4,
 $json${
  "instructions": {
    "en": "Choose the phrase that fits each situation.",
    "ru": "Выбери фразу, подходящую к ситуации."
  },
  "questions": [
    {
      "q": "You want a flat white. You say:",
      "q_ru": "Ты хочешь флэт уайт. Ты говоришь:",
      "options": [
        "Quiero un flat white.",
        "Quiero una flat white.",
        "Quiero flat white."
      ],
      "answer": 0
    },
    {
      "q": "You want it to take away. You say:",
      "q_ru": "Ты хочешь с собой. Ты говоришь:",
      "options": [
        "Para llevar.",
        "Para tomar aquí.",
        "Para pagar."
      ],
      "answer": 0
    },
    {
      "q": "You want to have it here. You say:",
      "q_ru": "Ты хочешь выпить здесь. Ты говоришь:",
      "options": [
        "Para tomar aquí.",
        "Para llevar.",
        "Para nada."
      ],
      "answer": 0
    },
    {
      "q": "Nerea asks «¿Algo más?». You don’t want anything else. You say:",
      "q_ru": "Нереа спрашивает «¿Algo más?». Тебе больше ничего не нужно. Ты говоришь:",
      "options": [
        "No, gracias.",
        "Sí, gracias.",
        "Para llevar."
      ],
      "answer": 0
    },
    {
      "q": "Which one is the polite order?",
      "q_ru": "Какой заказ вежливый?",
      "options": [
        "Un flat white, por favor.",
        "Un flat white.",
        "Dame un flat white."
      ],
      "answer": 0
    }
  ],
  "notes": "If they miss 2 or 3, go back to the two question phrases. Q5 is about por favor, not grammar."
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010217', '00000000-0000-4000-8000-00000b001012', 7, 'practice', 'gap',
 'Completa el pedido', 3,
 $json${
  "instructions": {
    "en": "Write the missing word to complete Elena’s order.",
    "ru": "Впиши пропущенное слово в заказ Елены."
  },
  "items": [
    {
      "text": "— [Quiero] un flat white.",
      "hint": "I want"
    },
    {
      "text": "— ¿Para [tomar] aquí o para [llevar]?",
      "hint": "here / take away"
    },
    {
      "text": "— Para [llevar], por favor.",
      "hint": "take away"
    },
    {
      "text": "— No, [gracias].",
      "hint": "thank you"
    },
    {
      "text": "— ¡[Agur]!",
      "hint": "bye (Basque)"
    }
  ],
  "notes": "Do the first one together. If they write para tomar for take away, mime drinking at the bar vs walking out."
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010218', '00000000-0000-4000-8000-00000b001012', 8, 'practice', 'match',
 '¿Qué significa?', 3,
 $json${
  "instructions": {
    "en": "Match each phrase with its meaning.",
    "ru": "Соедини фразу с её значением."
  },
  "pairs": [
    {
      "left": "¿Para tomar aquí?",
      "right": "to have here · здесь"
    },
    {
      "left": "¿Para llevar?",
      "right": "to take away · с собой"
    },
    {
      "left": "Quiero…",
      "right": "I want… · я хочу…"
    }
  ],
  "notes": "Three pairs only. Cover the right column and ask for each phrase from memory."
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010219', '00000000-0000-4000-8000-00000b001012', 9, 'rehearse', 'say',
 'Say it: en ARVO', 7,
 $json${
  "instructions": {
    "en": "You are Elena at ARVO. Listen to Nerea, then tap the microphone and say your lines. Keep qu = k and ll = y.",
    "ru": "Ты Елена в ARVO. Послушай Нереа, затем нажми на микрофон и скажи свои реплики. qu = «к», ll = «й»."
  },
  "student": "Elena",
  "lines": [
    {
      "who": "Nerea",
      "es": "¡Hola! ¿Qué quieres?",
      "en": "Hi! What would you like?",
      "ru": "Привет! Что ты хочешь?",
      "audio": "/media/lessons/bilbao-a1-u0-l2/dlg-1.mp3"
    },
    {
      "who": "Elena",
      "es": "Hola. Quiero un flat white, por favor.",
      "en": "Hi. I want a flat white, please.",
      "ru": "Привет. Я хочу флэт уайт, пожалуйста.",
      "audio": "/media/lessons/bilbao-a1-u0-l2/dlg-2.mp3"
    },
    {
      "who": "Nerea",
      "es": "¿Para tomar aquí o para llevar?",
      "en": "To have here or to take away?",
      "ru": "Здесь или с собой?",
      "audio": "/media/lessons/bilbao-a1-u0-l2/dlg-3.mp3"
    },
    {
      "who": "Elena",
      "es": "Para llevar, por favor.",
      "en": "To take away, please.",
      "ru": "С собой, пожалуйста.",
      "audio": "/media/lessons/bilbao-a1-u0-l2/dlg-4.mp3"
    },
    {
      "who": "Nerea",
      "es": "¿Algo más?",
      "en": "Anything else?",
      "ru": "Что-нибудь ещё?",
      "audio": "/media/lessons/bilbao-a1-u0-l2/dlg-5.mp3"
    },
    {
      "who": "Elena",
      "es": "No, gracias.",
      "en": "No, thank you.",
      "ru": "Нет, спасибо.",
      "audio": "/media/lessons/bilbao-a1-u0-l2/dlg-6.mp3"
    },
    {
      "who": "Nerea",
      "es": "Marchando.",
      "en": "Coming right up.",
      "ru": "Сейчас будет.",
      "audio": "/media/lessons/bilbao-a1-u0-l2/dlg-7.mp3"
    },
    {
      "who": "Elena",
      "es": "Gracias. ¡Hasta luego!",
      "en": "Thank you. See you later!",
      "ru": "Спасибо. До скорого!",
      "audio": "/media/lessons/bilbao-a1-u0-l2/dlg-8.mp3"
    }
  ],
  "notes": "Teacher-led: Elena’s four lines are the drill. Listen and repeat, then cover and say from memory. Drill quiero (QUIE-ro), para llevar (ll = y), and the rise in ¿Para tomar aquí?"
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010220', '00000000-0000-4000-8000-00000b001012', 10, 'produce', 'speak',
 'Your turn: en ARVO', 6,
 $json${
  "prompt": "Estás en ARVO, al lado del Guggenheim. Saluda, pide un café con quiero, di si es para tomar aquí o para llevar y despídete.",
  "tips": {
    "en": "Greet, order one drink with quiero and por favor, answer here/take away, then say thank you and goodbye. 4–5 sentences.",
    "ru": "Поздоровайся, закажи один напиток с quiero и por favor, ответь здесь/с собой, поблагодари и попрощайся. 4–5 предложений."
  },
  "useful": [
    "Hola, buenos días",
    "Quiero un flat white, por favor",
    "Para llevar / Para tomar aquí",
    "No, gracias",
    "¡Adiós! / ¡Agur!"
  ],
  "notes": "Live: play Nerea. Use one follow-up: ¿Algo más? Then swap: the student is the barista and you order."
}$json$::jsonb),('00000000-0000-4000-8000-0000b0010221', '00000000-0000-4000-8000-00000b001012', 11, 'produce', 'roleplay',
 'En ARVO', 7,
 $json${
  "situation": {
    "en": "It’s 9:00 at ARVO Specialty Coffee, Barraincúa Kalea 9, two minutes from the Guggenheim. You want a coffee before the museum.",
    "ru": "9:00 утра в ARVO Specialty Coffee, Barraincúa Kalea 9, в двух минутах от Гуггенхайма. Ты хочешь кофе перед музеем."
  },
  "student_role": {
    "en": "Greet Nerea, order a drink with quiero and por favor, choose here or take away, answer ¿Algo más?, thank her and say goodbye.",
    "ru": "Поздоровайся с Нереа, закажи напиток с quiero и por favor, выбери здесь или с собой, ответь на ¿Algo más?, поблагодари и попрощайся."
  },
  "teacher_role": {
    "en": "Play Nerea, the barista. Greet the customer, ask ¿qué quieres?, ¿para tomar aquí o para llevar?, ¿algo más?, and say Marchando.",
    "ru": "Сыграй Нереа, бариста. Поздоровайся, спроси «¿qué quieres?», «¿para tomar aquí o para llevar?», «¿algo más?» и скажи Marchando."
  },
  "useful": [
    "Hola, quiero un flat white, por favor",
    "Para llevar",
    "Para tomar aquí",
    "No, gracias",
    "¡Agur!"
  ],
  "notes": "One place, one mission. If the student says “Quiero flat white”, ask ¿Un flat white? and model un. Run it twice with different drinks."
}$json$::jsonb)
on conflict (id) do update set
  position = excluded.position,
  stage = excluded.stage,
  type = excluded.type,
  title = excluded.title,
  minutes = excluded.minutes,
  content = excluded.content,
  updated_at = now();
