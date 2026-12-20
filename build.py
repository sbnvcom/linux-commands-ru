"""Сборка одного автономного HTML из русских глав и ресурсов."""
from __future__ import annotations
import base64
import html
import json
import re
from pathlib import Path
from markdown_it import MarkdownIt

ROOT = Path(__file__).resolve().parent
def read(p: str) -> str:
    return (ROOT / p).read_text(encoding="utf-8")
def embed(p: str) -> str:
    return base64.b64encode((ROOT / p).read_bytes()).decode('ascii')

def license_text(path: str) -> str:
    text=read(path)
    if path.startswith('fonts/'):
        # В справочнике выводим авторство и полный текст OFL без справочных адресов из шапки.
        credit=text.splitlines()[0].split(' (https://')[0]
        text=credit+'\n\n'+text[text.index('SIL OPEN FONT LICENSE Version'):]
    return html.escape(text)

def main() -> None:
    md = MarkdownIt('commonmark',{'html':False}).enable('table')
    cmds = json.loads(read('content/index.json'))
    assert [c['id'] for c in cmds] == list(range(1,164))
    tasks=json.loads(read('content/tasks.json'))
    labs=json.loads(read('content/labs.json'))
    assert set(tasks)=={str(c['id']) for c in cmds} and labs.keys()<=tasks.keys()
    for c in cmds:
        idx=str(c['id'])
        c['tasks']=tasks[idx]
        c['labs']=labs.get(idx,[])
        assert len(c['tasks'])==2
        for row in c['tasks']:
            assert len(row)==5 and all(row) and len(set(row[1:4]))==3
        assert not re.search(r'https?://', json.dumps([c['tasks'],c['labs']]))
    intro = dict(name='Введение', desc='Как пользоваться справочником и безопасно пробовать команды.', id=0)
    end = dict(name='Заключение', desc='Как закрепить навыки и продолжить изучение Linux.', id=len(cmds)+1)
    book = [intro,*cmds,end]
    for c in book:
        text=read(f"content/{c['id']:03d}.md")
        if c in cmds:
            lead,syntax=text.split('## Синтаксис\n',1)
            assert '## Как работает' in lead
            what=lead.split('## Как работает',1)[1]
            syntax,rest=syntax.split('\n## ',1)
            text='## Синтаксис\n'+syntax+'\n## Как работает\n'+what+'\n## '+rest
        c['html']=md.render(text)
        for href in re.findall(r'<a href="([^"]*)"',c['html']):
            if not re.fullmatch(r'#(?:0|[1-9]\d{0,2})',href) or int(href[1:])>=len(book):
                raise ValueError(f"Недопустимая ссылка в главе {c['id']}")
        if c is intro:
            for title,path in [('MIT · 101 Linux Commands','LICENSE'),('Golos Text · OFL','fonts/golostext-LICENSE.txt'),('JetBrains Mono · OFL','fonts/jetbrainsmono-LICENSE.txt')]:
                c['html']+='<details><summary>'+title+'</summary><pre>'+license_text(path)+'</pre></details>'
    css=(read('web/style.css')+'\n'+read('web/lesson.css')).replace('@@SANS@@',embed('fonts/golostext.ttf')).replace('@@MONO@@',embed('fonts/jetbrainsmono.ttf'))
    out=read('web/template.html').replace('@@CSS@@',css).replace('@@LOGO@@',read('web/logo.svg')).replace('@@ICON@@',embed('web/logo.svg')).replace('@@JS@@','\n'.join(read('web/'+file+'.js') for file in ('shell','lesson','app'))).replace('@@JSON@@',json.dumps(book,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c'))
    dest=ROOT/'build/Linux-RU.html'
    dest.parent.mkdir(exist_ok=True)
    dest.write_text(out,encoding='utf-8')
    print(f'{len(cmds)} глав, {dest.stat().st_size} байт')
if __name__=='__main__':
    main()
