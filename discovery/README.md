# Discovery listening lessons

Short, optional lessons attached to the gold **discovery** pins on the Madrid map
(Plaza Mayor, Puerta del Sol, Mercado de San Miguel). They are not part of the
course path and do not touch Supabase. A finished lesson marks the map stop as
visited and adds 10 XP, the same way a discovery visit always did.

![The listening step](preview-desktop.jpg)

![The listening step on a phone](preview-mobile.jpg)

Each lesson is one place, one guide and one short listening text:

1. **Words** — six key words with audio, then a quick meaning check.
2. **Listen** — Lucía's ~50-second tour in Spanish, with normal/slow playback and
   one gist question that appears after the audio ends.
3. **Check** — six detail questions (CCQs). After each answer the learner hears
   the exact sentence from the tour and sees its translation.
4. **Read** — the transcript with the target words highlighted, a translation
   toggle, three useful phrases, and a three-sentence gap fill.

Finishing shows the score and the +10 XP, then returns to the map.

## Files

| File | What it is |
|---|---|
| `content.json` | The editable source: guide, places, vocabulary, questions, transcripts, translations, audio paths. |
| `data.js` | Generated from `content.json` by `build.py`. Do not edit by hand. |
| `index.html` | The four-step player. It is static: it also opens by double-click from Finder. |
| `make_media.py` | Makes the pictures (OpenAI `gpt-image-2`) and the voice (ElevenLabs). |
| `build.py` | Checks the content and writes `data.js`. |
| `art/` | PNG masters from the image model, ignored by git. The site uses the `.webp` files. |

Media lives in `media/discoveries/<place-id>/`: `narration.mp3`, `p1–p3.mp3`
(the transcript paragraphs), `v1–v6.mp3` (words), `e1–e6.mp3` (the sentence a
CCQ refers to) and `ph1–ph3.mp3` (useful phrases). The guide portrait is
`media/discoveries/guide-lucia.webp`.

## Preview

```sh
cd ~/dev/lms
python3 -m http.server 8766
```

- A lesson: <http://localhost:8766/discovery/> (defaults to Plaza Mayor)
- A specific place: <http://localhost:8766/discovery/?id=puerta-del-sol>
- The map card: <http://localhost:8766/map/?discovery=plaza-mayor>

With no server, open `discovery/index.html` directly. The page detects `file://`,
shows a preview banner and does not write to the map store.

The map card opens the lesson with **Start listening**. **Walk here** is still
there for the map game, but it is no longer required. The map passes its `lms`
payload through to the lesson and back, so a student who came from the signed-in
home returns to the live map, not the standalone demo.

## Adding or changing a place

1. Copy a place object in `content.json`. Keep 6 vocabulary items, 6 CCQs and 3
   transcript paragraphs. Every audio path points inside `media/discoveries/<id>/`.
2. Make the pictures and voice:

   ```sh
   python3 discovery/make_media.py --place <id>
   ```

   Keys: `~/.openai_key` and `~/.elevenlabs_key`. Existing files are kept;
   `--redo` makes them again, `--only images|audio` limits the run.
3. Build and check:

   ```sh
   python3 discovery/build.py
   ```

   It fails on mismatched EN/RU option counts, bad answers or a gap without one
   `[answer]`, and warns about missing audio.
4. Add the map card fields (title, subtitle, quest, three words, hero image,
   minutes) to `DISCOVERY_DATA` in `map/app.js`, and (if it is a new pin) the pin
   itself in `map/data/`.
5. Bump `?v=` on `map/app.js` and `map/styles.css` in `map/index.html` so browsers
   fetch the new map.

## Voice and style

Lucía is peninsular Spanish, voiced by Eva (`RgXx32WYOGrd7gFNifSf`), the same
voice as Elena. Narration is generated at speed 0.86 for A1; words and phrases at
0.82. The player's **Slow** control adds another 0.8×. Spanish is Spain Spanish:
*el móvil, el ordenador, vosotros*; Russian uses «ты».

Pictures are documentary 35mm Madrid photographs, not drawings, with no readable
text or logos. The hero images are 1400 px wide; the guide portrait is 700 px.

## Progress

Per-place progress is in `localStorage` under `es-discovery-v1:<place-id>`
(step, answers, gap values, finished). The map's own record is
`es-map-demo-v1.visited`. Finishing writes:

```json
{ "visited": { "plaza-mayor": true }, "xp": 10 }
```

It only adds XP the first time. Because these lessons are optional, they are not
saved in Supabase and do not appear in the course lesson list or in Daniel's
progress tables.
