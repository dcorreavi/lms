#!/usr/bin/env python3
"""A1 U0 L2 scene: Elena introduces Marta to Javier at Tiketiko."""
import base64, json, os, subprocess

KEY = open(os.path.expanduser("~/.openai_key")).read().strip()
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "art")

PROMPT = (
    "Create a completely new scene. Use the first reference only for Elena's face, hair and rust-red coat; the second "
    "only for Javier's face, hair and black apron; the third only for Marta's face and long wavy brown hair. Inside "
    "Tiketiko, the small Asian bake shop on Calle Segovia in Madrid: Elena stands at the wooden counter with her friend "
    "Marta (28, mustard scarf, black wool coat). Elena gestures towards Marta as she introduces her to Javier, who is "
    "behind the counter. A glass case of round glossy shiopan buns, trays of chiffon cakes, white tiles, warm morning "
    "light. No croissants, no baguettes, no text, no logos. Documentary 35mm film photograph, Kodak Portra 400, natural "
    "grain, available light, candid, real adult proportions and faces, contemporary Madrid."
)
cmd = ["curl", "-s", "--max-time", "420", "https://api.openai.com/v1/images/edits",
       "-H", "Authorization: Bearer " + KEY, "-F", "model=gpt-image-2",
       "-F", "image[]=@" + os.path.join(OUT, "ref-elena.png"),
       "-F", "image[]=@" + os.path.join(OUT, "ref-javier.png"),
       "-F", "image[]=@" + os.path.join(OUT, "ref-marta.png"),
       "--form-string", "prompt=" + PROMPT,
       "-F", "size=1536x1024", "-F", "quality=high", "-F", "output_format=png"]
r = subprocess.run(cmd, capture_output=True)
try:
    d = json.loads(r.stdout)
except ValueError:
    raise SystemExit(repr(r.stdout[:500]))
if "data" not in d:
    raise SystemExit(str(d)[:500])
out = os.path.join(OUT, "l2-scene.png")
open(out, "wb").write(base64.b64decode(d["data"][0]["b64_json"]))
print("made", out)
