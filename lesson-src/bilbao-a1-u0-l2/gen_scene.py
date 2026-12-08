#!/usr/bin/env python3
"""ARVO Guggenheim scene: Elena orders a coffee."""
import base64, json, os, subprocess
KEY=open(os.path.expanduser('~/.openai_key')).read().strip()
OUT=os.path.dirname(os.path.abspath(__file__))+'/art'
P=("Create a completely new scene. Use the reference only for Elena's face, hair and rust-red coat. Inside ARVO Specialty "
   "Coffee on Barraincúa Kalea in Bilbao, a bright specialty coffee bar near the Guggenheim: white painted brick, warm "
   "wood counter, green plants, terracotta floor tiles, a La Marzocco espresso machine, a glass pastry case, soft morning "
   "light. ELENA stands at the counter ordering. NEREA, a Spanish barista of 28, dark hair in a low bun, a white t-shirt, "
   "a black canvas apron and a small tattoo on her forearm, stands behind the counter with a white takeaway cup. No text, "
   "no logos, no readable signs, no watermark. Documentary 35mm film photograph, Kodak Portra 400, natural grain, "
   "available light, candid, real adult proportions and faces, contemporary Bilbao.")
cmd=['curl','-s','--max-time','420','https://api.openai.com/v1/images/edits','-H','Authorization: Bearer '+KEY,
     '-F','model=gpt-image-2','-F','image[]=@'+OUT+'/ref-elena.png','--form-string','prompt='+P,
     '-F','size=1536x1024','-F','quality=high','-F','output_format=png']
r=subprocess.run(cmd,capture_output=True); d=json.loads(r.stdout)
if 'data' not in d: raise SystemExit(str(d)[:500])
open(OUT+'/scene.png','wb').write(base64.b64decode(d['data'][0]['b64_json']))
print('made scene')
