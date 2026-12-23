const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync(__dirname+'/../web/explain.js','utf8');
const ctx={};vm.runInNewContext(code+';this.Explain=Explain;',ctx);const E=ctx.Explain;
const index={ls:{id:1,desc:'Показывает файлы.',options:{'-a':'Показывает скрытые записи.','--all':'Показывает скрытые записи.'}},grep:{id:107,desc:'Ищет строки.',options:{'-i':'Игнорирует регистр.','-n':'Показывает номера строк.'}},rm:{id:40,desc:'Удаляет файл.',options:{'-r':'Обходит каталоги рекурсивно.'}},sudo:{id:51,desc:'Повышенные права.',options:{}}};
let r=E.parse("grep -in 'error log' file.txt | head -n 2",index);
assert.equal(r.error,''); assert.equal(JSON.stringify(r.parts.map(x=>x.text)),JSON.stringify(['grep','-i','-n',"'error log'",'file.txt','|','head','-n','2']));
assert.equal(r.parts[0].kind,'команда'); assert.equal(r.parts[0].id,107); assert.match(r.parts[1].note,/регистр/); assert.equal(r.parts[5].kind,'оператор');
r=E.parse('sudo rm -rf /tmp/test',index); assert(r.warnings.length>=2); assert(r.parts.some(x=>x.text==='-r'&&x.kind==='ключ'));
r=E.parse('ls -lah ./docs',index); assert.equal(JSON.stringify(r.parts.slice(0,4).map(x=>x.text)),JSON.stringify(['ls','-l','-a','-h']));
r=E.parse("echo 'unterminated",index); assert.match(r.error,/кавычки/);
r=E.parse('ls |',index); assert.match(r.warnings.join(' '),/ожидается команда/);
r=E.parse('unknown --flag /tmp',index); assert.equal(r.parts[0].id,undefined); assert.match(r.parts[0].note,/не найден|Linux/);
for(const line of ["echo 'a|b'",`echo "a b"`,"echo ''",'head -n2 file','head --lines=2 file','grep -in error file > out 2>&1','ls && pwd','ls || pwd','sudo -u anna ls','env','find . -name \'*.log\'','find . --name x','constructor x','echo $(pwd)','echo `pwd`']){r=E.parse(line,index);assert.equal(r.error,'',line);assert(r.parts.length,line)}
assert.equal(E.parse("echo 'a|b'",index).parts.filter(x=>x.kind==='оператор').length,0);
assert.equal(E.parse("echo ''",index).parts[1].text,"''");
assert.equal(E.parse('head -n2 file',index).parts[2].text,'2');
assert(E.parse('grep foo > out',index).parts.some(x=>x.note.includes('Перезаписывает')));
assert(E.parse('sudo -u anna ls',index).parts.some(x=>x.text==='ls'&&x.kind==='команда'));
assert(E.parse('find . --name x',index).parts.some(x=>x.text==='--name'));
assert(E.parse('constructor x',index).warnings.some(x=>x.includes('не найдена')));
assert(E.parse('echo $(pwd)',index).warnings.some(x=>x.includes('Подстановка')));
console.log('explain parser OK, expanded cases passed');

// У каждого ключа из готовых примеров должно быть объяснение в автономной сборке.
const path=require('node:path');
const html=fs.readFileSync(path.resolve(__dirname,'../build/Linux-RU.html'),'utf8');
const readData=id=>JSON.parse(html.split('<script id="'+id+'" type="application/json">')[1].split('</script>')[0]);
const book=readData('data'),extra=readData('extra'),fullIndex=Object.create(null);
for(const x of book.slice(1,-1))for(const name of x.name.split(' / '))fullIndex[name]=x;
for(const x of extra.pocket)fullIndex[x.name]=x;
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../web/kit.js'),'utf8')+';this.Kit=Kit;',ctx);
const lines=extra.recipes.map(recipe=>ctx.Kit.prepare(recipe,{}).code)
 .concat(extra.pocket.flatMap(x=>x.examples.map(arr=>arr[0])),extra.projects.flatMap(x=>x.steps.map(arr=>arr[1])));
assert.equal(lines.length,205);
for(const line of lines){
 const data=E.parse(line,fullIndex);
 assert(!data.error&&data.parts.length>0,line);
 for(const part of data.parts)assert.doesNotMatch(part.note,/отсутствует в краткой таблице|не найдена в справочнике/,line+' '+part.text)
}
console.log('Объяснения команд и ключей доступны для всех '+lines.length+' строк');
