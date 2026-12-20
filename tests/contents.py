from pathlib import Path
import json
import re
import zipfile

root = Path(__file__).resolve().parents[1]
html = (root/'build/Linux-RU.html').read_bytes()
with zipfile.ZipFile(root/'build/Linux-RU.apk') as apk:
    assert not apk.testzip()
    assert apk.read('assets/book.html') == html
    assert 'classes.dex' in apk.namelist()
text=html.decode('utf-8')
content=json.loads(text.split('<script id="data" type="application/json">')[1].split('</script>')[0])
assert len(content)==165
assert [x['id'] for x in content]==list(range(165))
assert 'uses-permission' not in (root/'android/AndroidManifest.xml').read_text()
assert not re.search(r'(src|href)="https?://',text)
assert 'Copyright (c) 2025 Bobby Iliev' in text
for item in content:
    for dest in re.findall(r'<a href="([^"]*)"',item['html']):
        assert re.fullmatch(r'#\d+',dest) and int(dest[1:])<len(content)
    prose=re.sub(r'<code[^>]*>.*?</code>', '', item['html'], flags=re.S)
    assert not re.search(r'https?://',prose), item['id']
assert 'Внешняя ссылка' not in text and 'Копировать адрес' not in text
chapters=content[1:-1]
for entry in chapters:
    body=entry['html']
    assert '<h2>Синтаксис</h2>' in body
    assert '<h2>Примеры</h2>' in body
    assert '<h2>Как работает</h2>' in body
    assert '<h2>Связанные команды</h2>' in body
    assert '<code class="language-bash">' in body
    assert re.search('[а-яё]',entry['desc'])
    assert '```' not in body
assert sum(x['html'].count('<table>') for x in chapters)==168
assert sum(x['html'].count('<h3>') for x in chapters)==1065
assert sum(x['html'].count('<pre><code') for x in chapters)==1951
assert all(content[i]['warn'] for i in [40,81,120,128,149,150,151,160])
print('Состав книги и идентичность HTML подтверждены')
