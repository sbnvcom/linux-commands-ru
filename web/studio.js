'use strict';
function setupStudio({$,all,icon,book,commands,extra,state,save,enabled,reader,school,catalog,closeList,snapshot,notify,searchScore,stem,sync,mobile}){
 const {esc:E,norm}=Kit,{pocket,recipes,projects}=extra,box=$('studio'),root=$('canvas'),transfer=Kit.init(state,book,extra);
 const index=Object.create(null);
 for(const x of commands)for(const name of x.names)index[name]={id:x.id,desc:x.desc,options:x.options};
 const docs=pocket.map((x,i)=>({name:x.name,title:x.name,desc:x.desc,group:x.cat,key:'c'+i,words:norm([x.name,x.cat,x.desc,x.tip,...x.examples.flat()].join(' '))}));
 docs.forEach(x=>index[x.name]={id:x.key,desc:x.desc,options:{}});
 const tasks=recipes.map((x,i)=>({title:x.title,desc:x.group,group:x.group,key:'r'+i,words:norm([x.title,x.group,x.code,x.keys,x.note].join(' '))}));
 const tools={home:'Главная',practice:'Практика',recipes:'По задачам',explain:'Разбор команды',permissions:'Права доступа',cards:'Карточки команд',projects:'Практикумы',quiz:'Блиц-тест',errors:'Работа над ошибками',transfer:'Перенос прогресса'};
 const learning=projects.map((p,i)=>({key:'p'+i,title:p.name,desc:'Практикум · '+p.desc,words:norm([p.name,p.desc,'практикум',...p.steps.map(r=>r[1])].join(' '))}));
 for(const [key,desc] of Object.entries({
  permissions:'Калькулятор chmod · права файла и папки, права на файл, rwx, 755, 644, 640, 600',
  practice:'Уроки и свободный терминал',
  explain:'Ключи и параметры, конвейеры и перенаправление вывода',
  transfer:'Перенести закладки и результаты на другой компьютер или телефон',
  quiz:'Десять вопросов с пояснениями',
  errors:'Повторить сложные вопросы'
 }))learning.push({key,title:tools[key],desc,words:norm(tools[key]+' '+desc)});
 const searchable=docs.concat(tasks,learning);
 const words={home:'home',practice:'cap',recipes:'grid',explain:'split',permissions:'shield',cards:'cards',projects:'route',quiz:'quiz',errors:'retry',transfer:'swap'};
 let view='',line='',selected={cards:'',recipes:''},search={cards:'',recipes:''},homeTerm='',buffers={},lastTitle='',action=null;
 const valid=s=>typeof s==='string'&&(Object.prototype.hasOwnProperty.call(tools,s)||/^[rcp]\d{1,2}$/.test(s)&&!!({c:pocket,r:recipes,p:projects}[s[0]][Number(s.slice(1))]));
 const kind=s=>/^c\d/.test(s)?'cards':/^r\d/.test(s)?'recipes':/^p\d/.test(s)?'projects':s;
 const title=s=>tools[s]||(s[0]==='r'?recipes[+s.slice(1)].title:(s[0]==='p'?projects:pocket)[+s.slice(1)].name);
 const stepCount=x=>x.labs.length+x.tasks.length;
 function nav(s){
  const k=kind(s),top=['errors','quiz','projects'].includes(k)?'practice':k==='permissions'?'explain':k==='cards'?'recipes':k;
  all('#primary button,#dock button').forEach(b=>b.setAttribute('aria-current',String(!s?b.id==='browse':b.dataset.view===top)));
  document.body.classList.toggle('hasStudio',!!s)
 }
 function hide(){view='';action=null;root.innerHTML='';box.hidden=true;reader.hidden=false;nav('')}
 function open(s,pop=false,y=0){
  if(!valid(s))s='home';
  if(!pop&&s!==view){try{snapshot();history.pushState({view:s,y:0},'','#'+s)}catch(e){}}
  closeList();reader.hidden=true;box.hidden=false;$('up').hidden=true;
  view=s;action=null;nav(s);lastTitle=title(s)+' · Команды Linux';document.title=lastTitle;
  root.className='page-'+kind(s);
  render();catalog();box.scrollTop=y;
  if(!pop&&!mobile.matches&&s==='explain')$('lineIn').focus({preventScroll:true})
 }
 function afterLesson(){if(view){document.title=lastTitle;const y=box.scrollTop;if(['home','practice'].includes(view))render();box.scrollTop=y}}
 function to(s,text,cls=''){return '<button class="'+cls+'" data-view="'+s+'">'+text+'</button>'}
 const leaf=(id,text)=>typeof id==='number'?'<button data-go="'+id+'">'+text+'</button>':to(id,text);
 function heading(text,parent='home',caption=''){
  return '<div class="breadcrumb">'+to(parent,icon('left')+tools[parent])+'</div><h1 class="pageTitle">'+E(text)+'</h1>'+(caption?'<p class="lead">'+E(caption)+'</p>':'')
 }
 function tile(s,desc,col='blue',name=''){
  return to(s,'<i class="tileIcon '+col+'">'+icon(words[kind(s)]||'shell')+'</i><span><b>'+E(name||title(s))+'</b><small>'+E(desc)+'</small></span>'+icon('right'),'module')
 }
 const saveMark=k=>'<button class="icon pin" data-pin="'+k+'" aria-pressed="'+state.pins.includes(k)+'" aria-label="'+(state.pins.includes(k)?'Убрать из закладок':'Добавить в закладки')+'">'+icon('bookmark')+'</button>';
 function refreshPin(k){
  if(state.pins.includes(k))state.pins=state.pins.filter(x=>x!==k);else state.pins.unshift(k);
  save();catalog();
  all('[data-pin="'+k+'"]').forEach(el=>{el.setAttribute('aria-pressed',String(state.pins.includes(k)));el.setAttribute('aria-label',state.pins.includes(k)?'Убрать из закладок':'Добавить в закладки')});
  notify((state.pins.includes(k)?'Добавлено в закладки':'Закладка удалена')+(enabled()?'':' · На время сеанса'))
 }
 function searchExtras(term){
  const alt=Kit.layout(term);
  const parts=term.split(' ').map(stem).filter(s=>!['как','в','на','для','по','и','из','у','к'].includes(s));
  const result=[];
  for(const x of searchable){
   const t=norm(x.title),rate=t===term?102:t===alt?98:t.startsWith(term)?92:t.includes(term)?82:
    parts.length&&parts.every(p=>t.includes(p))?78:x.words.includes(term)?65:parts.length&&parts.every(p=>x.words.includes(p))?51:0;
   if(rate)result.push({x,rate})
  }
  return result.sort((a,b)=>b.rate-a.rate)
 }
 function row(x){
  const attr=x.key?'data-view="'+x.key+'" aria-current="'+(x.key===view)+'"':'data-go="'+x.id+'"';
  return '<button class="entry addition" '+attr+'><strong>'+E(x.title||x.name)+'</strong><small>'+E(x.key&&/^r\d/.test(x.key)?'Задача · '+x.desc:x.desc)+'</small></button>'
 }
 function guess(t){
  if(!/^[a-z][a-z0-9-]{2,21}$/.test(t)||index[t])return '';
  const pick=Object.keys(index).filter(name=>Kit.near(name,t))[0];
  return pick?'<div class="guess">'+leaf(index[pick].id,'Возможно, <b>'+E(pick)+'</b> '+icon('right'))+'</div>':''
 }
 function rows(term,mode,cat,entries,alphabetical){
  if(cat||mode==='recent')return;
  const more=mode==='saved'?state.pins.map(k=>(k[0]==='c'?docs:tasks)[+k.slice(1)]).filter(x=>x&&x.words.includes(term)).map(x=>({x,rate:1})):
    term?searchExtras(term):docs.map(x=>({x,rate:1}));
  for(const {x,rate} of more)entries.push({x,rate,html:row(x)});
  entries.sort((a,b)=>b.rate-a.rate||(alphabetical?(a.x.name||a.x.title).localeCompare(b.x.name||b.x.title,'ru'):0));
  if(mode==='all'&&(!entries.length||entries[0].rate<51)){
   const suggestion=guess(term);if(suggestion)entries.unshift({html:suggestion})
  }
 }
 function suggest(t){
  const term=norm(t),parts=term.split(' ').map(stem),alt=Kit.layout(term),list=searchExtras(term);
  if(!term)return '';
  for(const x of commands){
   const rate=x.names.includes(alt)&&alt!==term?99:searchScore(x,term,parts);
   if(rate)list.push({x,rate})
  }
  list.sort((a,b)=>b.rate-a.rate);
  const shortcut=term.includes(' ')&&index[term.split(' ')[0]]||/[|><]/.test(t);
  const hint=(!list.length||list[0].rate<51)?guess(term):'';
  const results=hint+list.slice(0,7).map(({x})=>row(x)).join('');
  return (shortcut?'<button id="analyzeSearch">'+icon('split')+'Разобрать строку</button>':'')+(results||'<p>Ничего не найдено. Попробуйте другое слово.</p>')
 }
 function searchBar(id,placeholder,value=''){
  return '<div class="queryLine">'+icon('search')+'<input autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" id="'+id+'" aria-label="'+placeholder+'" placeholder="'+placeholder+'" value="'+E(value)+'"><button aria-label="Очистить" class="icon" data-erase="'+id+'" '+(value?'':'hidden')+'>'+icon('x')+'</button></div>'
 }
 function home(){
  const last=state.recent[0]||1;
  const n=state.lastLesson||last,x=Number.isInteger(n)&&n>=1&&n<=commands.length?book[n]:book[1];
  const ongoing=state.lessons[x.id]>0&&state.lessons[x.id]<stepCount(x);
  const done=commands.filter(c=>state.lessons[c.id]===stepCount(c)).length;
  root.innerHTML='<section id="welcome"><div class="scene">'+$('landscape').innerHTML+'</div><div class="welcomeText"><h1>Что нужно сделать?</h1>'+
    '<p>Поиск по командам, примерам и задачам</p>'+searchBar('ask','Например, свободное место',homeTerm)+
    '<div class="shortcuts">'+['ls -lah','ошибки в журнале','USB'].map(s=>'<button data-sample="'+s+'">'+s+'</button>').join('')+'</div></div></section>'+
    '<div id="found" hidden></div><div id="shelf"><div class="sectionLine"><h2>Быстрый доступ</h2>'+to('cards','Все карточки '+icon('right'))+'</div>'+
    '<div class="modules">'+tile('recipes','48 готовых решений для Linux','blue','Подобрать команду')+tile('explain','Что делают ключи и конвейеры','teal')+
    tile('permissions','Калькулятор chmod','purple')+tile('projects','8 сценариев в учебном терминале','amber')+'</div>'+
    '<div class="sectionLine"><h2>'+(ongoing?'Продолжить урок':'Практика')+'</h2>'+to('practice','Все занятия '+icon('right'))+'</div>'+
    '<div class="resume"><div><b><em>$</em> '+E(x.name)+'</b><span>'+E(x.desc)+'</span></div><button data-lesson-open="'+x.id+'" class="primary">'+(ongoing?'Продолжить':state.lessons[x.id]?'Повторить':'Начать урок')+icon('run')+'</button></div>'+
    '<div class="footLinks"><span>Пройдено уроков · '+done+' из 163</span>'+to('transfer',icon('swap')+'Перенос прогресса')+'</div>'+
    (state.recent.length?'<div class="sectionLine"><h2>Недавно открыты</h2></div><div class="recentLine">'+state.recent.slice(0,7).map(n=>leaf(n,E(book[n].name))).join('')+'</div>':'')+
    '<div class="footLinks"><button data-go="0">'+icon('info')+'О справочнике</button><span>0.139.0-ru.4</span></div></div>';
  const input=$('ask');
  function results(){
   homeTerm=input.value;const term=norm(homeTerm);
   $('found').hidden=!term;$('shelf').hidden=!!term;
   $('found').innerHTML=suggest(homeTerm);input.nextElementSibling.hidden=!term
  }
  input.oninput=results;results();
  input.onkeydown=e=>{if(e.key==='Enter'){const b=$('found').querySelector('button');if(b)b.click()}if(e.key==='Escape'){input.value='';results()}};
  action=b=>{
   if(b.dataset.sample){input.value=b.dataset.sample;results();if($('analyzeSearch'))$('analyzeSearch').click();else input.focus()}
   if(b.id==='analyzeSearch'){line=input.value;open('explain')}
  }
 }
 function directory(s){
  const data=s==='recipes'?tasks:docs;
  root.innerHTML=heading(s==='recipes'?'Подобрать команду':'Карточки команд','home',s==='recipes'?'Выберите задачу и подставьте свои значения.':'60 дополнительных команд с короткими примерами для Linux.')+
   '<div class="pairTabs">'+to('recipes','Задачи')+to('cards','Карточки')+'</div>'+
   searchBar('filterIn',s==='recipes'?'Найти задачу':'Название или описание',search[s])+'<div class="chips"></div><div id="collection"></div>';
  const input=$('filterIn');
  function update(){
   root.querySelector('.chips').innerHTML=['',...new Set(data.map(x=>x.group))].map(g=>'<button data-group="'+E(g)+'" aria-pressed="'+(selected[s]===g)+'">'+E(g||'Все')+'</button>').join('');
   search[s]=input.value;input.nextElementSibling.hidden=!input.value;
   const tokens=norm(input.value).split(' ').map(stem);
   const found=data.filter(x=>(!selected[s]||x.group===selected[s])&&tokens.every(t=>x.words.includes(t)));
   $('collection').innerHTML=found.map(x=>'<div class="item">'+to(x.key,'<span><b>'+E(x.title)+'</b><small>'+E(s==='recipes'?x.group+' · '+recipes[+x.key.slice(1)].code.split(' ')[0]:x.desc)+'</small></span>')+saveMark(x.key)+'</div>').join('')||'<div class="empty">Ничего не найдено.<button data-group="">Сбросить фильтры</button></div>'
  }
  input.oninput=update;input.onkeydown=e=>{if(e.key==='Enter'){const b=$('collection').querySelector('[data-view]');if(b)b.click()}};
  action=b=>{if(b.dataset.group!==undefined){selected[s]=b.dataset.group;if(!selected[s])input.value='';update()}};update()
 }
 function commandBox(s){
  return '<div class="block cmd canExplain"><pre><code>'+E(s)+'</code></pre><button class="icon decode" title="Разобрать" aria-label="Разобрать команду">'+icon('split')+'</button><button class="icon copy" title="Копировать" aria-label="Копировать">'+icon('copy')+'</button></div>'
 }
 function detail(key){
  const i=+key.slice(1),isR=key[0]==='r',x=isR?recipes[i]:pocket[i],parent=kind(key);
  root.innerHTML='<div class="breadcrumb">'+to(parent,icon('left')+tools[parent])+saveMark(key)+'</div>'+
   '<div class="groupName">'+E(isR?x.group:x.cat)+'</div><h1 class="pageTitle">'+E(isR?x.title:x.name)+'</h1>'+
   (!isR?'<p class="lead">'+E(x.desc)+'</p>'+x.examples.map(([s,t])=>'<p class="exTitle">'+E(t)+'</p>'+commandBox(s)).join('')+'<div class="callout">'+icon('bulb')+'<span>'+E(x.tip)+'</span></div>':
    '<p class="lead">'+E(x.note)+'</p><div id="fields">'+Object.entries(x.fields).map(([k,[name,v]])=>'<label>'+E(name)+'<input type="text" spellcheck="false" autocapitalize="off" autocomplete="off" maxlength="160" data-field="'+k+'" value="'+E(v)+'"></label>').join('')+'</div>'+
    (x.warn?'<div class="callout caution">'+icon('alert')+'<span>'+E(x.warn)+'</span></div>':'')+
    '<div id="assembled" aria-live="polite"></div><div class="inlineTools"><button id="readParts">'+icon('split')+'Разобрать</button>'+(Object.keys(x.fields).length?'<button id="restoreFields">'+icon('retry')+'Сбросить</button>':'')+'</div>')+
   '<div id="relatedLinks"></div>';
  if(!isR)return;
  const inputs=all('[data-field]',root);
  function update(){
   const data={};for(const input of inputs)data[input.dataset.field]=input.value;
   buffers[key]=data;const result=Kit.prepare(x,data);
   $('assembled').innerHTML=result.error?'<div class="callout caution">'+E(result.error)+'</div>':commandBox(result.code);
   $('readParts').disabled=!!result.error;
   const links=Array.from(new Set(x.code.split(/\s*(?:\||&&)\s*/).map(s=>s.split(' ')[0]).filter(c=>index[c])));
   $('relatedLinks').innerHTML=links.length?'<div class="sectionLine"><h2>Как это работает</h2></div><div class="recentLine">'+links.map(c=>leaf(index[c].id,E(c))).join('')+'</div>':''
  }
  for(const input of inputs){if(buffers[key])input.value=buffers[key][input.dataset.field];input.oninput=update}
  update();action=b=>{
   if(b.id==='restoreFields'){for(const input of inputs)input.value=x.fields[input.dataset.field][1];update()}
   if(b.id==='readParts')$('assembled').querySelector('.decode').click()
  }
 }
 function explain(){
  root.innerHTML=heading('Разбор команды','home','Вставьте одну строку. Разбор выполняется на устройстве без запуска команды.')+
   '<div class="editor"><b>$</b><textarea id="lineIn" aria-label="Команда для разбора" rows="2" maxlength="2048" autocapitalize="off" spellcheck="false" placeholder="ls -lah /var/log"></textarea><button class="icon" data-erase="lineIn" aria-label="Очистить строку">'+icon('x')+'</button></div>'+
   '<div class="chips examples">'+['ls -lah','grep -in ERROR events.log | head -n 3','chmod 640 notes.txt'].map(s=>'<button data-fill="'+s+'">'+s+'</button>').join('')+'</div>'+
   '<button class="primary" id="tryLine" hidden>'+icon('shell')+'В учебный терминал</button><div id="analysis" aria-live="polite"></div><p class="disclaimer">Разбор охватывает распространённые конструкции. Подстановки, псевдонимы и вложенные выражения могут менять поведение. Проверяйте команды перед запуском.</p>'+to('permissions',icon('shield')+'Калькулятор chmod','linkTool');
  const input=$('lineIn');input.value=line||'ls -lah';
  function update(){
   line=input.value;const r=Explain.parse(line,index);
   const preview=line.trim();
   // Пробная проверка в новой модели. Нет доступа к оболочке и к файлам устройства.
   $('tryLine').hidden=!!r.error||!preview||preview.length>256||!!Sandbox.create().run(preview).error;
   $('analysis').innerHTML=r.error?'<div class="callout caution">'+E(r.error)+'</div>':(r.warnings.map(x=>'<div class="callout caution">'+icon('alert')+'<span>'+E(x)+'</span></div>').join('')+
    r.parts.map(p=>'<div class="tokenRow"><div><code>'+E(p.text)+'</code><small>'+E(p.kind)+'</small></div><div>'+E(p.note)+(p.id?leaf(p.id,'В справочнике '+icon('right')):'')+'</div></div>').join(''))
  }
  input.oninput=update;update();
  action=b=>{
   if(b.dataset.fill){input.value=b.dataset.fill;update()}
   if(b.id==='tryLine'){
    const cmd=index[line.trim().replace(/^\$\s+/,'').split(/\s+/)[0]];school.free(line.trim(),cmd&&cmd.id)
   }
  };
 }
 function permissions(){
  root.innerHTML=heading('Права доступа','home','Выберите, кому разрешено читать, изменять и запускать файл. Можно сразу ввести три цифры.')+
   '<div class="permDemo"><input id="octal" inputmode="numeric" aria-label="Восьмеричный режим" maxlength="3" value="640"><output id="symbolic"></output></div>'+
   '<div class="permGrid"><span></span><b>Чтение<small>r · 4</small></b><b>Запись<small>w · 2</small></b><b>Запуск<small>x · 1</small></b>'+
   ['Владелец','Группа','Остальные'].map((who,r)=>'<strong>'+who+'</strong>'+['чтение','запись','запуск'].map((s,c)=>'<button data-bit="'+(r*3+c)+'" aria-label="'+who+', '+s+'">'+icon('check')+'</button>').join('')).join('')+'</div>'+
   '<div class="chips">'+['600','640','644','700','755'].map(v=>'<button data-preset="'+v+'">'+v+'</button>').join('')+'</div><div id="permOut"></div>'+
   '<p class="disclaimer">Для каталога x означает право прохода. Калькулятор показывает базовые права Unix без специальных битов и ACL.</p><div class="recentLine">'+leaf(106,'Глава chmod')+leaf(101,'Глава chown')+'</div>';
  const oct=$('octal');
  function update(){
   const valid=/^[0-7]{3}$/.test(oct.value);
   const flags=Array.from(oct.value,d=>[4,2,1].map((k,i)=>+d&k?'rwx'[i]:'-').join('')).join('');
   $('symbolic').textContent=valid?flags:'—';
   for(const b of all('[data-bit]',root)){b.disabled=!valid;b.setAttribute('aria-pressed',String(valid&&flags[b.dataset.bit]!=='-'))}
   for(const b of all('[data-preset]',root))b.setAttribute('aria-pressed',String(oct.value===b.dataset.preset));
   $('permOut').innerHTML=valid?commandBox('chmod '+oct.value+' notes.txt')+((+oct.value[2]&2)?'<div class="callout caution">Все пользователи получат право изменять файл.</div>':''):'<p class="callout caution">Введите три цифры от 0 до 7.</p>'
  }
  oct.oninput=update;update();action=b=>{
   if(b.dataset.preset)oct.value=b.dataset.preset;
   else if(b.dataset.bit!==undefined){const i=+b.dataset.bit,d=oct.value.split('');d[Math.floor(i/3)]^=[4,2,1][i%3];oct.value=d.join('')}
   else return;
   update()
  }
 }
 function practice(){
  const done=commands.filter(x=>state.lessons[x.id]===stepCount(x)).length,
   solved=Object.values(state.lessons).reduce((a,b)=>a+b,0),ran=state.runs.reduce((a,b)=>a+b,0);
  root.innerHTML=heading('Практика')+
   '<div class="score"><div><b>'+done+' / 163</b><span>Уроки</span></div><div><b>'+solved+' / 383</b><span>Задания</span></div><div><b>'+ran+' / 37</b><span>Шаги практикумов</span></div></div>'+
   '<div class="modules"><button class="module" id="course"><i class="tileIcon blue">'+icon('cap')+'</i><span><b>Уроки по командам</b><small>Проверка знаний и ввод команд</small></span>'+icon('right')+'</button>'+
   '<button class="module" id="play"><i class="tileIcon teal">'+icon('shell')+'</i><span><b>Свободный терминал</b><small>Своя папка для экспериментов</small></span>'+icon('right')+'</button>'+
   tile('quiz','10 случайных вопросов','purple')+tile('errors',state.wrong.length?'Повторить вопросов · '+state.wrong.length:'Здесь появятся сложные вопросы','amber')+'</div>'+
   '<div class="sectionLine"><h2>Практикумы</h2>'+to('projects','Все 8 '+icon('right'))+'</div>'+projectList(3)+
   '<div class="footLinks">'+to('transfer',icon('swap')+'Перенос прогресса')+'</div>';
  $('course').onclick=()=>school.openLesson(null,true);$('play').onclick=()=>school.free()
 }
 function projectList(n){
  const indices=projects.map((x,i)=>i);
  if(n<projects.length)indices.sort((a,b)=>Number(state.runs[b]>0&&state.runs[b]<projects[b].steps.length)-Number(state.runs[a]>0&&state.runs[a]<projects[a].steps.length));
  return '<div class="pathList">'+indices.slice(0,n).map(i=>{
   const x=projects[i],done=state.runs[i],count=x.steps.length;
   return to('p'+i,'<i class="tileIcon '+['teal','blue','purple','amber'][i%4]+'">'+icon(x.icon)+'</i><span><b>'+E(x.name)+'</b><small>'+E(x.desc)+'</small></span><strong>'+(done===count?icon('check'):done+' / '+count)+'</strong>','module')
  }).join('')+'</div>'
 }
 function project(i){
  const x=projects[i],size=x.steps.length;
  let step=state.runs[i],last='',hint=0;
  function draw(){
   hint=0;box.scrollTop=0;
   root.innerHTML=heading(x.name,'projects')+'<div class="stepDots">'+x.steps.map((_,n)=>'<i class="'+(n<step?'past':n===step?'now':'')+'"></i>').join('')+'</div><div id="mission"></div>';
   const stage=$('mission');
   if(step===size){
    stage.innerHTML='<div class="missionEnd">'+icon('check')+'<h2>Практикум пройден</h2><p>Все шаги выполнены. Вот команды, которые решают задачу.</p></div>'+
     x.steps.map(r=>commandBox(r[1])).join('')+'<div class="inlineTools"><button id="restart">'+icon('retry')+'Повторить</button>'+to(i+1<projects.length?'p'+(i+1):'projects',(i+1<projects.length?'Следующий':'Все практикумы')+icon('right'))+'</div>';
    $('restart').onclick=()=>{step=0;last='';draw()};return
   }
   const [q,a,h,why]=x.steps[step],sim=Kit.replay(x,step);
   stage.innerHTML='<div class="kind">Шаг '+(step+1)+' из '+size+'</div><h2>'+E(q)+'</h2>'+
    '<div class="machine"><div class="machineHead">'+icon('folder')+'<span id="taskFolder">'+E(sim.folder)+'</span></div>'+
    '<div id="taskOutput" role="log"><div class="listing">'+E(sim.files||'Папка пуста')+'</div></div>'+
    '<div class="line"><strong>$</strong><input id="taskLine" autocorrect="off" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="256" enterkeyhint="go" aria-label="Команда" placeholder="Введите команду"><button id="taskRun" aria-label="Проверить">'+icon('run')+'</button></div></div>'+
    '<div class="keypad" id="parts"></div><div class="assist"><button id="helpStep">'+icon('bulb')+'Подсказка</button><button id="lastStep" '+(!step?'hidden':'')+'>'+icon('left')+'Шаг назад</button></div>'+
    '<div id="stepReply" aria-live="polite"></div><p class="disclaimer">Учебная папка. На следующий шаг переходят только изменения из верного решения.</p>';
   const input=$('taskLine'),output=$('taskOutput'),reply=$('stepReply'),pad=$('parts');
   const bits=Array.from(new Set(a.split(' ').concat(['ls','pwd','cat']))).sort();
   pad.innerHTML=bits.map((s,k)=>'<button data-add="'+k+'">'+E(s)+'</button>').join('')+'<button id="taskErase" aria-label="Убрать последнее слово">'+icon('erase')+'</button>';
   const set=s=>{input.value=s.slice(0,256);input.scrollLeft=input.scrollWidth;if(!mobile.matches)input.focus()};
   pad.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    const prev=input.value.trim();set(b.id==='taskErase'?prev.split(/\s+/).slice(0,-1).join(' '):(prev+' '+bits[b.dataset.add]).trim())};
   $('helpStep').onclick=()=>{
    if(hint===2)set(a);
    reply.innerHTML='<div class="callout">'+icon('bulb')+'<div>'+E(hint?'Пример решения':h)+(hint?' <code>'+E(a)+'</code>':'')+'</div></div>';
    $('helpStep').textContent=hint?'Подставить':'Показать решение';hint=Math.min(2,hint+1)
   };
   $('lastStep').onclick=()=>{if(step>0)step--;draw()};
   function run(){
    const s=input.value.trim();if(!s){input.focus();return}
    const {user,ok}=Kit.grade(x,step,s),r=user.result;last=s;
    output.innerHTML='<div class="entered">$ '+E(s)+'</div><div class="'+(r.error?'issue':'')+'">'+E(r.text||user.files||'Папка пуста')+'</div>';
    if(!ok){
     reply.innerHTML='<div class="callout caution">'+icon('alert')+'<span>'+E(h)+' Попробуйте ещё раз.</span></div>';
     if(!r.error)input.value='';else input.select();
     return
    }
    state.runs[i]=Math.max(step+1,state.runs[i]);save();
    input.blur();pad.hidden=true;root.querySelector('.line').hidden=true;root.querySelector('.assist').hidden=true;
    $('taskFolder').textContent=user.folder;
    reply.innerHTML='<div class="callout pass">'+icon('check')+'<span>'+E(why)+'</span></div><button id="continueRun" class="primary">'+(step+1===size?'Итоги':'Дальше')+icon('run')+'</button>';
    $('continueRun').onclick=()=>{step++;draw()};$('continueRun').focus();$('continueRun').scrollIntoView({block:'nearest'})
   }
   $('taskRun').onclick=run;input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();run()}if(e.key==='ArrowUp'){e.preventDefault();set(last)}};
   if(!mobile.matches)input.focus({preventScroll:true})
  }
  draw()
 }
 function quiz(errors){
  const pool=errors?state.wrong.slice():commands.map(x=>[(x.id-1)*2,(x.id-1)*2+1]).flat();
  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  const keys=shuffle(pool).slice(0,10);let i=0,correct=0;
  function draw(){
   box.scrollTop=0;
   root.innerHTML=heading(errors?'Работа над ошибками':'Блиц-тест','practice')+'<div id="testArea"></div>';
   const target=$('testArea');
   if(!keys.length){target.innerHTML='<div class="callout pass">'+icon('check')+'<span>Сейчас нет вопросов для повторения. Здесь сохраняются ошибки из уроков и блиц-тестов.</span></div>'+to('quiz','Начать блиц-тест','primary');return}
   if(i===keys.length){
    target.innerHTML='<h2>Верно '+correct+' из '+i+'</h2><div class="modules">'+(state.wrong.length?tile('errors','Вопросов для повтора · '+state.wrong.length,'amber'):'')+tile('quiz','Новая подборка из 10 вопросов','blue')+'</div>';return
   }
   const k=keys[i],x=book[1+Math.floor(k/2)],row=x.tasks[k%2],choices=shuffle([1,2,3]);
   target.innerHTML='<div class="kind">Вопрос '+(i+1)+' из '+keys.length+' · '+E(x.name)+'</div><h2>'+E(row[0]).replace(/`([^`]+)`/g,'<code>$1</code>')+'</h2><div id="choices">'+choices.map((v,j)=>'<button class="answer"><span>'+(j+1)+'</span><b>'+E(row[v])+'</b></button>').join('')+'</div><div id="reason" aria-live="polite"></div>';
   const buttons=all('.answer',target);
   buttons.forEach((b,j)=>b.onclick=()=>{
    const right=choices[j]===1;
    if(right){correct++;state.wrong=state.wrong.filter(n=>n!==k)}
    else{if(!state.wrong.includes(k))state.wrong.push(k);b.classList.add('wrong')}
    save();buttons.forEach((el,n)=>{el.disabled=true;if(choices[n]===1)el.classList.add('correct')});
    $('reason').innerHTML='<div class="callout '+(right?'pass':'caution')+'"><div><b>'+(right?'Верно!':'Правильный ответ — '+E(row[1])+'.')+'</b> '+E(row[4]).replace(/`([^`]+)`/g,'<code>$1</code>')+'</div></div><button class="primary" id="nextQ">'+(i+1===keys.length?'Итоги':'Дальше')+icon('run')+'</button>';
    $('nextQ').onclick=()=>{i++;draw()};$('nextQ').focus()
   })
  }
  draw()
 }
 function transferPage(){
  root.innerHTML=heading('Перенос прогресса','home','Сохраните код и вставьте его на другом устройстве. В нём только номера закладок, прочитанных глав, шагов и вопросов для повтора.')+
   '<h2>С этого устройства</h2><div id="codeBox" class="block out"><pre><code>'+transfer.encode()+'</code></pre><button class="icon copy" title="Копировать код" aria-label="Копировать код">'+icon('copy')+'</button></div>'+
   '<h2>На это устройство</h2><label for="importCode">Вставьте код из другого справочника</label><textarea id="importCode" autocomplete="off" spellcheck="false" rows="3" maxlength="24000" placeholder="LR4-…"></textarea>'+
   '<p class="disclaimer">При объединении сохраняются все закладки и лучший результат каждого урока. Локальные настройки и история поиска не переносятся.</p>'+
   '<button id="applyCode" class="primary">Объединить результаты</button><div id="importResult" role="status"></div>';
  $('applyCode').onclick=()=>{
   let tmp;
   try{tmp=transfer.decode($('importCode').value.trim())}catch(e){$('importResult').textContent='Код не распознан. Проверьте, что скопировали его целиком.';return}
   transfer.merge(tmp);save();sync();catalog();school.labels();$('codeBox').querySelector('code').textContent=transfer.encode();$('importCode').value='';
   $('importResult').textContent=enabled()?'Готово. Результаты объединены.':'Результаты объединены до закрытия страницы. Хранилище недоступно.'
  }
 }
 function render(){
  action=null;
  if(view==='home')home();
  else if(view==='practice')practice();
  else if(view==='cards'||view==='recipes')directory(view);
  else if(view==='explain')explain();
  else if(view==='permissions')permissions();
  else if(view==='projects')root.innerHTML=heading('Практикумы','practice','Выполните задачу по шагам в одной учебной папке.')+projectList(8);
  else if(view==='errors'||view==='quiz')quiz(view==='errors');
  else if(view==='transfer')transferPage();
  else if(view[0]==='p')project(+view.slice(1));
  else detail(view)
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||school.visible())return;
  if(b.dataset.view){
   if(b.dataset.view==='home')homeTerm='';
   open(b.dataset.view);return
  }
  if(b.classList.contains('decode')){line=b.parentNode.querySelector('code').textContent.trim();open('explain');return}
  if(b.dataset.pin){refreshPin(b.dataset.pin);return}
  if(b.dataset.erase){const f=$(b.dataset.erase);f.value='';f.oninput();f.focus();return}
  if(b.dataset.lessonOpen){school.openLesson(+b.dataset.lessonOpen);return}
  if(action&&root.contains(b))action(b)
 });
 return {open,home:()=>{homeTerm='';open('home')},valid,active:()=>view,hide,rows,afterLesson}
}
