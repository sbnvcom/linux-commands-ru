"""Проверка HTML в браузере без сети. Установите playwright и Chromium."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url=(root/'build/Linux-RU.html').as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--disable-gpu'])
    errors=[]
    for width in [1400, 1024, 390, 320]:
        ctx=browser.new_context(viewport={'width':width,'height':840},offline=True)
        page=ctx.new_page()
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('request',lambda r:errors.append(r.url) if r.url.startswith(('http:','https:')) else None)
        page.set_default_timeout(4000)
        page.goto(url+'#1')
        assert page.title().startswith('ls ·')
        page.evaluate("document.fonts.ready")
        assert page.locator('.entry').count()==223
        page.click('#mark')
        page.click('#done')
        page.click('#theme')
        page.click('#type')
        page.click('#bigger')
        page.reload()
        assert page.locator('#mark').get_attribute('aria-pressed')=='true'
        assert page.locator('#done').get_attribute('aria-pressed')=='true'
        assert page.locator('#zval').text_content()=='110%'
        assert page.locator('html').get_attribute('class')=='dark'
        page.locator('#find').click() if width<=800 else page.keyboard.press('/')
        page.fill('#q','свободное место')
        assert page.locator('.entry').first.get_attribute('data-go')=='10'
        page.locator('#q').press('Enter')
        assert page.title().startswith('df ·')
        page.go_back()
        assert page.title().startswith('ls ·')
        if width<=800:
            page.click('#favorites')
        else:
            page.click('#clear')
            page.click('[data-mode="saved"]')
        assert page.locator('.entry').count()==1
        page.click('[data-mode="all"]')
        page.select_option('#category',label='Сеть и передача данных')
        assert page.locator('.entry').count()==20
        page.click('#order')
        page.fill('#q','нет_совпадений')
        assert page.is_visible('#reset')
        page.click('#reset')
        page.fill('#q','htop')
        page.locator('.entry').first.click()
        assert page.title().startswith('top / htop ·')
        page.evaluate("document.getElementById('about').click()")
        page.locator('#body a[href="#164"]').click()
        assert page.title().startswith('Заключение')
        assert page.locator('#body a:not([href^="#"])').count()==0
        page.locator('#body a[href="#1"]').click()
        assert page.title().startswith('ls ·')
        assert page.locator('#links').count()==0
        page.keyboard.press('/')
        page.fill('#q','mkfs')
        page.locator('.entry').first.click()
        assert page.is_visible('#warning')
        page.locator('#jump button' if width>1180 else '#quick button').filter(has_text='Примеры').first.click()
        assert page.locator('#reading').evaluate('e=>e.scrollTop')>50
        page.reload()
        assert page.title().startswith('mkfs ·')
        assert page.locator('#reading').evaluate('e=>e.scrollTop')>50
        page.evaluate('''() => {document.getElementById('reading').scrollTop=0;document.getElementById('about').click()}''')
        issues=page.evaluate('''async () => {
          const bad=[];
          for(let n=1;n<=163;n++){
            document.getElementById("next").click();
            const r=document.getElementById("reading");
            if(document.querySelector('article a:not([href^="#"])'))bad.push([n,'external link']);
            if(r.scrollWidth>r.clientWidth+1)bad.push([n,'overflow',r.scrollWidth,r.clientWidth]);
            const heads=Array.from(document.querySelectorAll('article h2')).map(x=>x.textContent);
            if(!heads.includes('Примеры')||!heads.includes('Как работает')||heads[0]!=='Синтаксис'||!heads.includes('Связанные команды'))bad.push([n,'headings']);
            if(!document.querySelector('.cmd code')|| !document.querySelector('h1').textContent)bad.push([n,'empty']);
            for(const b of document.querySelectorAll('#quick button,#actions button,#dock button')){
              if(b.clientWidth&&b.scrollWidth>b.clientWidth+1)bad.push([n,'small',b.textContent]);
            }
            if(n%12===0)await new Promise(r=>requestAnimationFrame(r));
          }
          return bad;
        }''')
        print('width',width,'checked 163 chapters','issues',len(issues),issues[:8],flush=True)
        if issues:errors.append((width,issues))
        ctx.close()
    browser.close()
    assert not errors, str(errors)[:800]
