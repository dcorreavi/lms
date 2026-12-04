#!/usr/bin/env python3
"""Generate the A1 · Unit 0 · Lesson 1 picture set in the approved documentary-Spain direction."""
import base64, json, os, subprocess, sys
from PIL import Image

KEY = open(os.path.expanduser("~/.openai_key")).read().strip()
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "art")
os.makedirs(OUT, exist_ok=True)

STYLE = (
    "Documentary 35mm film photograph, Kodak Portra 400, soft natural grain, available light, candid reportage feel, "
    "honest Spanish skin tones, real adult proportions and faces, contemporary Madrid. No text, no logos, no readable "
    "signs, no speech bubbles, no watermark, no vintage sepia filter."
)

ELENA = (
    "ELENA, a Spanish woman of 29, olive skin, dark brown hair pulled back in a low ponytail, small silver hoop "
    "earrings, a rust-red wool coat over a cream turtleneck, dark trousers, a black leather shoulder bag."
)
JAVIER = (
    "JAVIER, a Spanish man of 34, light olive skin, short dark hair, light stubble, a white shirt with the sleeves "
    "rolled up and a dark green canvas apron."
)
CARMEN = (
    "CARMEN, a Spanish baker of 62, grey hair in a low bun, warm lined face, a white apron over a blue cardigan."
)
PABLO = (
    "PABLO, a Spanish colleague of 31, short curly dark hair, thin round glasses, a navy blue jumper over a white shirt."
)
MARTA = (
    "MARTA, a Spanish friend of 28, long wavy brown hair, a mustard-yellow scarf, a black wool coat, small gold hoops."
)
ANA = (
    "SEÑORA ANA, a Spanish neighbour of 72, short grey hair, a burgundy cardigan, a printed blouse, a calm warm smile."
)

JOBS = {
    "ref-elena": {
        "prompt": (
            "A natural portrait of " + ELENA + " standing at the doorway of a traditional Madrid café in the morning, "
            "looking towards the camera with a calm, warm, open expression, upper body and hands visible, the café "
            "interior softly out of focus behind her. " + STYLE
        ),
        "size": "1024x1024",
        "ref": None,
    },
    "pic-1": {
        "prompt": (
            "A new scene: " + ELENA + " stands at the marble counter of a small traditional Madrid café on a weekday "
            "morning, greeting " + JAVIER + " with a warm smile. He looks up from the brass espresso machine. A glass "
            "case with croissants and a slice of tortilla, white tiled walls, morning light through the window, a few "
            "blurred regulars. She is the same woman as the reference: same face, same hair, same rust-red coat. "
            "Do not copy the reference pose or background; build the new café scene. " + STYLE
        ),
        "size": "1024x1024",
        "ref": "ref-elena",
    },
    "pic-2": {
        "prompt": (
            "A new scene: " + ELENA + " stands at the wooden counter of a real Madrid panadería in the morning, "
            "greeting " + CARMEN + " politely. Wicker baskets of barras and baguettes, trays of magdalenas and "
            "ensaimadas, a warm small shop with white tiles and brass scales. Elena is the same woman as the reference: "
            "same face, same hair, same rust-red coat. Do not copy the reference pose or background. " + STYLE
        ),
        "size": "1024x1024",
        "ref": "ref-elena",
    },
    "pic-3": {
        "prompt": (
            "A new scene: " + ELENA + " arrives at a contemporary Madrid office in the afternoon and greets " + PABLO
            + " by his desk. Glass meeting room, laptops, plants, low afternoon sun, Madrid rooftops through the "
            "window. Elena is the same woman as the reference: same face, same hair, same rust-red coat. Do not copy the "
            "reference pose or background. " + STYLE
        ),
        "size": "1024x1024",
        "ref": "ref-elena",
    },
    "pic-4": {
        "prompt": (
            "A new scene: " + ELENA + " meets " + MARTA + " on the platform of a Madrid metro station in the early "
            "evening. White and blue tiled walls, a train arriving, warm platform light, a few blurred commuters. Elena "
            "is the same woman as the reference: same face, same hair, same rust-red coat. Do not copy the reference "
            "pose or background. " + STYLE
        ),
        "size": "1024x1024",
        "ref": "ref-elena",
    },
    "pic-5": {
        "prompt": (
            "A new scene: " + ELENA + " and " + MARTA + " say goodbye on a path in El Retiro park in Madrid at night, "
            "under a warm streetlight, trees and the city glow behind them, both smiling, Marta raising a hand in a "
            "friendly wave. Elena is the same woman as the reference: same face, same hair, same rust-red coat. Do not "
            "copy the reference pose or background. " + STYLE
        ),
        "size": "1024x1024",
        "refs": ["ref-elena", "pic-4"],
    },
    "pic-6": {
        "prompt": (
            "A new scene: " + ELENA + " says goodbye to " + ANA + " inside a large contemporary Spanish supermarket "
            "at night, beside a checkout lane with a conveyor belt, a card reader and green shelving. Packaged food, "
            "fresh produce, bright overhead fluorescent light, a few blurred shoppers; no logos or readable signs. "
            "Elena is the same woman as the reference: same face, same hair, same rust-red coat. Do not copy the "
            "reference pose or background. " + STYLE
        ),
        "size": "1024x1024",
        "ref": "ref-elena",
    },
    "scene": {
        "prompt": (
            "A new wide scene: " + ELENA + " and " + JAVIER + " talk at the marble counter of a small traditional "
            "Madrid café on a weekday morning. She has just arrived; he is behind the counter with the brass espresso "
            "machine, a glass case of croissants and tortilla, white tiled walls, morning light. Both are the same "
            "people as in the reference (Elena: same face, hair and rust-red coat). Do not copy the reference pose or "
            "background. " + STYLE
        ),
        "size": "1536x1024",
        "ref": "ref-elena",
    },
}


def call(prompt, size, ref_paths=None):
    if ref_paths:
        if len(ref_paths) == 1:
            prompt = ("Use the reference image only for Elena's face, hair and rust-red coat. Create a completely new scene; "
                      "do not copy the reference background or pose. " + prompt)
        else:
            prompt = ("Use the first reference image for Elena's face, hair and rust-red coat, and the second for Marta's "
                      "face, hair and black coat. Create a completely new scene; do not copy either reference background "
                      "or pose. " + prompt)
        cmd = ["curl", "-s", "--max-time", "420", "https://api.openai.com/v1/images/edits",
               "-H", "Authorization: Bearer " + KEY,
               "-F", "model=gpt-image-2"]
        for rp in ref_paths:
            cmd += ["-F", "image[]=@" + rp]
        cmd += ["--form-string", "prompt=" + prompt,
                "-F", "size=" + size, "-F", "quality=high", "-F", "output_format=png"]
        r = subprocess.run(cmd, capture_output=True)
    else:
        body = json.dumps({"model": "gpt-image-2", "prompt": prompt, "size": size, "quality": "high", "output_format": "png"})
        r = subprocess.run(["curl", "-s", "--max-time", "420", "https://api.openai.com/v1/images/generations",
                            "-H", "Authorization: Bearer " + KEY, "-H", "Content-Type: application/json", "-d", "@-"],
                           input=body.encode(), capture_output=True)
    try:
        d = json.loads(r.stdout)
    except ValueError:
        raise SystemExit(f"bad response: {r.stdout[:400]!r}")
    if "data" not in d:
        raise SystemExit(str(d)[:500])
    return base64.b64decode(d["data"][0]["b64_json"])


def main():
    which = sys.argv[1:] or list(JOBS)
    ref_path = None
    for name in which:
        job = JOBS[name]
        out = os.path.join(OUT, name + ".png")
        if os.path.exists(out) and name not in ("ref-elena",):
            print("kept", out); continue
        if name != "ref-elena" and not os.path.exists(os.path.join(OUT, "ref-elena.png")):
            raise SystemExit("make ref-elena first")
        refs = job.get("refs") or ([job["ref"]] if job.get("ref") else [])
        ref_paths = [os.path.join(OUT, r + ".png") for r in refs]
        data = call(job["prompt"], job["size"], ref_paths or None)
        open(out, "wb").write(data)
        print("made", out, Image.open(out).size)


if __name__ == "__main__":
    main()
