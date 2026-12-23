"""Проверка тренажёра и всех вариантов уроков при отключённой сети."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url=(root/'build/Linux-RU.html').as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--disable-gpu'])
    errors=[]
    for width in (320,1366,390):
        ctx=browser.new_context(viewport={'width':width,'height':780},offline=True)
        page=ctx.new_page()
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('request',lambda r:errors.append(r.url) if r.url.startswith(('http:','https:')) else None)
        page.set_default_timeout(4500)
        page.goto(url+'#1')
        page.click('#mark')
        start=page.locator('#quick [data-start]' if width<1181 else '#openLesson')
        start.click()
        assert 'lesson-1' in page.url
        page.click('#tips')
        assert page.is_visible('#reply.hint')
        page.click('#tips')
        assert page.inner_text('#reply code')=='ls'
        page.click('#tips')
        assert page.input_value('#command')=='ls'
        page.click('#erase')
        page.click('.keypad [data-part="0"]')
        page.click('#run')
        assert page.is_visible('#reply.ok')
        page.click('#advance')
        page.fill('#command','ls -l')
        page.press('#command','Enter')
        assert page.is_hidden('#advance') and 'anna' in page.inner_text('#output')
        page.fill('#command','ls --all')
        page.press('#command','Enter')
        assert '.secret' in page.inner_text('#output')
        page.reload()
        page.wait_for_selector('#command')
        assert page.inner_text('#stepInfo')=='Задание 3 из 6'
        page.fill('#command','ls -a -l')
        page.press('#command','Enter')
        assert page.is_visible('#reply.ok')
        page.click('#playground')
        for s in ['mkdir temp','cd temp','touch abc','ls','pwd','echo "<img src=x>"']:
            page.fill('#command',s)
            page.press('#command','Enter')
        assert '/home/anna/lab/temp' in page.inner_text('#output')
        assert page.locator('#output img').count()==0
        page.fill('#command','ls /etc')
        page.press('#command','Enter')
        assert page.is_visible('#output .issue')
        page.click('#refreshLab')
        assert page.inner_text('#cwd')=='~/lab'
        page.click('#playground')
        if width<=800:page.click('#showLessons')
        page.click('[data-filter=lab]')
        assert page.locator('[data-lesson]').count()==41
        page.fill('#sQuery','grep')
        page.press('#sQuery','Enter')
        assert page.title().startswith('grep ·')
        page.click('#related')
        page.wait_for_selector('#school',state='hidden')
        assert page.title().startswith('grep ·') and page.url.endswith('#107')
        page.go_back()
        assert page.title().startswith('ls ·')
        assert page.get_attribute('#mark','aria-pressed')=='true'
        start.click()
        assert page.inner_text('#stepInfo')=='Задание 4 из 6'
        page.keyboard.press('Escape')
        page.wait_for_selector('#school',state='hidden')
        assert start.inner_text()=='Продолжить'
        if width==390:
            page.goto(url+'#lesson-55')
            page.reload()
            page.wait_for_selector('.answer')
            assert page.title().startswith('unzip ·')
            ctx.close()
            continue
        page.click('#theme')
        start.click()
        # Реальные элементы интерфейса. Для быстрого прогона без задержек
        # клавиатуры щёлкаем кнопки в DOM и сверяем результат каждого шага.
        checked=page.evaluate("""async () => {
          const $=s=>document.querySelector(s);
          const data=JSON.parse($('#data').textContent);
          const problems=[];
          let count=0;
          function check(n){
            for(const sel of ['.schoolTop','#lessonScroll','#lessonBox','#exercise','#options','.keypad']){
             const el=$(sel);
             if(el&&el.scrollWidth>el.clientWidth+1)problems.push([n,sel,el.scrollWidth,el.clientWidth]);
            }
          }
          for(const x of data.slice(1,-1)){
           const n=x.id;
           $('[data-lesson="'+n+'"]').click();
           $('#steps button').click();
           for(const l of x.labs){
            check(n);
            const input=$('#command');
            input.value=l.answer;
            $('#run').click();
            if(!$('#reply.ok')||$('#after').hidden)throw new Error('terminal '+l.answer);
            $('#advance').click();count++;
           }
           for(const row of x.tasks){
            check(n);
            const option=t=>Array.from(document.querySelectorAll('.answer')).find(el=>el.querySelector('b').textContent===t);
            option(row[2]).click();
            if(!$('#reply.mistake')||!$('#after').hidden)throw new Error('rejection '+n);
            option(row[1]).click();
            if(!$('#reply.ok')||$('#after').hidden)throw new Error('choice '+n);
            check(n);$('#advance').click();count++;
           }
           if(!$('#congrats'))throw new Error('summary '+n);
           check(n);
           if(n%7===0)await new Promise(r=>requestAnimationFrame(r));
          }
          return {count,problems:problems.slice(0,10),done:$('#completed').textContent}
        }""")
        print(width,checked,flush=True)
        assert checked=={'count':383,'problems':[],'done':'163 из 163'}
        page.click('#backBook')
        page.wait_for_selector('#school',state='hidden')
        page.reload()
        assert start.inner_text()=='Повторить'
        assert page.inner_text('#schoolCount')=='163 / 163'
        assert page.get_attribute('#done','aria-pressed')=='false'
        ctx.close()
    browser.close()
    assert not errors,errors[:5]
