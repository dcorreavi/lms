#!/usr/bin/env python3
"""Generate three art-direction tests for the A1 first lesson.

Same scene, same characters, three treatments. Keys are read from ~/.openai_key and never printed.
"""
import base64, json, os, subprocess, sys

KEY = open(os.path.expanduser("~/.openai_key")).read().strip()
OUT = os.path.dirname(os.path.abspath(__file__))

SCENE = (
    "A real neighbourhood café in Madrid at 8:30 on a weekday morning. "
    "ELENA, a Spanish woman of 29, olive skin, dark brown hair pulled back in a low ponytail, small silver hoop "
    "earrings, a rust-red wool coat over a cream turtleneck and dark trousers, stands at the counter with a warm "
    "open smile, greeting the barista. "
    "JAVIER, a Spanish man of 34, light olive skin, short dark hair, light stubble, a white shirt with the sleeves "
    "rolled up and a dark green canvas apron, stands behind the counter, looking up from the brass espresso machine. "
    "The café is small and real: a worn marble counter, a glass case with croissants and a slice of tortilla, white "
    "tiled walls, a chalkboard with unreadable handwriting, a few blurred regulars in the background, morning light "
    "through the window. Adult, natural proportions, candid, believable Spanish faces. No text, no logos, no signs "
    "with readable words, no watermark."
)

STYLES = {
    "editorial": (
        "Photorealistic editorial photograph for a premium language-course campaign. 50mm lens, natural window "
        "light, shallow depth of field, true-to-life skin texture, muted warm colour grade, no yellow or sepia filter, "
        "no glossy advertising smile, no surreal lighting. " + SCENE
    ),
    "documentary": (
        "Documentary 35mm film photograph, Kodak Portra 400, soft natural grain, available light, candid reportage "
        "feel, honest skin tones, slight film contrast, no vintage filter, no sepia. " + SCENE
    ),
    "painterly": (
        "Highly detailed realistic digital painting, natural adult anatomy and faces, soft directional morning light, "
        "visible painterly brushwork but grounded and photographic in composition, not cartoon, not gouache, not "
        "childlike, no outlines, no flat shapes. " + SCENE
    ),
}


def generate(name, prompt):
    body = json.dumps({
        "model": "gpt-image-2",
        "prompt": prompt,
        "size": "1536x1024",
        "quality": "high",
        "output_format": "png",
    })
    r = subprocess.run(
        ["curl", "-s", "--max-time", "420", "https://api.openai.com/v1/images/generations",
         "-H", "Authorization: Bearer " + KEY, "-H", "Content-Type: application/json", "-d", "@-"],
        input=body.encode(), capture_output=True,
    )
    try:
        d = json.loads(r.stdout)
    except ValueError:
        raise SystemExit(f"{name}: bad response: {r.stdout[:400]!r}")
    if "data" not in d:
        raise SystemExit(f"{name}: {str(d)[:500]}")
    png = os.path.join(OUT, f"style-{name}.png")
    open(png, "wb").write(base64.b64decode(d["data"][0]["b64_json"]))
    print("made", png)


if __name__ == "__main__":
    which = sys.argv[1:] or list(STYLES)
    for name in which:
        generate(name, STYLES[name])
