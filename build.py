# junta tudo num html so (dist/compasso.html). usa pra publicar ou mandar pra alguem
import re, pathlib
root = pathlib.Path(__file__).parent
html = (root / "index.html").read_text()
html = html.replace('<link rel="stylesheet" href="style.css">', "<style>\n" + (root / "style.css").read_text() + "</style>")
html = re.sub(r'<script src="(js/[\w.]+)"></script>', lambda m: "<script>\n" + (root / m.group(1)).read_text() + "</script>", html)
for t in ["<!doctype html>", '<html lang="pt-BR">', "</html>", "<head>", "</head>", "<body>", "</body>", '<meta charset="utf-8">',
          '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">']:
    html = html.replace(t, "")
(root / "dist").mkdir(exist_ok=True)
(root / "dist" / "compasso.html").write_text(html.strip() + "\n")
print("ok", len(html))

# changelog: sai do versions.js, entao so mexe la e roda isso de novo
import json
src = (root / "js" / "versions.js").read_text()
vs = json.loads(src.split("/*VERSIONS*/")[1].split("/*END*/")[0])
out = ["# Changelog", "", "Gerado pelo build.py a partir de js/versions.js. Não edite aqui.", ""]
for v in vs:
    out += [f"## v{v['v']} · {v['name']} ({v['date']})", ""]
    for key, t in [("added", "Novo"), ("changed", "Mudou"), ("fixed", "Corrigido"), ("known", "Problemas conhecidos")]:
        if v.get(key):
            out += [f"### {t}", ""] + [f"- {x}" for x in v[key]] + [""]
(root / "CHANGELOG.md").write_text("\n".join(out))
print("changelog ok", len(vs), "versoes")
