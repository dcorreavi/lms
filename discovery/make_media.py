#!/usr/bin/env python3
"""Generate the pictures and voice audio for the Discovery listening lessons.

  python3 discovery/make_media.py --only images
  python3 discovery/make_media.py --only audio
  python3 discovery/make_media.py --place plaza-mayor --redo

Pictures: OpenAI gpt-image-2, documentary Madrid style, saved as .webp in media/discoveries/.
Audio: ElevenLabs (Lucía = Eva, peninsular Spanish), narration at 0.86, words and phrases at 0.82.
Keys: ~/.openai_key and ~/.elevenlabs_key. Existing files are kept unless --redo is passed.
"""
import argparse
import base64
import json
import os
import shutil
import subprocess
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
MEDIA = os.path.join(ROOT, "media", "discoveries")
ART = os.path.join(HERE, "art")
STYLE = ("Documentary 35mm film photograph, Kodak Portra 400, natural grain, available light, candid editorial "
         "travel photography, real adult proportions and faces, contemporary Madrid. Balanced colour temperature, "
         "no overall yellow, orange, beige or sepia tint. No readable signs, no text, no letters, no logos, "
         "no watermark, no vintage filter.")


def key(name):
    return open(os.path.expanduser(f"~/.{name}_key")).read().strip()


def post_json(url, headers, body, timeout=420):
    r = subprocess.run(["curl", "-s", "--max-time", str(timeout), url, *headers, "-d", json.dumps(body)],
                       capture_output=True)
    try:
        return json.loads(r.stdout)
    except ValueError:
        raise SystemExit(f"API returned non-JSON: {r.stdout[:400]!r}")


def image(prompt, out_png, size="1536x1024", tries=2):
    k = key("openai")
    for attempt in range(1, tries + 1):
        data = post_json("https://api.openai.com/v1/images/generations",
                         ["-H", "Authorization: Bearer " + k, "-H", "Content-Type: application/json"],
                         {"model": "gpt-image-2", "prompt": prompt, "size": size, "quality": "high",
                          "output_format": "png"})
        if "data" in data:
            open(out_png, "wb").write(base64.b64decode(data["data"][0]["b64_json"]))
            return
        print(f"  attempt {attempt} failed: {str(data)[:300]}")
        time.sleep(4)
    raise SystemExit(f"Could not make {os.path.basename(out_png)}")


def to_webp(png, webp, width):
    subprocess.run(["cwebp", "-quiet", "-q", "82", "-resize", str(width), "0", png, "-o", webp], check=True)


def make_images(only_place=None, redo=False):
    os.makedirs(ART, exist_ok=True)
    jobs = [
        ("guide-lucia", "portrait",
         "A portrait of Lucía, a Spanish city guide of 34: olive skin, dark wavy shoulder-length hair, a warm "
         "closed-mouth smile, a camel wool coat, a cream scarf and small gold earrings. She stands in the arcades "
         "of Plaza Mayor in Madrid in soft morning light, holding a small notebook, looking at the camera. "
         + STYLE, "1024x1024", 700),
        ("plaza-mayor/hero", "hero",
         "Plaza Mayor in Madrid at soft early morning light. A wide view of the ochre and red facades, the Casa de "
         "la Panadería with its painted frescoes, the equestrian statue of Philip III in the centre, wet cobblestones "
         "after rain, a few distant people walking and café tables under the arches. " + STYLE, "1536x1024", 1400),
        ("puerta-del-sol/hero", "hero",
         "Puerta del Sol in Madrid at dusk after light rain. The white Casa de Correos with its clock tower, a large "
         "old illuminated sign on a rooftop, the kilometre zero plaque in the foreground on the pavement, people with "
         "umbrellas, reflections on the wet stone and warm shop lights. " + STYLE, "1536x1024", 1400),
        ("mercado-san-miguel/hero", "hero",
         "Inside Mercado de San Miguel in Madrid: a Victorian iron and glass market hall with warm hanging lights, "
         "tapas stalls with jamón, olives, cheese and seafood, a few adult customers and vendors, animated evening "
         "atmosphere. " + STYLE, "1536x1024", 1400),
    ]
    for rel, kind, prompt, size, width in jobs:
        if only_place and not rel.startswith(only_place):
            continue
        webp = os.path.join(MEDIA, rel + ".webp")
        if os.path.exists(webp) and not redo:
            print("kept", os.path.basename(webp))
            continue
        os.makedirs(os.path.dirname(webp), exist_ok=True)
        png = os.path.join(ART, rel.replace("/", "-") + ".png")
        print("image", rel, size)
        image(prompt, png, size)
        to_webp(png, webp, width)
        print("  ->", os.path.relpath(webp, ROOT), f"{os.path.getsize(webp) // 1024} KB")


def speak(text, voice, out, speed, previous=None):
    k = key("elevenlabs")
    body = {"text": text, "model_id": "eleven_v4", "language_code": "es",
            "voice_settings": {"stability": 0.52, "similarity_boost": 0.82, "style": 0.0, "speed": speed}}
    if previous:
        body["previous_text"] = previous
    for attempt in range(1, 3):
        r = subprocess.run(["curl", "-s", "--max-time", "120", "-o", out + ".part", "-w", "%{http_code}", "-X", "POST",
                            f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_96",
                            "-H", "xi-api-key: " + k, "-H", "Content-Type: application/json",
                            "-d", json.dumps(body)], capture_output=True, text=True)
        if r.stdout == "200" and os.path.getsize(out + ".part") > 2000:
            os.replace(out + ".part", out)
            return
        msg = open(out + ".part", errors="replace").read()[:300] if os.path.exists(out + ".part") else ""
        if os.path.exists(out + ".part"):
            os.remove(out + ".part")
        print(f"  attempt {attempt} failed (HTTP {r.stdout}): {msg}")
        time.sleep(3)
    raise SystemExit(f"ElevenLabs could not make {os.path.basename(out)}")


def make_audio(only_place=None, redo=False):
    content = json.load(open(os.path.join(HERE, "content.json")))
    voice = content["guide"]["voice"]
    for place in content["places"]:
        if only_place and place["id"] != only_place:
            continue
        folder = os.path.join(MEDIA, place["id"])
        os.makedirs(folder, exist_ok=True)
        paragraphs = place["paragraphs"]
        jobs = [("narration", "\n\n".join(p["es"] for p in paragraphs), 0.86, None)]
        for i, p in enumerate(paragraphs, 1):
            prev = paragraphs[i - 2]["es"] if i > 1 else None
            jobs.append((f"p{i}", p["es"], 0.86, prev))
        for i, v in enumerate(place["vocab"], 1):
            jobs.append((f"v{i}", v["es"], 0.82, None))
        for i, q in enumerate(place["ccqs"], 1):
            jobs.append((f"e{i}", q["evidence"]["es"], 0.9, None))
        for i, p in enumerate(place["phrases"], 1):
            jobs.append((f"ph{i}", p["es"], 0.82, None))
        for name, text, speed, prev in jobs:
            out = os.path.join(folder, name + ".mp3")
            if os.path.exists(out) and not redo:
                print("kept", place["id"], name)
                continue
            print("voice", place["id"], name, len(text), "chars")
            speak(text, voice, out, speed, prev)
        print("audio done", place["id"])


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", choices=["images", "audio"])
    ap.add_argument("--place")
    ap.add_argument("--redo", action="store_true")
    a = ap.parse_args()
    if a.only in (None, "images"):
        make_images(a.place, a.redo)
    if a.only in (None, "audio"):
        make_audio(a.place, a.redo)
