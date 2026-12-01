-- A2 · What did you do at the weekend? / ¿Qué hiciste el fin de semana?: the Present stage (picture cards, dialogue, discover the rule).
-- Run after 008_present_activity_types.sql, in Supabase: SQL Editor → New query → paste all of this → Run.
-- Running it again is safe, but it puts these activities back to this version (edits made in the editor to them are replaced).
-- Pictures and audio live in this repo, in media/lessons/a2-u1-l1/.

-- The old text explanation: the new activities take over its job.
delete from public.activities where id in ('00000000-0000-4000-8000-000000020111');

insert into public.activities (id, lesson_id, position, stage, type, title, minutes, content) values
('00000000-0000-4000-8000-000000020117', '00000000-0000-4000-8000-000000002011', 1, 'present', 'pictures',
 'Lucía''s weekend', 4,
 $json${
  "instructions": {
    "en": "This is Lucía's weekend. Tap each picture to hear what she did.",
    "ru": "Это выходные Лусии. Нажми на каждую картинку и послушай, что она делала."
  },
  "cards": [
    {
      "es": "El sábado por la mañana [limpié] la casa.",
      "en": "On Saturday morning I cleaned the house.",
      "ru": "В субботу утром я убралась дома.",
      "img": "/media/lessons/a2-u1-l1/pic-1.webp",
      "audio": "/media/lessons/a2-u1-l1/pic-1.mp3"
    },
    {
      "es": "Por la tarde [paseé] con mi perro por el parque.",
      "en": "In the afternoon I walked my dog in the park.",
      "ru": "Днём я гуляла с собакой в парке.",
      "img": "/media/lessons/a2-u1-l1/pic-2.webp",
      "audio": "/media/lessons/a2-u1-l1/pic-2.mp3"
    },
    {
      "es": "Por la noche [salí] con mis amigas y [bailé] mucho.",
      "en": "At night I went out with my friends and danced a lot.",
      "ru": "Вечером я пошла гулять с подругами и много танцевала.",
      "img": "/media/lessons/a2-u1-l1/pic-3.webp",
      "audio": "/media/lessons/a2-u1-l1/pic-3.mp3"
    },
    {
      "es": "El domingo [desayuné] en la cama.",
      "en": "On Sunday I had breakfast in bed.",
      "ru": "В воскресенье я завтракала в постели.",
      "img": "/media/lessons/a2-u1-l1/pic-4.webp",
      "audio": "/media/lessons/a2-u1-l1/pic-4.mp3"
    },
    {
      "es": "Al mediodía [comí] con mis padres.",
      "en": "At midday I had lunch with my parents.",
      "ru": "В обед я поела с родителями.",
      "img": "/media/lessons/a2-u1-l1/pic-5.webp",
      "audio": "/media/lessons/a2-u1-l1/pic-5.mp3"
    },
    {
      "es": "Por la noche [estudié] un poco de ruso.",
      "en": "In the evening I studied a little Russian.",
      "ru": "Вечером я немного позанималась русским.",
      "img": "/media/lessons/a2-u1-l1/pic-6.webp",
      "audio": "/media/lessons/a2-u1-l1/pic-6.mp3"
    }
  ],
  "notes": "Live lesson: show each picture before the caption and ask ¿Qué hizo Lucía el sábado por la mañana? Accept anything, then play the line. Concept check: ¿Lucía limpia la casa ahora? (No, el sábado: pasado.) ¿Limpié = I clean or I cleaned? Drill the stress: lim-PIÉ, pa-SEÉ, ba-ILÉ. At the end, students retell her weekend with ella: limpió, paseó, salió… (preview of the 3rd person)."
}$json$::jsonb),
('00000000-0000-4000-8000-000000020118', '00000000-0000-4000-8000-000000002011', 2, 'present', 'dialogue',
 'Monday morning at the office', 6,
 $json${
  "instructions": {
    "en": "It's Monday morning. Lucía and her colleague Marcos talk about the weekend. Listen and read.",
    "ru": "Утро понедельника. Лусия и её коллега Маркос говорят о выходных. Послушай и прочитай."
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
      "es": "¡Hola, Lucía! ¿Qué tal el fin de semana?",
      "en": "Hi, Lucía! How was the weekend?",
      "ru": "Привет, Лусия! Как выходные?",
      "audio": "/media/lessons/a2-u1-l1/dlg-1.mp3"
    },
    {
      "who": "Lucía",
      "es": "¡Genial! El sábado [salí] con mis amigas y [bailé] toda la noche.",
      "en": "Great! On Saturday I went out with my friends and danced all night.",
      "ru": "Отлично! В субботу я ходила гулять с подругами и танцевала всю ночь.",
      "audio": "/media/lessons/a2-u1-l1/dlg-2.mp3"
    },
    {
      "who": "Marcos",
      "es": "¡Qué bien! ¿Y el domingo [descansaste]?",
      "en": "Nice! And did you rest on Sunday?",
      "ru": "Здорово! А в воскресенье ты отдохнула?",
      "audio": "/media/lessons/a2-u1-l1/dlg-3.mp3"
    },
    {
      "who": "Lucía",
      "es": "Sí. [Desayuné] en la cama y luego [comí] con mis padres. ¿Y tú? ¿Qué [hiciste]?",
      "en": "Yes. I had breakfast in bed and then had lunch with my parents. And you? What did you do?",
      "ru": "Да. Позавтракала в постели, а потом пообедала с родителями. А ты? Что ты делал?",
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
      "es": "El domingo [llegó] mi hermano de Bogotá y [cocinamos] juntos.",
      "en": "On Sunday my brother arrived from Bogotá and we cooked together.",
      "ru": "В воскресенье приехал мой брат из Боготы, и мы вместе готовили.",
      "audio": "/media/lessons/a2-u1-l1/dlg-7.mp3"
    },
    {
      "who": "Lucía",
      "es": "¡Qué rico! ¿Y qué [preparaste]?",
      "en": "Yum! And what did you make?",
      "ru": "Как вкусно! И что ты приготовил?",
      "audio": "/media/lessons/a2-u1-l1/dlg-8.mp3"
    },
    {
      "who": "Marcos",
      "es": "Una bandeja paisa. ¡Mi hermano [comió] dos platos!",
      "en": "A bandeja paisa. My brother ate two plates!",
      "ru": "Бандеху пайсу. Мой брат съел две тарелки!",
      "audio": "/media/lessons/a2-u1-l1/dlg-9.mp3"
    }
  ],
  "notice": {
    "en": "Find the 11 verbs that tell us what Lucía and Marcos did at the weekend. Tap them.",
    "ru": "Найди 11 глаголов, которые рассказывают, что Лусия и Маркос делали на выходных. Нажимай на них."
  },
  "notes": "Live lesson: books closed first. Play the audio once and ask only the gist question. Then read it in roles (student = Lucía, you = Marcos, then swap). Noticing: students call out the past verbs; write them in two columns on the shared screen, -ar and -er/-ir, without explaining yet. Chunks worth pointing out: ¿Qué tal el fin de semana?, ¡Qué bien!, ¡Qué pena!, ¡Qué rico!, ¿Y tú? ¿Qué hiciste? is a fixed question: hacer is irregular (hice, hizo), but hiciste has the normal tú ending -iste. Bandeja paisa: typical dish from Medellín."
}$json$::jsonb),
('00000000-0000-4000-8000-000000020119', '00000000-0000-4000-8000-000000002011', 3, 'present', 'discover',
 'How the past works', 6,
 $json${
  "instructions": {
    "en": "Look at the verbs from the conversation and work out the rule.",
    "ru": "Посмотри на глаголы из диалога и попробуй сам(а) вывести правило."
  },
  "examples": [
    "El sábado [trabajé] todo el día.",
    "[Desayuné] en la cama y luego [comí] con mis padres.",
    "¿Y el domingo [descansaste]?",
    "¿Qué [hiciste]?",
    "Mi hermano [comió] dos platos.",
    "El domingo [cocinamos] juntos."
  ],
  "questions": [
    {
      "q_en": "trabajar → trabajé · desayunar → desayuné. With yo, -ar verbs end in…",
      "q_ru": "trabajar → trabajé · desayunar → desayuné. С yo глаголы на -ar оканчиваются на…",
      "options": [
        "-o",
        "-é",
        "-í"
      ],
      "answer": 1,
      "why_en": "-é, with an accent. Careful: trabajo = I work (now), trabajé = I worked.",
      "why_ru": "-é, с ударением. Осторожно: trabajo — я работаю (сейчас), trabajé — я работал."
    },
    {
      "q_en": "comer → comí · salir → salí. With yo, -er and -ir verbs end in…",
      "q_ru": "comer → comí · salir → salí. С yo глаголы на -er и -ir оканчиваются на…",
      "options": [
        "-é",
        "-í",
        "-o"
      ],
      "answer": 1,
      "why_en": "-í. Good news: -er and -ir verbs share the same endings in this tense.",
      "why_ru": "-í. Хорошая новость: у глаголов на -er и -ir в этом времени одинаковые окончания."
    },
    {
      "q_en": "descansaste · preparaste · hiciste. Who are these verbs about?",
      "q_ru": "descansaste · preparaste · hiciste. О ком эти глаголы?",
      "options": [
        "yo",
        "tú",
        "él / ella"
      ],
      "answer": 1,
      "why_en": "Tú: -aste for -ar verbs, -iste for -er/-ir. No -s at the end: hiciste, not «hicistes».",
      "why_ru": "Tú: -aste у глаголов на -ar, -iste у -er/-ir. Без -s на конце: hiciste, а не «hicistes»."
    },
    {
      "q_en": "llegó · comió. Who did it?",
      "q_ru": "llegó · comió. Кто это сделал?",
      "options": [
        "yo",
        "tú",
        "él / ella"
      ],
      "answer": 2,
      "why_en": "Él / ella (and usted): -ó or -ió, stressed at the end. lle-GÓ = he arrived; LLE-go = I arrive.",
      "why_ru": "Él / ella (и usted): -ó или -ió, ударение на конце. lle-GÓ — он приехал; LLE-go — я приезжаю."
    },
    {
      "q_en": "«El domingo cocinamos juntos.» Is cocinamos present or past here?",
      "q_ru": "«El domingo cocinamos juntos.» Cocinamos здесь — настоящее или прошедшее?",
      "options": [
        "Present: we cook",
        "Past: we cooked"
      ],
      "answer": 1,
      "why_en": "Past. With nosotros, -ar and -ir verbs look the same in the present and the past. Words like el domingo or ayer tell you which.",
      "why_ru": "Прошедшее. С nosotros у глаголов на -ar и -ir формы настоящего и прошедшего совпадают. Подсказку дают слова вроде el domingo или ayer.",
      "options_ru": [
        "Настоящее: мы готовим",
        "Прошедшее: мы готовили"
      ]
    }
  ],
  "rule": {
    "en": "The preterite (pretérito indefinido) is for finished actions at a definite time: ayer, el sábado, el fin de semana pasado.\n\nStress the ending: trabajé, trabajó. Without the accent it's another tense: trabajo = I work.",
    "ru": "Pretérito indefinido — это прошедшее время для законченных действий в конкретный момент: ayer, el sábado, el fin de semana pasado.\n\nУдарение на окончании: trabajé, trabajó. Без ударения это уже другое время: trabajo — я работаю."
  },
  "table": [
    " | -ar: trabajar | -er / -ir: comer, salir",
    "yo | trabajé | comí · salí",
    "tú | trabajaste | comiste · saliste",
    "él, ella, usted | trabajó | comió · salió",
    "nosotros | trabajamos | comimos · salimos",
    "ellos, ellas, ustedes | trabajaron | comieron · salieron"
  ],
  "table_note": {
    "en": "In Spain you'll also hear vosotros: trabajasteis, comisteis.",
    "ru": "В Испании ещё говорят vosotros: trabajasteis, comisteis."
  },
  "notes": "Live lesson: let students answer each question before showing the feedback; ask them to say the forms aloud with the stress on the ending. If they got question 5 right, ask for another example: ayer hablamos / hoy hablamos. Then go straight to Practice."
}$json$::jsonb)
on conflict (id) do update set position = excluded.position, stage = excluded.stage, type = excluded.type,
  title = excluded.title, minutes = excluded.minutes, content = excluded.content, updated_at = now();
