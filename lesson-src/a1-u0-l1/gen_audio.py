#!/usr/bin/env python3
"""Generate the A1 U0 L1 audio with the two peninsular Spanish voices."""
import json, os, subprocess, sys

KEY = open(os.path.expanduser("~/.elevenlabs_key")).read().strip()
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "media", "lessons", "a1-u0-l1")
OUT = os.path.abspath(OUT)
os.makedirs(OUT, exist_ok=True)

EVA = "RgXx32WYOGrd7gFNifSf"   # Eva Dorado, peninsular female
CIRO = "ZmOvXLYy49UISWCUznMW"  # Ciro, peninsular male

JOBS = [
    ("pic-1", "Buenos días. ¿Qué tal?", EVA, None, None),
    ("pic-2", "Buenos días. ¿Cómo está usted?", EVA, None, None),
    ("pic-3", "Buenas tardes. ¿Qué tal?", EVA, None, None),
    ("pic-4", "Hola. ¿Cómo estás?", EVA, None, None),
    ("pic-5", "Buenas noches. Hasta luego.", EVA, None, None),
    ("pic-6", "Buenas noches. Hasta mañana.", EVA, None, None),
    ("dlg-1", "¡Buenos días! ¿Qué tal?", CIRO, None, "Buenos días. Muy bien, gracias. ¿Y usted?"),
    ("dlg-2", "Buenos días. Muy bien, gracias. ¿Y usted?", EVA, "¡Buenos días! ¿Qué tal?", "Bien, gracias. ¿Un café con leche?"),
    ("dlg-3", "Bien, gracias. ¿Un café con leche?", CIRO, "Buenos días. Muy bien, gracias. ¿Y usted?", "Sí, por favor. Y un croissant."),
    ("dlg-4", "Sí, por favor. Y un croissant.", EVA, "Bien, gracias. ¿Un café con leche?", "Marchando."),
    ("dlg-5", "Marchando.", CIRO, "Sí, por favor. Y un croissant.", "Gracias. ¡Hasta luego!"),
    ("dlg-6", "Gracias. ¡Hasta luego!", EVA, "Marchando.", "¡Adiós! Buen día."),
    ("dlg-7", "¡Adiós! Buen día.", CIRO, "Gracias. ¡Hasta luego!", None),
]


def speak(text, voice, out, previous=None, nxt=None):
    body = {"text": text, "model_id": "eleven_v4", "language_code": "es",
            "voice_settings": {"stability": 0.5, "similarity_boost": 0.8, "style": 0.0, "speed": 0.92}}
    if previous: body["previous_text"] = previous
    if nxt: body["next_text"] = nxt
    r = subprocess.run(["curl", "-s", "--max-time", "120", "-o", out + ".part", "-w", "%{http_code}", "-X", "POST",
                        f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_96",
                        "-H", "xi-api-key: " + KEY, "-H", "Content-Type: application/json", "-d", json.dumps(body)],
                       capture_output=True, text=True)
    if r.stdout == "200":
        os.replace(out + ".part", out)
        return True
    msg = open(out + ".part", errors="replace").read()[:300]
    os.remove(out + ".part")
    print("FAIL", os.path.basename(out), r.stdout, msg)
    return False


if __name__ == "__main__":
    which = sys.argv[1:]
    for name, text, voice, prev, nxt in JOBS:
        if which and name not in which:
            continue
        out = os.path.join(OUT, name + ".mp3")
        if os.path.exists(out) and not which:
            print("kept", name); continue
        print("voice", name, len(text), "chars")
        speak(text, voice, out, prev, nxt)
    print("done", OUT)
