from pathlib import Path
def load(file):return (Path('src')/file).read_text(encoding='utf-8')
js='\n'.join(load(x+'.js') for x in ['music','percussion','audio','repertoire','import','icons','app','edit','menus','ideas','tuning','listen','compare','events'])
Path('index.html').write_text(load('shell.html').replace('/*STYLE*/',load('style.css')).replace('/*SCRIPT*/',js),encoding='utf-8')
