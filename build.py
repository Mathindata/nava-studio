"""Bundle the editor and validated, reviewed repertoire into one offline page."""
import json
import subprocess
from pathlib import Path

def load(file):
    return (Path('src') / file).read_text(encoding='utf-8')

subprocess.run(['node','repertoire.cjs'],check=True)
data = subprocess.check_output(['node', 'catalog.cjs'], encoding='utf-8')
# Escape HTML delimiters and use a JSON string literal for untrusted score text.
encoded = json.dumps(data, ensure_ascii=True).replace('<', r'\u003c').replace('>', r'\u003e')
modules = ['music','percussion','audio','repertoire','import','icons','app','edit',
           'menus','ideas','tuning','community','listen','compare','discover','classics','sections','events']
js = "\n".join(load(name + '.js') for name in modules)
js = "'use strict';\nconst {communitySongs,curation}=JSON.parse(" + encoded + ");\n" + js
html = load('shell.html').replace('/*STYLE*/',load('style.css')).replace('/*SCRIPT*/', js)
Path('index.html').write_text(html, encoding='utf-8')
