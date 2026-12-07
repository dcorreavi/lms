#!/usr/bin/env python3
"""Turn discovery/content.json into data.js and check the lesson content.

  python3 discovery/build.py

Content stays in content.json. The page loads data.js, so it also opens by double-click
from Finder (the media paths are relative to /discovery/).
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
SRC = os.path.join(HERE, "content.json")
OUT = os.path.join(HERE, "data.js")


def rel(path):
    """Absolute site paths become relative from /discovery/ so file:// previews work."""
    return "../" + path[1:] if isinstance(path, str) and path.startswith("/") else path


def walk_paths(node):
    if isinstance(node, dict):
        return {k: (rel(v) if k in ("audio", "img", "hero") else walk_paths(v)) for k, v in node.items()}
    if isinstance(node, list):
        return [walk_paths(v) for v in node]
    return node


def check(place):
    errors, warnings = [], []
    for key in ("id", "title", "subtitle", "hero", "quest", "intro", "vocab", "gist", "ccqs", "paragraphs", "phrases", "gap"):
        if key not in place:
            errors.append(f"{place.get('id', '?')}: missing {key}")
    if errors:
        return errors, warnings

    n = len(place["vocab"])
    if n < 4:
        errors.append(f"{place['id']}: needs at least 4 vocabulary words")
    for v in place["vocab"]:
        if not all(v.get(k) for k in ("es", "en", "ru", "audio", "forms")):
            errors.append(f"{place['id']}: vocabulary item incomplete: {v}")
        if not os.path.exists(os.path.join(ROOT, rel(v["audio"]).lstrip("./"))):
            warnings.append(f"{place['id']}: missing audio {v['audio']}")

    for q, name in ((place["gist"], "gist"),):
        for lang in ("en", "ru"):
            if len(q["options"][lang]) != len(q["options"]["en"]):
                errors.append(f"{place['id']}: {name} options differ between EN and RU")
        if not 0 <= q["answer"] < len(q["options"]["en"]):
            errors.append(f"{place['id']}: {name} answer out of range")
    if len(place["ccqs"]) < 4:
        errors.append(f"{place['id']}: needs at least 4 CCQs")
    for i, q in enumerate(place["ccqs"], 1):
        for lang in ("en", "ru"):
            if len(q["options"][lang]) != len(q["options"]["en"]):
                errors.append(f"{place['id']}: CCQ {i} options differ between EN and RU")
        if not 0 <= q["answer"] < len(q["options"]["en"]):
            errors.append(f"{place['id']}: CCQ {i} answer out of range")
        if not all(q["evidence"].get(k) for k in ("es", "en", "ru", "audio")):
            errors.append(f"{place['id']}: CCQ {i} evidence incomplete")
        elif not os.path.exists(os.path.join(ROOT, rel(q["evidence"]["audio"]).lstrip("./"))):
            warnings.append(f"{place['id']}: missing audio {q['evidence']['audio']}")

    transcript = " ".join(p["es"] for p in place["paragraphs"])
    for i, q in enumerate(place["ccqs"], 1):
        if q["evidence"]["es"] not in transcript:
            errors.append(f"{place['id']}: CCQ {i} evidence is not an exact sentence in the transcript")

    for i, p in enumerate(place["paragraphs"], 1):
        if not all(p.get(k) for k in ("es", "en", "ru", "audio")):
            errors.append(f"{place['id']}: paragraph {i} incomplete")
        elif not os.path.exists(os.path.join(ROOT, rel(p["audio"]).lstrip("./"))):
            warnings.append(f"{place['id']}: missing audio {p['audio']}")

    for i, p in enumerate(place["phrases"], 1):
        if not all(p.get(k) for k in ("es", "en", "ru", "audio")):
            errors.append(f"{place['id']}: phrase {i} incomplete")
        elif not os.path.exists(os.path.join(ROOT, rel(p["audio"]).lstrip("./"))):
            warnings.append(f"{place['id']}: missing audio {p['audio']}")

    for i, g in enumerate(place["gap"], 1):
        if g["text"].count("[") != 1 or g["text"].count("]") != 1:
            errors.append(f"{place['id']}: gap {i} needs exactly one [answer]")

    narration = f"/media/discoveries/{place['id']}/narration.mp3"
    if not os.path.exists(os.path.join(ROOT, rel(narration).lstrip("./"))):
        warnings.append(f"{place['id']}: missing narration {narration}")
    return errors, warnings


def main():
    content = json.load(open(SRC, encoding="utf-8"))
    errors, warnings = [], []
    ids = set()
    for place in content["places"]:
        if place["id"] in ids:
            errors.append(f"duplicate id {place['id']}")
        ids.add(place["id"])
        e, w = check(place)
        errors += e
        warnings += w
        place["audio"] = f"/media/discoveries/{place['id']}/narration.mp3"
    if not os.path.exists(os.path.join(ROOT, rel(content["guide"]["img"]).lstrip("./"))):
        warnings.append(f"missing guide portrait {content['guide']['img']}")

    for w in warnings:
        print("warning:", w)
    if errors:
        for e in errors:
            print("error:", e)
        sys.exit(1)

    data = walk_paths(content)
    js = ("/* Generated from content.json by build.py. Do not edit this file by hand. */\n"
          "window.DISCOVERY = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n")
    open(OUT, "w", encoding="utf-8").write(js)
    print(f"wrote {os.path.relpath(OUT, ROOT)} · {len(data['places'])} places · {len(content['places'][0]['vocab'])} words each")


if __name__ == "__main__":
    main()
