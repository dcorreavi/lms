#!/usr/bin/env python3
"""A1 U0 L1 at Tiketiko Asian Bake Shop, Calle Segovia 1, Madrid."""
import base64, json, os, subprocess
from PIL import Image

KEY = open(os.path.expanduser("~/.openai_key")).read().strip()
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "art")
os.makedirs(OUT, exist_ok=True)

STYLE = ("Documentary 35mm film photograph, Kodak Portra 400, soft natural grain, available light, candid reportage feel, "
         "honest Spanish and Asian skin tones, real adult proportions and faces, contemporary Madrid. No text, no logos, "
         "no readable signs, no speech bubbles, no watermark, no vintage sepia filter.")

ELENA = ("ELENA, a Spanish woman of 29, olive skin, dark brown hair pulled back in a low ponytail, small silver hoop "
         "earrings, a rust-red wool coat over a cream turtleneck, dark trousers, a black leather shoulder bag.")
JAVIER = ("JAVIER, a Spanish baker of 34, light olive skin, short dark hair, light stubble, a white shirt with the sleeves "
          "rolled up and a black canvas apron.")

SHOP = ("Tiketiko, a small Asian bake shop on Calle Segovia in Madrid: a narrow glass door with a dark frame, warm "
        "interior, white tiled walls, a wooden counter, a glass display case full of round glossy shiopan buns, trays of "
        "small chiffon cakes, a small drinks fridge, low tables. No croissants, no baguettes, no Spanish bakery baskets.")

JOBS = {
    "tike-1": {
        "prompt": ("A new scene: " + ELENA + " arrives at the glass door of " + SHOP + " at 9:00 in the morning. She is "
                   "about to go in, one hand on the door, the window showing round golden buns. She is the same woman as "
                   "the reference; same face, hair and rust-red coat. Do not copy the reference background. " + STYLE),
        "size": "1024x1024", "refs": ["ref-elena"],
    },
    "tike-2": {
        "prompt": ("A new scene inside " + SHOP + ": " + JAVIER + " stands behind the wooden counter greeting " + ELENA
                   + ", who has just arrived. The glass case beside them is full of round glossy shiopan buns, not "
                   "croissants. Both are the same people as the two references; Javier wears a black apron. Do not copy "
                   "the reference backgrounds. " + STYLE),
        "size": "1024x1024", "refs": ["ref-elena", "ref-javier"],
    },
    "tike-3": {
        "prompt": ("A new scene inside " + SHOP + ": " + ELENA + " orders at the counter. " + JAVIER + " hands her a "
                   "small paper bag with a glossy round shiopan; on the counter there is a glass of coffee with a thick "
                   "salted cream top and a wooden board of matcha-pistachio shiopan. No croissants, no baguettes. Both "
                   "are the same people as the two references; Javier wears a black apron. Do not copy the reference "
                   "backgrounds. " + STYLE),
        "size": "1024x1024", "refs": ["ref-elena", "ref-javier"],
    },
    "tike-4": {
        "prompt": ("A new scene inside " + SHOP + ": " + ELENA + " leaves with a paper bag and a coffee, turning back to "
                   "wave goodbye to " + JAVIER + " behind the counter. Glass case of round shiopan buns, not croissants. "
                   "Both are the same people as the two references; Javier wears a black apron. Do not copy the reference "
                   "backgrounds. " + STYLE),
        "size": "1024x1024", "refs": ["ref-elena", "ref-javier"],
    },
    "scene": {
        "prompt": ("A wide new scene inside " + SHOP + ": " + ELENA + " at the wooden counter, " + JAVIER + " behind it "
                   "with a paper bag and a coffee glass, a glass case of round glossy shiopan buns, small chiffon cakes, "
                   "warm morning light. No croissants, no baguettes. Both are the same people as the two references; "
                   "Javier wears a black apron. Do not copy the reference backgrounds. " + STYLE),
        "size": "1536x1024", "refs": ["ref-elena", "ref-javier"],
    },
}


def call(prompt, size, refs):
    prompt = ("Use the first reference only for Elena's face, hair and rust-red coat; the second, when present, only for "
              "Javier's face, hair and build. Create a completely new scene; do not copy either reference background or "
              "pose. " + prompt)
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
    import sys
    for name in (sys.argv[1:] or list(JOBS)):
        job = JOBS[name]
        out = os.path.join(OUT, name + ".png")
        if os.path.exists(out):
            print("kept", out); continue
        open(out, "wb").write(call(job["prompt"], job["size"], job["refs"]))
        print("made", out, Image.open(out).size)
