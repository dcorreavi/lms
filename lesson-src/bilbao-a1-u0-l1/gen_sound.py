#!/usr/bin/env python3
"""Make the sound-check audio (sound-<word>.mp3) for this lesson and write the paths into lesson.json.
Uses the ElevenLabs helper from the present-activities skill, at the slower pronunciation speed (0.82)."""
import json, os, sys, unicodedata
sys.path.insert(0, os.path.expanduser("~/.claude/skills/present-activities/scripts"))
from make_media import speak

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
F = os.path.join(HERE, "lesson.json")
L = json.load(open(F)); slug = L["lesson"]["slug"]
voice = L["characters"]["Elena"]["voice"]
folder = os.path.join(ROOT, "media", "lessons", slug)
for a in L["activities"]:
    if a["type"] != "explain": continue
    for ex in a["content"].get("examples", []):
        if not isinstance(ex, dict): continue
        name = "sound-" + unicodedata.normalize("NFKD", ex["es"]).encode("ascii", "ignore").decode()
        if ex["es"] == "uña": name = "sound-una-tilde"
        out = os.path.join(folder, name + ".mp3")
        if not os.path.exists(out):
            print("voice", name); speak(ex["es"], voice, out, speed=0.82)
        ex["audio"] = f"/media/lessons/{slug}/{name}.mp3"
json.dump(L, open(F, "w"), ensure_ascii=False, indent=2); open(F, "a").write("\n")
