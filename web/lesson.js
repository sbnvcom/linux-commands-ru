'use strict';
function setupLessons({$,all,icon,book,state,save,enabled,go,current,commands,label,resetTitle,inStudio}){
 const screen=$('school'),scroll=$('lessonScroll'),stage=$('challenge'),reply=$('reply'),query=$('sQuery');
 const narrow=matchMedia('(max-width:800px)'),digits=n=>Number.isInteger(n)&&n>=1&&n<=commands.length;
 let id=1,step=0,filter='all',answered=false,from=null,free=false,play=null,finishTo=0,hasEntry=false,directFree=false;
 const progress={};
 const visible=()=>!screen.hidden, length=x=>x.labs.length+x.tasks.length;
 for(const x of commands){
  const n=state.lessons&&state.lessons[x.id];
  progress[x.id]=Number.isInteger(n)&&n>=0&&n<=length(x)?n:0
 }
 state.lessons=progress;
 const complete=x=>progress[x.id]===length(x);
 const count=()=>commands.filter(complete).length;
 const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const mark=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>');
 const shuffle=arr=>{const out=arr.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out};
 const resume=()=>digits(state.lastLesson)&&!complete(book[state.lastLesson])?state.lastLesson:(commands.find(x=>!complete(x))||book[1]).id;
 function labels(){
  const n=current(),cmd=digits(n),done=cmd&&complete(book[n]),started=cmd&&progress[n]>0;
  $('schoolCount').textContent=count()+' / '+commands.length;
  for(const el of all('[data-start]')){
   const text=!cmd?'К урокам':done?'Повторить':started?'Продолжить':'Начать урок';
   el.innerHTML=icon(done?'check':cmd&&book[n].labs.length?'shell':'cap')+text;
   el.title=cmd?book[n].name+' · '+progress[n]+' из '+length(book[n]):'Интерактивные уроки'
  }
 }
 function total(){
  const n=count();$('completed').textContent=n+' из '+commands.length;
  $('lessonBar').style.width=n*100/commands.length+'%';labels()
 }
 function syllabus(reveal=false){
  const term=query.value.trim().toLowerCase().replace(/ё/g,'е');
  $('sClear').hidden=!query.value;
  all('[data-filter]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.filter===filter)));
  const list=$('sList'),y=list.scrollTop,lessons=commands.filter(x=>(filter==='all'||filter==='lab'&&x.labs.length||filter==='todo'&&!complete(x))&&(!term||x.words.includes(term)));
  if(term)lessons.sort((a,b)=>Number(b.names.includes(term))-Number(a.names.includes(term))||Number(b.name.startsWith(term))-Number(a.name.startsWith(term)));
  list.innerHTML=lessons.map(x=>'<button class="lessonRow" data-lesson="'+x.id+'" aria-current="'+(x.id===id)+'">'+
   '<span class="status '+(complete(x)?'passed':'')+'">'+icon(complete(x)?'check':x.labs.length?'shell':'cap')+'</span>'+
   '<b>'+esc(x.name)+'</b><small>'+progress[x.id]+' / '+length(x)+'</small></button>').join('')||
   '<div class="empty">'+(term?'Урок не найден.':filter==='todo'?'Вы прошли все уроки!':'Нет уроков.')+'<button id="sReset">Все уроки</button></div>';
  list.scrollTop=y;
  const item=list.querySelector('[aria-current=true]');
  if(reveal&&item)list.scrollTop=item.offsetTop-list.clientHeight/2+item.clientHeight/2
 }
 function showList(open){
  screen.classList.toggle('choosing',open);
  $('showLessons').setAttribute('aria-expanded',String(open));
  $('showLessons').innerHTML=icon(open?'x':'list')+(open?'К уроку':'Все уроки');
  if(open){syllabus(true);$('showLessons').focus()}else{query.blur();scroll.focus()}
 }
 $('showLessons').onclick=()=>showList(!screen.classList.contains('choosing'));
 $('labTheme').onclick=()=>{$('theme').click();theme()};
 function theme(){$('labTheme').innerHTML=$('theme').innerHTML;label($('labTheme'),$('theme').title)}
 query.oninput=()=>{syllabus();$('sList').scrollTop=0};
 query.onkeydown=e=>{if(e.key==='Enter'){const el=$('sList').querySelector('[data-lesson]');if(el)el.click()}};
 $('sClear').onclick=()=>{query.value='';query.oninput();query.focus()};
 all('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;query.oninput()});
 $('sList').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='sReset'){query.value='';filter='all';query.oninput();return}
  switchLesson(Number(b.dataset.lesson))
 };
 function navigation(push){
  try{
   history[push?'pushState':'replaceState']({lesson:id},'','#lesson-'+id);
   if(push)hasEntry=true
  }catch(e){hasEntry=false}
 }
 function open(n,push,list){
  if(!digits(n))return;
  $('backBook').innerHTML=icon('left')+(inStudio()?'Назад':'К книге');
  from=document.activeElement;free=false;play=null;finishTo=0;
  query.value='';filter='all';id=n;
  if(push)navigation(true);
  document.body.classList.add('learning');screen.hidden=false;
  theme();switchLesson(n,false);if(list&&narrow.matches)showList(true);
 }
 function switchLesson(n,replace=true){
  if(!digits(n))return;
  directFree=false;free=false;id=n;state.lastLesson=n;save();if(replace)navigation(false);
  document.title=book[n].name+' · Тренажёр Linux';
  showList(false);step=complete(book[n])?0:progress[n];total();syllabus(true);draw()
 }
 function leave(){
  if(!visible())return;
  play=null;free=false;screen.hidden=true;document.body.classList.remove('learning');
  stage.innerHTML='';reply.innerHTML='';document.title=book[current()].name+' · Команды Linux';
  resetTitle();labels();if(from&&from.isConnected)from.focus({preventScroll:true});
  if(finishTo){const n=finishTo;finishTo=0;if(n!==current()||inStudio())go(n)}
 }
 function close(force=false){
  if(!force&&narrow.matches&&screen.classList.contains('choosing')){showList(false);return}
  if(free&&!directFree&&!force){togglePractice();return}
  if(hasEntry){history.back();return}
  try{history.replaceState({id:current()},'','#'+current())}catch(e){}
  leave()
 }
 function pop(x){
  if(digits(x.lesson)){if(visible())switchLesson(x.lesson,false);else open(x.lesson,false,false);hasEntry=true;return true}
  if(visible()){leave();return true}
  return false
 }
 function direct(){
  const n=Number(location.hash.slice(8));
  if(!digits(n))return;
  try{history.replaceState({id:current()},'','#'+current())}catch(e){}
  open(n,true,false)
 }
 $('backBook').onclick=()=>close(true);
 $('related').onclick=()=>{finishTo=id;close(true)};
 $('schoolOpen').onclick=()=>open(resume(),true,false);
 document.addEventListener('click',e=>{if(e.target.closest('[data-start]'))open(digits(current())?current():resume(),true,!digits(current()))});
 narrow.addListener(()=>{if(visible())showList(false)});
 function ribbon(){
  const x=book[id],size=length(x);
  $('stepInfo').textContent='Задание '+Math.min(size,step+1)+' из '+size;
  $('steps').innerHTML=Array.from({length:size},(_,i)=>'<button data-step="'+i+'" aria-label="Задание '+(i+1)+'" class="'+(i<progress[id]?'solved ':'')+(i===step?'present':'')+'" '+(i>progress[id]?'disabled':'')+'><i></i></button>').join('')
 }
 $('steps').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){step=Number(b.dataset.step);draw()}};
 function togglePractice(){
  showList(false);free=!free;
  if(!free)directFree=false;
  if(!free)step=complete(book[id])?Math.min(step,length(book[id])):progress[id];
  draw()
 }
 $('playground').onclick=togglePractice;
 function draw(){
  const x=book[id],lab=x.labs[step],row=x.tasks[step-x.labs.length];
  answered=false;reply.hidden=true;reply.innerHTML='';$('after').hidden=true;
  $('related').innerHTML=icon('book')+'<span>'+esc(x.name)+'</span>';label($('related'),'Открыть главу '+x.name);
  $('playground').innerHTML=icon(free?'cap':'shell')+(free?'К уроку':'Терминал');
  $('playground').setAttribute('aria-pressed',String(free));
  $('steps').hidden=free;
  $('lessonBox').classList.toggle('freeMode',free);
  if(free){
   document.title='Свободный терминал · Команды Linux';
   $('stepInfo').textContent='Свободный режим';
   stage.innerHTML='<h2 id="prompt" tabindex="-1">Учебный терминал</h2><p class="playNote">Попробуйте <code>ls -a</code> или <code>cat notes.txt</code>. Команда <code>help</code> покажет, что доступно.</p><div id="exercise"></div>';
   $('safe').innerHTML=icon('shield')+'<span>Это модель Linux с ограниченным набором команд и параметров. Учебная папка сохраняется до выхода из тренажёра. Данные устройства не меняются.</span>';
   if(!play)play=Sandbox.create();
   terminal(null);scroll.scrollTop=0;return
  }
  document.title=book[id].name+' · Тренажёр Linux';
  ribbon();
  const isEnd=step>=length(x);
  $('safe').innerHTML=icon('shield')+'<span>'+(enabled()?(lab?'Учебный терминал. Файлы устройства в безопасности. Введите <code>help</code> для списка команд.':'Результаты сохраняются на этом устройстве. Команды на нём не запускаются.'):'Хранилище недоступно. Прогресс сохранится до закрытия страницы.')+'</span>';
  if(isEnd){summary(x)}else{
   stage.innerHTML='<div class="kind">'+icon(lab?'shell':'cap')+(lab?'Учебный терминал':'Выберите один ответ')+'</div><h2 tabindex="-1" id="prompt">'+mark(lab?lab.question:row[0])+'</h2><div id="exercise"></div>';
   if(lab)terminal(lab);else options(row);
   $('prompt').focus({preventScroll:true});
   if(lab&&!narrow.matches&&!matchMedia('(pointer:coarse)').matches)$('command').focus({preventScroll:true})
  }
  scroll.scrollTop=0
 }
 function summary(x){
  const rest=commands.slice(id).concat(commands.slice(0,id-1));
  const next=rest.find(t=>(filter!=='lab'||t.labs.length)&&!complete(t))||rest.find(t=>!complete(t));
  $('stepInfo').textContent='Пройдено '+length(x)+' из '+length(x);
  stage.innerHTML='<div class="resultScreen"><div class="badge">'+$('brand').querySelector('svg').outerHTML+icon('check')+'</div><h2 tabindex="-1" id="congrats">'+(count()===commands.length?'Все уроки пройдены!':'Урок пройден!')+'</h2>'+
   '<p>Вы выполнили все задания по <b>'+esc(x.name)+'</b>. Пройдено уроков — '+count()+' из '+commands.length+'.</p>'+
   (next?'<button class="primary" id="moreLesson">Следующий урок · '+esc(next.name)+icon('run')+'</button>':'')+
   '<div><button id="again">'+icon('retry')+'Повторить</button><button id="readIt">'+icon('book')+'К главе</button></div></div>';
  if(next)$('moreLesson').onclick=()=>{query.value='';switchLesson(next.id)};
  $('again').onclick=()=>{step=0;draw()};$('readIt').onclick=$('related').onclick;
  $('congrats').focus()
 }
 function feedback(kind,txt){
  reply.hidden=false;reply.className=kind;
  reply.innerHTML=icon(kind==='ok'?'check':kind==='hint'?'bulb':'alert')+'<div>'+txt+'</div>'
 }
 function reveal(what){
  requestAnimationFrame(()=>{
   const rect=what.getBoundingClientRect(),area=scroll.getBoundingClientRect();
   if(rect.bottom>area.bottom-12)scroll.scrollTop+=rect.bottom-area.bottom+20
  })
 }
 function pass(explain){
  answered=true;
  progress[id]=Math.max(progress[id],step+1);save();total();syllabus();ribbon();
  feedback('ok','<b>Верно!</b> '+mark(explain));
  $('after').hidden=false;
  $('advance').innerHTML=(step+1===length(book[id])?'Итоги урока':'Дальше')+icon('run');
  $('advance').focus({preventScroll:true});reveal($('after'))
 }
 $('advance').onclick=()=>{if(answered){step++;draw()}};
 function options(row){
  const area=$('exercise'),items=shuffle([1,2,3]),code=items.every(i=>!/[а-яё]/i.test(row[i]));
  area.innerHTML='<div id="options">'+items.map((v,i)=>'<button class="answer'+(code?' asCode':'')+'"><span>'+(i+1)+'</span><b>'+esc(row[v])+'</b></button>').join('')+'</div>';
  const buttons=all('.answer',area);
  buttons.forEach((b,index)=>b.onclick=()=>{
   if(answered||b.disabled)return;
   if(items[index]===1){
    b.classList.add('correct');b.firstChild.innerHTML=icon('check');
    buttons.forEach(a=>a.disabled=true);pass(row[4])
   }else{
    const key=(id-1)*2+step-book[id].labs.length;
    if(!state.wrong.includes(key)){state.wrong.push(key);save()}
    b.classList.add('wrong');b.firstChild.innerHTML=icon('x');b.disabled=true;
    feedback('mistake','Этот вариант не подходит. Попробуйте ещё раз или откройте главу '+esc(book[id].name)+' с помощью кнопки вверху.');
    const next=buttons.find(a=>!a.disabled);if(next)next.focus({preventScroll:true});reveal(reply)
   }
  })
 }
 function terminal(lab){
  const sim=free?play:Sandbox.create(),goal=free?null:Sandbox.create().run(lab.answer);
  const keys=free?[]:Array.from(new Set(lab.answer.split(' ').concat(lab.extra)));
  const order=free?['ls','-la','pwd','cd','docs','..','cat','notes.txt','|','wc','-l','help']:[keys[0]].concat(shuffle(keys.slice(1)));
  const area=$('exercise');
  area.innerHTML='<div class="machine"><div class="machineHead">'+icon('folder')+'<span id="cwd"></span><button id="refreshLab">'+icon('retry')+'Сбросить</button></div>'+
   '<div id="output" role="log" aria-label="Результат"></div><div class="line"><strong>$</strong><input id="command" aria-label="Команда" maxlength="256" placeholder="Введите команду" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="go" dir="ltr"><button id="run" aria-label="Выполнить команду" title="Выполнить команду">'+icon('run')+'</button></div></div>'+
   '<div class="keypad">'+order.map((s,i)=>'<button data-part="'+i+'">'+esc(s)+'</button>').join('')+'<button id="erase" aria-label="Убрать последнее слово">'+icon('erase')+'</button></div>'+
   '<div class="assist"><button id="tips">'+icon('bulb')+'Подсказка</button><button id="files">'+icon('folder')+'Файлы</button></div>';
  const input=$('command'),out=$('output'),pad=area.querySelector('.keypad'),assist=area.querySelector('.assist');
  const used=[];let pos=0,help=0;
  function location(){$('cwd').textContent=sim.folder()}
  function append(text,cls){
   const el=document.createElement('div');el.className=cls;el.textContent=text;out.appendChild(el);
   if(out.childElementCount>32)out.firstChild.remove();out.scrollTop=out.scrollHeight
  }
  function focus(){if(!narrow.matches&&!matchMedia('(pointer:coarse)').matches)input.focus({preventScroll:true})}
  function fill(s){input.value=s.slice(0,256);input.scrollLeft=input.scrollWidth;focus()}
  location();
  if(free){
   $('tips').innerHTML=icon('list')+'Команды';
   append('anna@linux-lab  '+sim.folder(),'listing');focus()
  }
  if(!free&&lab.answer==='clear')append('anna@linux-lab  ~/lab\n$ pwd\n/home/anna/lab','');
  $('refreshLab').onclick=()=>{if(free)play=null;draw()};
  $('files').onclick=()=>{append(sim.folder()+'  →  '+(sim.files()||'пусто'),'listing');focus()};
  $('tips').onclick=()=>{
   if(free){append(sim.run('help').text,'listing');focus();return}
   if(!help){feedback('hint',mark(lab.hint));$('tips').innerHTML=icon('bulb')+'Показать решение';help=1}
   else{feedback('hint','Попробуйте <code>'+esc(lab.answer)+'</code>');$('tips').innerHTML=icon('shell')+'Подставить';if(help===2)fill(lab.answer);help=2}
   reveal(reply)
  };
  pad.onclick=e=>{
   const b=e.target.closest('button');if(!b||answered)return;
   if(input.selectionStart===0&&input.selectionEnd===input.value.length&&input.value.length&&b.id!=='erase')input.value='';
   if(b.id==='erase')fill(input.value.trim().split(/\s+/).slice(0,-1).join(' '));
   else fill((input.value.trim()+' '+order[Number(b.dataset.part)]).trim())
  };
  function run(){
   if(answered)return;
   const line=input.value.trim();if(!line){input.focus();return}
   const r=sim.run(line);used.push(line);pos=used.length;
   if(!r.error&&r.cmd==='clear')out.innerHTML='';else append('$ '+line,'entered');
   if(r.text){
    append(r.text,r.error?'issue':'');
    if(r.cmd==='help'||r.cmd==='ls'&&r.flags.includes('l')){
     const block=out.lastChild;
     if(block&&block.clientHeight>out.clientHeight)out.scrollTop=Math.max(0,out.scrollHeight-block.clientHeight-21)
    }
   }
   location();
   if(free){fill('');return}
   if(Sandbox.matches(r,goal)){
    if(!r.text&&r.cmd!=='clear')append(r.cmd==='cd'?sim.folder():sim.files()||'Папка пуста','listing');
    input.value='';input.blur();area.querySelector('.line').hidden=true;pad.hidden=true;assist.hidden=true;
    pass(lab.why)
   }else{
    if(r.error){feedback('mistake','Исправьте команду и повторите попытку.');input.select()}
    else{
     input.value='';
     let advice='Команда выполнена. '+mark(lab.hint);
     if(r.cmd==='help')advice='В тренажёре доступны основные варианты этих команд.';
     else if(r.programs!==goal.programs){
      advice='Для этого шага используйте '+goal.programs.split('|').map(v=>'<code>'+esc(v)+'</code>').join(' и ')+'. '+mark(lab.hint)
     }else if(r.cmd==='ls'||r.cmd==='dir'){
      if(r.tag!==goal.tag)advice='Проверьте, для какого каталога нужно вывести список.';
      else if(goal.flags.includes('a')&&!r.flags.includes('a'))advice='В списке должны быть обе записи <code>.</code> и <code>..</code>. Попробуйте добавить ключ <code>-a</code>.';
      else if(goal.flags.includes('l'))advice='Чтобы увидеть права, добавьте к ключам букву <code>l</code>.';
      else advice='Для этого шага нужны только имена. '+mark(lab.hint)
     }
     feedback('hint',advice)
    }
    focus();reveal(reply)
   }
  }
  input.onkeydown=e=>{
   if(e.isComposing)return;
   if(e.key==='Enter'){e.preventDefault();run()}
   if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();pos=Math.min(used.length,Math.max(0,pos+(e.key==='ArrowUp'?-1:1)));fill(used[pos]||'')}
  };
  $('run').onclick=run
 }
 screen.addEventListener('keydown',e=>{
  if(e.target.tagName!=='INPUT'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&/^[123]$/.test(e.key)&&!screen.classList.contains('choosing')){
   const opt=all('.answer',stage)[Number(e.key)-1];if(opt&&!opt.disabled)opt.click()
  }
  if(e.key!=='Tab')return;
  const list=all('button:not(:disabled),input',screen).filter(el=>el.offsetWidth>0),ix=list.indexOf(document.activeElement);
  if(e.shiftKey&&ix<=0||!e.shiftKey&&ix===list.length-1){e.preventDefault();list[e.shiftKey?list.length-1:0].focus()}
 });
 return {visible,labels,close,pop,direct,openLesson:(n,show)=>open(n||resume(),true,!!show),free:(line='',chapter)=>{
  const prior=state.lastLesson;
  open(digits(chapter)?chapter:resume(),true,false);togglePractice();directFree=true;
  state.lastLesson=prior;save();
  if(line)$('command').value=line
 }}
}
