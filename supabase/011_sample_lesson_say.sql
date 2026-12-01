-- A2 · What did you do at the weekend? / ¿Qué hiciste el fin de semana?: activities (say).
-- Run after the SQL files that add these types (008, 010), in Supabase: SQL Editor → New query → paste all of this → Run.
-- Running it again is safe, but it puts these activities back to this version (edits made in the editor to them are replaced).
-- Pictures and audio live in this repo, in media/lessons/a2-u1-l1/.

insert into public.activities (id, lesson_id, position, stage, type, title, minutes, content) values
('00000000-0000-4000-8000-00000002011a', '00000000-0000-4000-8000-000000002011', 1, 'rehearse', 'say',
 'Tell Marcos about your weekend', 5,
 $json${
  "instructions": {
    "en": "You're Lucía. Marcos asks about your weekend. Listen to him, then tap the microphone and say your line out loud.",
    "ru": "Ты — Лусия. Маркос спрашивает о твоих выходных. Послушай его, потом нажми на микрофон и скажи свою реплику вслух."
  },
  "student": "Lucía",
  "lines": [
    {
      "who": "Marcos",
      "es": "¡Hola, Lucía! ¿Qué hiciste el sábado?",
      "en": "Hi, Lucía! What did you do on Saturday?",
      "ru": "Привет, Лусия! Что ты делала в субботу?",
      "audio": "/media/lessons/a2-u1-l1/say-1.mp3"
    },
    {
      "who": "Lucía",
      "es": "Por la mañana [limpié] la casa y por la tarde [paseé] con mi perro.",
      "en": "In the morning I cleaned the house and in the afternoon I walked my dog.",
      "ru": "Утром я убралась дома, а днём гуляла с собакой.",
      "audio": "/media/lessons/a2-u1-l1/say-2.mp3"
    },
    {
      "who": "Marcos",
      "es": "¿Y por la noche?",
      "en": "And in the evening?",
      "ru": "А вечером?",
      "audio": "/media/lessons/a2-u1-l1/say-3.mp3"
    },
    {
      "who": "Lucía",
      "es": "[Salí] con mis amigas y [bailé] mucho.",
      "en": "I went out with my friends and danced a lot.",
      "ru": "Я ходила гулять с подругами и много танцевала.",
      "audio": "/media/lessons/a2-u1-l1/say-4.mp3"
    },
    {
      "who": "Marcos",
      "es": "¡Qué bien! ¿Y el domingo?",
      "en": "Nice! And on Sunday?",
      "ru": "Здорово! А в воскресенье?",
      "audio": "/media/lessons/a2-u1-l1/say-5.mp3"
    },
    {
      "who": "Lucía",
      "es": "[Desayuné] en la cama y [comí] con mis padres. ¿Y tú? ¿Qué [hiciste]?",
      "en": "I had breakfast in bed and had lunch with my parents. And you? What did you do?",
      "ru": "Позавтракала в постели и пообедала с родителями. А ты? Что ты делал?",
      "audio": "/media/lessons/a2-u1-l1/say-6.mp3"
    },
    {
      "who": "Marcos",
      "es": "Yo [trabajé] todo el día. ¡Uf!",
      "en": "I worked all day. Phew!",
      "ru": "Я работал весь день. Уф!",
      "audio": "/media/lessons/a2-u1-l1/say-7.mp3"
    }
  ],
  "notes": "Live lesson: model each of Lucía's lines and have the student repeat (stress on the ending: lim-PIÉ, pa-SEÉ, sa-LÍ). Then you read Marcos and the student answers without looking. Last round: the student answers about their OWN weekend with the same verbs, which leads into Produce."
}$json$::jsonb)
on conflict (id) do update set position = excluded.position, stage = excluded.stage, type = excluded.type,
  title = excluded.title, minutes = excluded.minutes, content = excluded.content, updated_at = now();
