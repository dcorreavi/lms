#!/usr/bin/env python3
"""Build a standalone preview of the lesson using the real student player UI (no Supabase).

Outputs:
  preview.html             served from the repo root (media paths /media/...)
  preview-standalone.html  images/audio embedded as data URIs, opens with a double click
"""
import base64, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
L = json.load(open(os.path.join(HERE, "lesson.json")))


def clean(x):
    if isinstance(x, dict):
        return {k: clean(v) for k, v in x.items() if not k.startswith("_")}
    if isinstance(x, list):
        return [clean(v) for v in x]
    return x


def embed(x):
    if isinstance(x, dict):
        return {k: embed(v) for k, v in x.items()}
    if isinstance(x, list):
        return [embed(v) for v in x]
    if isinstance(x, str) and x.startswith("/media/lessons/" + L["lesson"]["slug"] + "/"):
        path = os.path.join(ROOT, x.lstrip("/"))
        ext = os.path.splitext(path)[1].lower()
        mime = {".webp": "image/webp", ".mp3": "audio/mpeg", ".png": "image/png"}[ext]
        return f"data:{mime};base64," + base64.b64encode(open(path, "rb").read()).decode()
    return x


def make(embed_assets):
    lesson = dict(clean(L["lesson"]))
    lesson["id"] = lesson["lesson_id"]
    lesson["position"] = 1
    lesson["units"] = {"level_id": 1, "position": 0, "title_en": "Hello, Bilbao", "title_ru": "Привет, Бильбао"}
    data = {"lesson": lesson, "activities": [clean(a) for a in L["activities"]]}
    if embed_assets:
        data = embed(data)

    src = open(os.path.join(ROOT, "lesson", "index.html"), encoding="utf-8").read()
    src = src.replace('<script src="../config.js"></script>\n', "")
    src = src.replace('<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js"></script>\n', "")
    src = src.replace('<link rel="icon" type="image/png" sizes="512x512" href="https://espanolsimple.online/favicon.png"><link rel="apple-touch-icon" sizes="180x180" href="https://espanolsimple.online/apple-touch-icon.png">\n', "")
    src = src.replace("const sb=window.supabase.createClient(C.supabaseUrl,C.supabaseKey);",
                      "const sb={from:()=>({upsert:async()=>({})}),auth:{getSession:async()=>({data:{session:{user:{id:'preview'}}}})},functions:{invoke:async()=>({data:{text:''},error:null})}};")

    block = src[src.index("(async()=>{"):src.index("})();", src.index("(async()=>{"))+5]
    preview_js = """(async()=>{
  const as=new URLSearchParams(location.search).get('as');
  me={id:'preview-user'}; isAdmin=true; track=as==='self_study'?'self_study':'teacher_led';
  lesson=PREVIEW.lesson; acts=PREVIEW.activities;
  document.title=lesson.title_en+' · Español Simple preview';
  setTimeout(()=>{start();shown=flow.length;render();},0);
})();"""
    src = src.replace(block, preview_js)

    # Language override before the inline EN detector in <head>.
    lang_js = """<script>try{if(new URLSearchParams(location.search).get('lang')==='ru')localStorage.setItem('lang','ru')}catch(e){}</script>\n"""
    src = src.replace('<script>/* Language:', lang_js + '<script>/* Language:', 1)

    data_script = "<script>\nwindow.LMS_CONFIG={};\nwindow.PREVIEW=" + json.dumps(data, ensure_ascii=False) + ";\n</script>\n"
    src = src.replace("<script>\n'use strict';", data_script + "<script>\n'use strict';", 1)

    banner = """<div style="position:sticky;top:0;z-index:6;background:#1F3A5F;color:#fff;font:600 12px/1.4 Inter,system-ui,sans-serif;padding:8px 16px;text-align:center;letter-spacing:.02em">
  PREVIEW · Bilbao · A1 · Unit 0 · Lesson 1 · Un bollo, por favor
  <span style="opacity:.7;font-weight:400"> — Present, Practice, Say it and Produce</span>
</div>"""
    print_css = """@media print{
  .top,.preview,.tnotes,.act .row{display:none!important}
  body{background:#fff}
  main{max-width:100%;padding:0}
  .act,.stage{break-inside:avoid}
  .pc{grid-template-columns:repeat(3,1fr)}
  .pcard img{height:150px!important;object-fit:cover}
  .pcard .cap{min-height:0;padding:6px}
  .act{padding:12px}
  .lprog{display:none}
  .hero h1{font-size:26px}
  a{text-decoration:none;color:inherit}
}"""
    src = src.replace("</style>", print_css + "</style>", 1)
    src = src.replace("<body>", "<body>" + banner, 1)

    suffix = "standalone" if embed_assets else ""
    out = os.path.join(HERE, ("preview-standalone.html" if embed_assets else "preview.html"))
    open(out, "w", encoding="utf-8").write(src)
    print("wrote", out, len(src), "chars")


if __name__ == "__main__":
    make(False)
    make(True)
