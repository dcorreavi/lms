-- One sample lesson so the editor and the student view have something to show.
-- Run after 002_courses.sql. Running it again is safe (it won't duplicate anything).
-- Edit or delete it later in the editor.

insert into public.units (id, level_id, position, title_en, title_ru) values
  ('00000000-0000-4000-8000-000000000201', 2, 1, 'Talking about the past', 'Говорим о прошлом')
on conflict (id) do nothing;

insert into public.lessons (id, unit_id, position, title_en, title_ru, goal_en, goal_ru, published) values
  ('00000000-0000-4000-8000-000000002011', '00000000-0000-4000-8000-000000000201', 1,
   'What did you do at the weekend?', 'Что ты делал на выходных?',
   'Tell someone what you did last weekend using the preterite of regular verbs.',
   'Рассказать, что ты делал на прошлых выходных, используя прошедшее время (pretérito indefinido) правильных глаголов.',
   false)
on conflict (id) do nothing;

insert into public.activities (id, lesson_id, position, stage, type, title, minutes, content) values
-- PRESENT
('00000000-0000-4000-8000-000000020111', '00000000-0000-4000-8000-000000002011', 1, 'present', 'explain',
 'The preterite: regular verbs', 6,
 $json${
   "body": {
     "en": "We use the preterite (pretérito indefinido) for finished actions at a specific time in the past: ayer, el sábado, la semana pasada.\n\n-AR verbs (hablar): hablé, hablaste, habló, hablamos, hablasteis, hablaron\n-ER / -IR verbs (comer, salir): comí, comiste, comió, comimos, comisteis, comieron\n\nWatch the accent: hablo = I speak, habló = he/she spoke.",
     "ru": "Pretérito indefinido — это прошедшее время для законченных действий в конкретный момент: ayer, el sábado, la semana pasada.\n\nГлаголы на -AR (hablar): hablé, hablaste, habló, hablamos, hablasteis, hablaron\nГлаголы на -ER / -IR (comer, salir): comí, comiste, comió, comimos, comisteis, comieron\n\nСледи за ударением: hablo — я говорю, habló — он/она говорил(а)."
   },
   "examples": [
     {"es": "El sábado cené con mis amigos.", "en": "On Saturday I had dinner with my friends.", "ru": "В субботу я ужинал с друзьями."},
     {"es": "¿Saliste el viernes?", "en": "Did you go out on Friday?", "ru": "Ты куда-нибудь ходил в пятницу?"},
     {"es": "Mi hermana trabajó todo el domingo.", "en": "My sister worked all Sunday.", "ru": "Моя сестра работала всё воскресенье."}
   ]
 }$json$::jsonb),
-- PRACTICE
('00000000-0000-4000-8000-000000020112', '00000000-0000-4000-8000-000000002011', 2, 'practice', 'choice',
 'Pick the right form', 4,
 $json${
   "instructions": {"en": "Choose the correct verb form.", "ru": "Выбери правильную форму глагола."},
   "questions": [
     {"q": "Ayer yo ___ con mi madre por teléfono.", "options": ["hablo", "hablé", "habló"], "answer": 1},
     {"q": "El domingo nosotros ___ paella.", "options": ["comimos", "comemos", "comieron"], "answer": 0},
     {"q": "¿A qué hora ___ (tú) de casa?", "options": ["salió", "saliste", "salí"], "answer": 1}
   ]
 }$json$::jsonb),
('00000000-0000-4000-8000-000000020113', '00000000-0000-4000-8000-000000002011', 3, 'practice', 'gap',
 'Complete the weekend story', 5,
 $json${
   "instructions": {"en": "Write the verb in the preterite.", "ru": "Поставь глагол в pretérito indefinido."},
   "items": [
     {"text": "El sábado por la mañana [limpié] la casa.", "hint": "limpiar, yo"},
     {"text": "Por la tarde mis amigos y yo [paseamos] por el centro.", "hint": "pasear, nosotros"},
     {"text": "Luego [comimos] en un restaurante peruano.", "hint": "comer, nosotros"},
     {"text": "Mi novio no [salió] porque estaba cansado.", "hint": "salir, él"}
   ]
 }$json$::jsonb),
('00000000-0000-4000-8000-000000020114', '00000000-0000-4000-8000-000000002011', 4, 'practice', 'match',
 'Time expressions', 3,
 $json${
   "instructions": {"en": "Match each Spanish expression with its meaning.", "ru": "Соедини выражение с переводом."},
   "pairs": [
     {"left": "ayer", "right": "yesterday · вчера"},
     {"left": "anteayer", "right": "the day before yesterday · позавчера"},
     {"left": "el fin de semana pasado", "right": "last weekend · на прошлых выходных"},
     {"left": "anoche", "right": "last night · вчера вечером"}
   ]
 }$json$::jsonb),
-- PRODUCE
('00000000-0000-4000-8000-000000020115', '00000000-0000-4000-8000-000000002011', 5, 'produce', 'speak',
 'Your weekend', 8,
 $json${
   "prompt": "Cuéntame qué hiciste el fin de semana pasado. ¿Con quién? ¿Dónde? ¿Qué tal lo pasaste?",
   "tips": {"en": "Talk for 2–3 minutes. Use at least five verbs in the preterite and two time expressions.", "ru": "Говори 2–3 минуты. Используй минимум пять глаголов в pretérito indefinido и два выражения времени."},
   "useful": ["Lo pasé genial / fatal", "Primero…, luego…, al final…", "No hice nada especial"]
 }$json$::jsonb),
('00000000-0000-4000-8000-000000020116', '00000000-0000-4000-8000-000000002011', 6, 'produce', 'roleplay',
 'Monday morning at work', 10,
 $json${
   "situation": {"en": "It's Monday morning. A colleague asks about your weekend over coffee.", "ru": "Утро понедельника. Коллега за кофе спрашивает, как прошли твои выходные."},
   "student_role": {"en": "Tell them about two things you did and ask about their weekend.", "ru": "Расскажи о двух вещах, которые ты делал, и спроси, как прошли выходные у коллеги."},
   "teacher_role": {"en": "Ask follow-up questions (¿Y qué más? ¿Con quién?) and share your own weekend.", "ru": "Задавай уточняющие вопросы (¿Y qué más? ¿Con quién?) и расскажи о своих выходных."},
   "useful": ["¿Qué tal el finde?", "¿Y tú, qué hiciste?", "¡Qué bien! / ¡Qué pena!"]
 }$json$::jsonb)
on conflict (id) do nothing;
