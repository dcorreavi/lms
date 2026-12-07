#!/usr/bin/env python3
"""A2 U1 L1 scene: Monday lunch at Mercado de San Antón, Madrid."""
import base64, json, os, subprocess

KEY = open(os.path.expanduser("~/.openai_key")).read().strip()
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "art")
PROMPT = (
    "A completely new documentary photograph inside Mercado de San Antón in Madrid, first-floor food market, Monday "
    "lunchtime. Whitewashed brick walls, black steel beams, market stalls with jamón, tortilla and paella, wooden high "
    "tables and stools, hanging warm lights, glasses of vermut and small plates. LUCÍA, a Spanish woman of 30, olive "
    "skin, dark curly hair in a loose low bun, small gold hoop earrings, a mustard-yellow sweater and teal trousers, "
    "sits at a high table talking to MARCOS, a Spanish man of 35, light olive skin, short dark hair, a neat short beard "
    "and a terracotta-red shirt. They are colleagues on a lunch break, relaxed, mid-conversation. Real adult proportions "
    "and faces, natural grain, available light, candid reportage feel. No text, no logos, no readable signs, no "
    "watermark, no vintage sepia filter."
)
body = json.dumps({"model": "gpt-image-2", "prompt": PROMPT, "size": "1536x1024", "quality": "high", "output_format": "png"})
r = subprocess.run(["curl", "-s", "--max-time", "420", "https://api.openai.com/v1/images/generations",
                    "-H", "Authorization: Bearer " + KEY, "-H", "Content-Type: application/json", "-d", body],
                   capture_output=True)
try:
    d = json.loads(r.stdout)
except ValueError:
    raise SystemExit(repr(r.stdout[:500]))
if "data" not in d:
    raise SystemExit(str(d)[:500])
open(os.path.join(OUT, "scene.png"), "wb").write(base64.b64decode(d["data"][0]["b64_json"]))
print("made scene")
