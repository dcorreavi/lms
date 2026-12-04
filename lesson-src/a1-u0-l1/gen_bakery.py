#!/usr/bin/env python3
"""One standalone bakery mission for A1 U0 L1: Elena buys coffee and a croissant."""
import base64, json, os, subprocess
from PIL import Image

KEY = open(os.path.expanduser("~/.openai_key")).read().strip()
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "art")
os.makedirs(OUT, exist_ok=True)

STYLE = ("Documentary 35mm film photograph, Kodak Portra 400, soft natural grain, available light, candid reportage feel, "
         "honest Spanish skin tones, real adult proportions and faces, contemporary Madrid. No text, no logos, no readable "
         "signs, no speech bubbles, no watermark, no vintage sepia filter.")

ELENA = ("ELENA, a Spanish woman of 29, olive skin, dark brown hair pulled back in a low ponytail, small silver hoop "
         "earrings, a rust-red wool coat over a cream turtleneck, dark trousers, a black leather shoulder bag.")
JAVIER = ("JAVIER, a Spanish baker of 34, light olive skin, short dark hair, light stubble, a white shirt with the sleeves "
          "rolled up and a dark green canvas apron.")

JOBS = {
    "bakery-1": {
        "prompt": ("A new scene: " + ELENA + " arrives at the open door of a traditional Madrid bakery at 8:30 in the "
                   "morning, one hand on the door, about to go in. Through the window: wicker baskets of barras, trays of "
                   "croissants and magdalenas, warm interior light. She is the same woman as the reference: same face, "
                   "hair and rust-red coat. Do not copy the reference background. " + STYLE),
        "size": "1024x1024", "refs": ["ref-elena"],
    },
    "bakery-3": {
        "prompt": ("A new scene: inside the bakery, " + ELENA + " stands at the wooden counter and " + JAVIER +
                   " hands her a small paper bag with a croissant; a cup of coffee with milk is on the counter. Warm "
                   "small bakery, bread shelves, brass scales, morning light. Both are the same people as the two "
                   "reference images; do not copy the reference backgrounds. " + STYLE),
        "size": "1024x1024", "refs": ["ref-elena", "pic-1"],
    },
    "bakery-4": {
        "prompt": ("A new scene: " + ELENA + " is leaving the bakery with a paper bag and a coffee cup, turning back to "
                   "wave goodbye to " + JAVIER + " behind the counter. Warm small bakery, bread shelves, morning light. "
                   "Both are the same people as the two reference images; do not copy the reference backgrounds. " + STYLE),
        "size": "1024x1024", "refs": ["ref-elena", "pic-1"],
    },
    "scene": {
        "prompt": ("A wide new scene inside a traditional Madrid bakery at 8:30 in the morning: " + ELENA + " at the "
                   "wooden counter, " + JAVIER + " behind it with a paper bag and a coffee cup, bread baskets, trays of "
                   "croissants, brass scales, warm morning light. Both are the same people as the two reference images; "
                   "do not copy the reference backgrounds. " + STYLE),
        "size": "1536x1024", "refs": ["ref-elena", "pic-1"],
    },
}


def call(prompt, size, refs):
    prompt = ("Use the first reference image for Elena's face, hair and rust-red coat, and the second (when present) for "
              "Javier's face, hair and green apron. Create a completely new scene; do not copy either reference background "
              "or pose. " + prompt)
    cmd = ["curl", "-s", "--max-time", "420", "https://api.openai.com/v1/images/edits",
           "-H", "Authorization: Bearer " + KEY, "-F", "model=gpt-image-2"]
    for r in refs:
        cmd += ["-F", "image[]=@" + os.path.join(OUT, r + ".png")]
    cmd += ["--form-string", "prompt=" + prompt, "-F", "size=" + size, "-F", "quality=high", "-F", "output_format=png"]
    r = subprocess.run(cmd, capture_output=True)
    try:
        d = json.loads(r.stdout)
    except ValueError:
        raise SystemExit(f"bad response: {r.stdout[:400]!r}")
    if "data" not in d:
        raise SystemExit(str(d)[:500])
    return base64.b64decode(d["data"][0]["b64_json"])


if __name__ == "__main__":
    for name, job in JOBS.items():
        out = os.path.join(OUT, name + ".png")
        if os.path.exists(out):
            print("kept", out); continue
        open(out, "wb").write(call(job["prompt"], job["size"], job["refs"]))
        print("made", out, Image.open(out).size)
