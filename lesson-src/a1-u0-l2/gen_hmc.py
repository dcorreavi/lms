#!/usr/bin/env python3
"""A1 U0 L2 at Hey My Coffee - Sol, Calle de Tetuán 22, Madrid."""
import base64, json, os, subprocess

KEY = open(os.path.expanduser("~/.openai_key")).read().strip()
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "art")

STYLE = ("Documentary 35mm film photograph, Kodak Portra 400, natural grain, available light, candid, real adult "
         "proportions and faces, contemporary Madrid. No text, no logos, no readable signs, no watermark, no vintage filter.")

PABLO = ("PABLO, a Spanish barista of 31, light olive skin, short curly dark hair, thin round glasses, a black T-shirt "
         "and a black canvas apron.")

SHOP = ("Hey My Coffee - Sol, a small specialty coffee bar on Calle de Tetuán in Madrid: white painted brick wall, a "
        "glass pastry display with New York rolls and carrot cake, a La Marzocco espresso machine, wooden shelves with "
        "coffee bags, a blue neon sign, a wooden counter, warm morning light.")


def call(prompt, size, refs=()):
    cmd = ["curl", "-s", "--max-time", "420", "https://api.openai.com/v1/images/edits",
           "-H", "Authorization: Bearer " + KEY, "-F", "model=gpt-image-2"]
    for r in refs:
        cmd += ["-F", "image[]=@" + os.path.join(OUT, r + ".png")]
    cmd += ["--form-string", "prompt=" + prompt, "-F", "size=" + size, "-F", "quality=high", "-F", "output_format=png"]
    r = subprocess.run(cmd, capture_output=True)
    try:
        d = json.loads(r.stdout)
    except ValueError:
        raise SystemExit(repr(r.stdout[:500]))
    if "data" not in d:
        raise SystemExit(str(d)[:500])
    return base64.b64decode(d["data"][0]["b64_json"])


def generate(prompt, size):
    body = json.dumps({"model": "gpt-image-2", "prompt": prompt, "size": size, "quality": "high", "output_format": "png"})
    r = subprocess.run(["curl", "-s", "--max-time", "420", "https://api.openai.com/v1/images/generations",
                        "-H", "Authorization: Bearer " + KEY, "-H", "Content-Type: application/json", "-d", body],
                       capture_output=True)
    try:
        d = json.loads(r.stdout)
    except ValueError:
        raise SystemExit(repr(r.stdout[:500]))
    if "data" not in d:
        raise SystemExit(str(d)[:500])
    return base64.b64decode(d["data"][0]["b64_json"])


if __name__ == "__main__":
    import sys
    name = sys.argv[1]
    if name == "ref-pablo":
        p = ("A new portrait of " + PABLO + " Standing behind the counter of a Madrid specialty coffee bar, looking "
             "towards camera with a warm, relaxed expression. " + STYLE)
        open(os.path.join(OUT, "ref-pablo.png"), "wb").write(generate(p, "1024x1024"))
    elif name == "scene":
        p = ("Create a completely new scene. Use the first reference only for Elena's face, hair and rust-red coat; the "
             "second only for Marta's face and long wavy brown hair; the third only for Pablo's face, curly hair, glasses "
             "and black apron. Inside " + SHOP + " Elena and Marta stand at the counter; Pablo, the barista, is behind it. "
             "Elena gestures towards Marta as she introduces her. Marta wears a mustard scarf and black coat. A glass "
             "case of New York rolls and carrot cake, a La Marzocco machine, white brick, coffee bags on wooden shelves. "
             "No croissants, no baguettes, no text, no logos. " + STYLE)
        open(os.path.join(OUT, "hmc-scene.png"), "wb").write(
            call(p, "1536x1024", ["ref-elena", "ref-marta", "ref-pablo"]))
    print("made", name)
