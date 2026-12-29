"""Bundle the editor and validated, reviewed repertoire into one offline page."""
import json
import subprocess, base64, sys, sf
from pathlib import Path

def load(file):
    return (Path('src') / file).read_text(encoding='utf-8')

subprocess.run(['node','repertoire.cjs'],check=True)
data = subprocess.check_output(['node', 'catalog.cjs'], encoding='utf-8')
# Escape HTML delimiters and use a JSON string literal for untrusted score text.
encoded = json.dumps(data, ensure_ascii=True).replace('<', r'\u003c').replace('>', r'\u003e')
modules = ['music','percussion','audio','repertoire','import','icons','app','edit',
           'menus','ideas','tuning','community','listen','compare','discover','classics','sections','samples','scores','events']
js = "\n".join(load(name + '.js') for name in modules)
js = "'use strict';\nconst {communitySongs,curation}=JSON.parse(" + encoded + ");\n" + js
html = load('shell.html').replace('/*STYLE*/',load('style.css')).replace('/*SCRIPT*/', js)
archive=Path('Scores.json').read_text(encoding='utf-8')
assets='const scores='+json.dumps(json.loads(archive),ensure_ascii=True,separators=(',',':')).replace('<',r'\u003c')+';const soundIndex='+json.dumps(sf.bank())+';'
pack=base64.b64encode(Path('TimGM6mb.sf2').read_bytes()).decode() if '--offline' in sys.argv else ''
html=html.replace('/*NAVA_DATA*/',assets+'const localBank="'+pack+'";')
Path('Nava-Offline.html' if pack else 'index.html').write_text(html,encoding='utf-8')
