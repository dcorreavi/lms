#!/usr/bin/env python3
"""Lesson JSON -> one SQL file that creates the Bilbao A1 Unit 0, this lesson (unpublished) and its activities."""
import json, sys

SRC, OUT = sys.argv[1], sys.argv[2]
L = json.load(open(SRC))
les = L["lesson"]


def clean(x):
    if isinstance(x, dict):
        return {k: clean(v) for k, v in x.items() if not k.startswith("_")}
    if isinstance(x, list):
        return [clean(v) for v in x]
    return x


def q(s):
    return "'" + str(s).replace("'", "''") + "'"


rows = []
for a in L["activities"]:
    body = json.dumps(clean(a["content"]), ensure_ascii=False, indent=2)
    assert "$json$" not in body
    rows.append(
        f"({q(a['id'])}, {q(les['lesson_id'])}, {a['position']}, {q(a['stage'])}, {q(a['type'])},\n"
        f" {q(a['title'])}, {a.get('minutes') or 'null'},\n $json${body}$json$::jsonb)"
    )

replaces = les.get("replaces") or []
delete_sql = ("delete from public.activities where id in (" + ", ".join(q(x) for x in replaces) + ");") if replaces else "-- (none)"

sql = f"""-- Bilbao · A1 · Unit 0 · Lesson 2 — {les['title']} / {les['title_en']}
-- Creates the Bilbao A1 Unit 0 ("Hola, Bilbao"), the lesson row (not published yet) and the {len(rows)} activities.
-- Run after 008_present_activity_types.sql, 010_speaking_practice.sql and 019_units_city.sql
-- (the city split: Bilbao units only show to students who picked Bilbao). Don't run it before 019.
-- Safe to run again: it updates this unit, lesson and activities to this version.
-- Pictures and audio live in media/lessons/{les['slug']}/.

-- ---------- Bilbao Unit 0 ----------
insert into public.units (id, level_id, position, title_en, title_ru, city) values
  ({q(les['unit_id'])}, 1, 0, 'Hello, Bilbao', 'Привет, Бильбао', 'Bilbao')
on conflict (id) do update set
  city = excluded.city,
  level_id = excluded.level_id,
  position = excluded.position,
  title_en = excluded.title_en,
  title_ru = excluded.title_ru;

-- ---------- Lesson 1 ----------
insert into public.lessons (id, unit_id, position, title_en, title_ru, goal_en, goal_ru, published, is_free) values
  ({q(les['lesson_id'])}, {q(les['unit_id'])}, 2,
   {q(les['title_en'])}, {q(les['title_ru'])},
   {q(les['goal_en'])}, {q(les['goal_ru'])},
   false, {str(bool(les.get('is_free'))).lower()})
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
{delete_sql}
-- ---------- Activities ----------
insert into public.activities (id, lesson_id, position, stage, type, title, minutes, content) values
{','.join(rows)}
on conflict (id) do update set
  position = excluded.position,
  stage = excluded.stage,
  type = excluded.type,
  title = excluded.title,
  minutes = excluded.minutes,
  content = excluded.content,
  updated_at = now();
"""
open(OUT, "w").write(sql)
print("wrote", OUT, len(sql), "chars")
