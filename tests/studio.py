"""Интеграционные проверки автономного справочника в Chromium."""
from pathlib import Path
import json
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = (root/'build/Linux-RU.html').as_uri()
projects = json.loads((root/'content/projects.json').read_text(encoding='utf-8'))
state = "JSON.parse(localStorage.getItem('ru.linux.reference.v1'))"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--disable-gpu'])
    errors = []
    code = None
    for width in [390, 1400, 320, 960]:
        ctx = browser.new_context(viewport={'width': width, 'height': 820}, offline=True)
        page = ctx.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('request', lambda r: errors.append(r.url) if r.url.startswith(('http:', 'https:')) else None)
        page.set_default_timeout(3200)
        page.goto(url)
        page.evaluate('document.fonts.ready')
        assert page.is_visible('#ask')
        page.click('[data-lesson-open]')
        page.wait_for_selector('#command')
        page.click('#backBook')
        page.wait_for_selector('#school',state='hidden')
        assert page.is_visible('#ask') and page.title().startswith('Главная')
        page.fill('#ask', 'права файла')
        assert page.locator('#found .entry').first.get_attribute('data-go')=='106'
        assert page.locator('#found [data-view=permissions]').count()==1
        page.fill('#ask', 'gerp')
        assert page.inner_text('#found .guess b')=='grep'
        page.fill('#ask', 'ды')
        page.press('#ask', 'Enter')
        assert page.title().startswith('ls ·')
        page.locator('#body .decode').first.click()
        assert page.is_visible('#lineIn') and page.locator('#analysis .tokenRow').count()
        page.click('#brand')
        page.fill('#ask', 'ls -lah /tmp | head -n 2 > report.txt')
        page.press('#ask','Enter')
        assert page.is_visible('#analysis .caution')
        assert 'количество строк' in page.inner_text('#analysis').lower()
        assert 'неизвестн' not in page.inner_text('#analysis').lower()
        assert page.is_hidden('#tryLine')
        page.fill('#lineIn','grep -in ERROR events.log | head -n 1')
        page.click('#tryLine')
        assert page.input_value('#command')=='grep -in ERROR events.log | head -n 1'
        page.click('#run')
        assert '2:ERROR' in page.inner_text('#output')
        assert page.evaluate('window.closePanel()')
        page.wait_for_selector('#school',state='hidden')
        assert page.is_visible('#lineIn') and page.title().startswith('Разбор')
        page.fill('#lineIn', 'echo "<script>"')
        assert page.locator('#analysis script').count() == 0
        page.click('#canvas [data-view=permissions]')
        assert page.inner_text('#symbolic') == 'rw-r-----'
        page.click('[data-bit="2"]')
        assert page.input_value('#octal') == '740'
        page.fill('#octal','999')
        assert page.is_visible('#permOut .caution') and page.locator('#permOut code').count()==0
        page.click('[data-preset="755"]')
        assert page.inner_text('#symbolic') == 'rwxr-xr-x'
        page.click('#brand')
        page.click('#canvas [data-view=recipes]')
        assert page.locator('#collection .item').count()==48
        page.click('#collection [data-view=r0]')
        page.fill('[data-field=dir]', "моя папка")
        assert "'моя папка'" in page.inner_text('#assembled code')
        page.fill('[data-field=dir]', '-delete')
        assert page.is_visible('#assembled .caution') and page.is_disabled('#readParts')
        page.click('#restoreFields')
        page.click('#canvas .pin')
        page.click('#readParts')
        assert page.input_value('#lineIn').startswith('find .')
        page.go_back()
        page.click('#canvas .breadcrumb [data-view=recipes]')
        page.click('.pairTabs [data-view=cards]')
        assert page.locator('#collection .item').count()==60
        page.click('#collection [data-view=c3]')
        assert page.locator('#canvas pre').count()==2
        page.click('#canvas .pin')
        page.click('#brand')
        page.click('#canvas [data-view=projects]')
        page.click('#canvas [data-view=p0]')
        page.fill('#taskLine','ls')
        page.press('#taskLine','Enter')
        assert page.is_visible('#stepReply .caution')
        page.click('#helpStep')
        page.click('#helpStep')
        page.click('#helpStep')
        assert page.input_value('#taskLine')=='mkdir work'
        page.click('#taskRun')
        assert page.is_visible('#stepReply .pass')
        page.reload()
        assert 'notes.txt' in page.inner_text('#mission h2')
        if width == 390:
            for i, project in enumerate(projects):
                if i:
                    page.click('#canvas [data-view=p%d]'%i)
                for j, step in enumerate(project['steps']):
                    if not i and not j:
                        continue
                    page.fill('#taskLine', step[1])
                    page.press('#taskLine', 'Enter')
                    assert page.is_visible('#stepReply .pass'), (i,j)
                    page.click('#continueRun')
                assert page.is_visible('.missionEnd')
            assert sum(page.evaluate(state+'.runs'))==37
        page.click('#brand')
        page.click('#canvas [data-view=practice]')
        page.click('#play')
        assert page.is_visible('#command')
        page.click('#backBook')
        page.wait_for_selector('#school',state='hidden')
        page.click('#canvas [data-view=quiz]')
        for n in range(10):
            page.evaluate('''bad => {
              const data=JSON.parse(document.getElementById('data').textContent);
              const name=document.querySelector('#testArea .kind').textContent.split(' · ')[1];
              const question=document.querySelector('#testArea h2').textContent;
              const row=data.find(x=>x.name===name).tasks.find(r=>r[0].replaceAll('`','')===question);
              [...document.querySelectorAll('#choices b')].find(e=>e.textContent===row[bad?2:1]).click()
            }''',n==0)
            assert page.locator('#choices .correct').count()==1
            page.click('#nextQ')
        assert '9 из 10' in page.inner_text('#testArea')
        assert len(page.evaluate(state+'.wrong'))==1
        page.click('#testArea [data-view=errors]')
        assert 'из 1 ·' in page.inner_text('#testArea')
        page.evaluate('''() => {
           const k=JSON.parse(localStorage.getItem('ru.linux.reference.v1')).wrong[0];
           const ans=JSON.parse(document.getElementById('data').textContent)[1+Math.floor(k/2)].tasks[k%2][1];
           [...document.querySelectorAll('#choices b')].find(e=>e.textContent===ans).click()
        }''')
        page.click('#nextQ')
        assert not page.evaluate(state+'.wrong')
        page.click('#brand')
        page.click('#canvas [data-view=transfer]')
        page.fill('#importCode','LR4-invalid')
        page.click('#applyCode')
        assert 'не распознан' in page.inner_text('#importResult')
        if code:
            page.fill('#importCode',code)
            page.click('#applyCode')
            assert 'Готово' in page.inner_text('#importResult')
            assert sum(page.evaluate(state+'.runs'))==37
        else:
            code = page.text_content('#codeBox code')
        assert set(page.evaluate(state+'.pins'))=={'c3','r0'}
        if width in (320,1400):
            page.click('#theme')
            page.click('#type')
            page.click('#bigger')
            page.click('#type')
        issues=page.evaluate("""() => {
            const bad=[];
            const screens=['home','practice','cards','recipes','projects','quiz','errors','permissions','explain','transfer'];
            for (const [prefix,len] of [['c',60],['p',8],['r',48]])
              for(let i=0;i<len;i++) screens.push(prefix+i);
            const tmp=document.createElement('button');document.body.appendChild(tmp);
            for (const key of screens) {
              tmp.dataset.view=key; tmp.click();
              const el=document.getElementById('studio');
              for(const e of [el,document.querySelector('header'), document.getElementById('dock')])
                if(e.scrollWidth>e.clientWidth+1)bad.push([key,e.tagName,e.scrollWidth,e.clientWidth]);
              if(!document.getElementById('canvas').textContent.trim())bad.push([key,'empty']);
              const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);
              if(ids.length!==new Set(ids).size)bad.push([key,'duplicate id']);
              if (key.startsWith('r')&&key!=='recipes'&&!document.querySelector('#assembled code'))bad.push([key,'recipe']);
              if(document.querySelector('a[href]:not([href^="#"])'))bad.push([key,'external link']);
            }
            tmp.remove();return bad;
        }""")
        print(width, 'проверено 126 экранов', issues[:4],flush=True)
        assert not errors, errors[:5]
        assert not issues, issues[:6]
        ctx.close()
    browser.close()
