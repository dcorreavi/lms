# Bilbao · A1 · Unit 0 · Lesson 1 — Un bollo, por favor

**Course:** Bilbao (see `curriculum/bilbao-a1-a2.md`, code `a1-u0-l1`) · **Level:** A1 (first lesson) · **Time:** 50 min live; 38 min self-study (no Produce)
**Goal:** At Arrese on Gran Vía, greet the shop assistant, order a bollo de mantequilla and a carolina with un/una and por favor, then say thank you and goodbye.
**Mission:** Elena goes to Arrese to buy breakfast: a bollo de mantequilla, and a carolina for her colleague.
**Entry point:** a compact vocabulary prep (four small noun cards), then the dialogue. The vocabulary is essential for the order, so it comes first — but it is a short noun-matching step, not a story montage.

**Setting:** Pastelería Arrese, Gran Vía 24, Bilbao, a pastry shop open since 1852. Its butter buns are baked every morning in two sizes, normal and mini; it also sells carolinas, palmeras, pastel de arroz and its well-known truffles. Iker, the shop assistant, is a fictional character, not a real member of staff.
Checked 8 December 2026: [Turismo Euskadi](https://www.euskadi.eus/en/restaurants/pasteleria-arrese-patisserie/aa30-12375/en/), [Guía Repsol](https://www.guiarepsol.com/es/comer/nuestros-favoritos/pastelerias-de-bilbao/), [Deia / El Comidista](https://www.deia.eus/gastronomia/2025/09/23/el-comidista-recorre-bilbao-busca-mejor-bollo-de-mantequilla-10117610.html).

## Target language

| Function | Chunks |
|---|---|
| Greet | Hola · Hola, buenos días |
| Order with un / una | Un bollo de mantequilla · Una carolina · Un pastel de arroz · Una palmera |
| Be polite | por favor · gracias · de nada |
| Answer the shop assistant | ¿Normal o mini? — Normal · ¿Algo más? — No, nada más |
| Say goodbye | Adiós · Hasta luego · ¡Agur! (Basque) |

**Grammar:** un / una: masculine and feminine nouns (-o → un, -a → una; other endings learned with the word).
**Pronunciation:** silent h (hola / ola); ll ≈ y in Spain (bollo / bolo); ñ (una / uña); tapped r vs rolled rr (pero / perro).
**Russian-speaker trap:** gender doesn't carry over (булочка is feminine, but un bollo is masculine); don't reduce the unstressed o in bollo.
**English-speaker trap:** silent h; tap the r in carolina and por favor like the tt in American "butter".
**Bilbao touch:** kaixo, agur and eskerrik asko, as a note on the rule card. Lesson 5 of the unit teaches them properly.

## 50-minute run sheet

| Min | Stage | What happens |
|---|---|---|
| 0–3 | Present: vocabulary | Four small pastry cards: tap, listen to the name, repeat. Then check yourself: hear the name, tap the pastry. |
| 3–9 | Present: dialogue | Play once, gist question. Read in roles (student = Elena, you = Iker). No inline notice task here. |
| 9–12 | Present: highlight | Separate 3-line excerpt exercise: find the 6 key phrases. The counter sits below the three excerpts, still visible without scrolling. |
| 12–16 | Present: rule | un / una table; two oral checks; the Basque note. |
| 16–19 | Present: sound check | Side-by-side pairs: hola/ola, bollo/bolo, una/uña, pero/perro. |
| 19–29 | Practice | Choice (5), gap (5), two 3-pair matches. |
| 29–36 | Say it | Elena's four lines: listen, repeat, then from memory. |
| 36–41 | Produce: speak | At Arrese: greet, order two things, thank, goodbye. |
| 41–50 | Produce: roleplay | Iker asks ¿Normal o mini? and ¿Algo más?; run it twice with different pastries. |

## Answer keys

**Gist:** A butter bun and a carolina. **Highlight:** Hola · Un bollo de mantequilla · por favor · una carolina · por favor · Gracias.
**Choice:** 1 Un bollo de mantequilla, por favor · 2 Una carolina, por favor · 3 ¡Hola, buenos días! · 4 No, nada más. Gracias · 5 un pastel de arroz.
**Gap:** Hola · Un · una · favor · Gracias.
**Match 1:** Hola = hello; Por favor = please; Gracias = thank you. **Match 2:** ¿Algo más? = anything else?; Nada más = nothing else; ¡Agur! = bye (Basque).

## Files

- `lesson.json`: the source for all twelve activities.
- `preview.html`: the full lesson in the real player, served from the repo root (`/lesson-src/bilbao-a1-u0-l1/preview.html`). Add `?as=self_study` for the self-study flow and `?lang=ru` for Russian.
- `preview-standalone.html`: the same with the media built in, so it opens with a double click. It's not committed (too big); rebuild it with `python3 build_preview.py`.
- `gen_sound.py`: makes the sound-check audio. Pictures and dialogue audio come from the present-activities skill's `make_media.py`.
- `to_lesson_sql.py`: builds `../../supabase/020_bilbao_a1_u0_l1.sql`.
- `../../media/lessons/bilbao-a1-u0-l1/`: 4 picture cards and 1 dialogue scene; audio for the cards, dialogue, Say it and sound check.

## Run it

Only after the city split (`019_units_city.sql`) is in place: run `supabase/020_bilbao_a1_u0_l1.sql` in Supabase. It creates the Bilbao Unit 0 and this lesson **unpublished**, so no student sees it until Daniel publishes it in the editor. Running it again is safe: it doesn't change the published switch.
