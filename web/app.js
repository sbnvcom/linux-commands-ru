'use strict';
(function(){
const $=id=>document.getElementById(id);
const all=(s,root=document)=>Array.from(root.querySelectorAll(s));
const icons={
 home:'M3 10l9-7 9 7v10H15v-6H9v6H3Z',
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 split:'M8 5L2 12l6 7 M16 5l6 7-6 7 M14 3l-4 18',
 route:'M7 6h9a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h9 M7 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0M21 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 pulse:'M2 12h5l3-9 4 18 3-9h5',people:'M15 20v-2a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v2 M12.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0 M16 4q6 3 0 6M18 14q4 1 3 6',
 box:'M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10',
 table:'M3 4h18v16H3z M3 9h18 M3 14h18 M10 9v11',
 cpu:'M5 5h14v14H5Z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
 swap:'M3 7h17l-4-4M21 17H4l4 4', quiz:'M4 5l2 2 4-4M13 6h8M4 13l2 2 4-4M13 14h8M4 21h16',
 cards:'M5 3h14M3 7h18v14H3z M7 11h10M7 16h6',

 cap:'M2 9l10-5 10 5-10 5L2 9z M6 11v6q6 5 12 0v-6 M22 9v7',
 shell:'M4 5l7 7-7 7 M13 19h8',
 run:'M5 12h14 M12 5l7 7-7 7',
 retry:'M3 11a9 9 0 1 1 2.8 7 M3 5v6h6',
 bulb:'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9H9 M10 22h4',
 erase:'M8 5h13v14H8L2 12z M11 9l6 6 M11 15l6-6',
 shield:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M8 11l3 3 5-5',
 search:'M21 21l-5-5 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v6 M12 7h.01',
 moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 bookmark:'M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z',
 folder:'M3 5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z',
 check:'M5 12l4 4L19 6',copy:'M9 8h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z M3 15V5a2 2 0 0 1 2-2h10',
 left:'M14 6l-6 6 6 6',right:'M10 6l6 6-6 6',down:'M6 9l6 6 6-6',x:'M6 6l12 12M6 18L18 6',
 filter:'M3 6h18M6 12h12m-9 6h6',sort:'M4 5h11M4 11h8m-8 6h5M18 5v15m-4-4 4 4 4-4',
 book:'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 alert:'M10.4 4a1.8 1.8 0 0 1 3.2 0l8 14a1.8 1.8 0 0 1-1.6 2.7H4A1.8 1.8 0 0 1 2.4 18Z M12 9v4m0 3.5h.01'
};
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
all('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon)));
const flexProbe=document.createElement('div');
flexProbe.style.cssText='display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden';
flexProbe.innerHTML='<div></div><div></div>';document.body.appendChild(flexProbe);
if(!flexProbe.scrollHeight)document.body.classList.add('legacy');
flexProbe.remove();
document.querySelector('.cathead strong').insertAdjacentHTML('afterend','<span id="stat"></span>');
document.body.insertAdjacentHTML('beforeend','<button class="icon" id="up" aria-label="К началу главы" hidden>'+icon('down')+'</button>');
$('up').onclick=()=>reader.scrollTop=0;
const book=JSON.parse($('data').textContent), commands=book.slice(1,-1), max=commands.length, storage='ru.linux.reference.v1';
const mobile=matchMedia('(max-width:800px)'), reader=$('reading'), q=$('q'), cat=$('category');
let state={}, enabled=true, mode='all', page, timer, scrollTimer, heads=[], active=-1, restore=0;
try{state=JSON.parse(localStorage.getItem(storage)||'{}')||{}}catch(e){enabled=false}
if(typeof state!=='object'||Array.isArray(state)) state={};
for(const k of ['saved','done','recent'])state[k]=Array.isArray(state[k])?state[k].filter(id=>Number.isInteger(id)&&id>0&&id<=max):[];
if(!Number.isInteger(state.size)||state.size>4||state.size< -2)state.size=0;
function save(){try{localStorage.setItem(storage,JSON.stringify(state))}catch(e){enabled=false}}
function notify(s){clearTimeout(timer);$('notice').hidden=false;$('notice').textContent=s;timer=setTimeout(()=>$('notice').hidden=true,2400)}
function label(el,name){el.title=name;el.setAttribute('aria-label',name)}
function style(){
 const night=typeof state.dark==='boolean'?state.dark:matchMedia('(prefers-color-scheme: dark)').matches;
 document.documentElement.classList.toggle('dark',night);
 $('theme').innerHTML=icon(night?'sun':'moon');label($('theme'),night?'Светлая тема':'Тёмная тема');
 document.documentElement.style.setProperty('--font',((mobile.matches?16:17)+(mobile.matches?16:17)*state.size*.1)+'px');
 $('zval').textContent=(100+state.size*10)+'%';$('smaller').disabled=state.size<=-2;$('bigger').disabled=state.size>=4;
}
$('theme').onclick=()=>{state.dark=!document.documentElement.classList.contains('dark');style();save()};
function zoom(show){$('zoom').hidden=!show;$('type').setAttribute('aria-expanded',String(show))}
$('type').onclick=()=>zoom($('zoom').hidden);
for(const [id,d] of [['smaller',-1],['bigger',1],['zval',0]]) $(id).onclick=()=>{state.size=d?state.size+d:0;style();save()};
document.addEventListener('click',e=>{if(!e.target.closest('#zoom,#type'))zoom(false)});
const norm=Kit.norm;
function stem(s){return s.length<5?s:s.replace(/(?:иями|ами|ого|ение|ения|ать|ить|еть|ов|ый|ой|ая|ия|ые|ом|ем|ую|ти|[уыеаяи])$/,'')}
const extra=JSON.parse($('extra').textContent);
const byName=new Map();
for(const x of commands){
 x.names=x.name.split(' / ');x.names.forEach(n=>byName.set(n,x.id));
 x.words=norm(x.name+' '+x.desc+' '+x.keys+' '+x.cat);
 x.full=norm(x.html.replace(/<[^>]+>/g,' ').replace(/&gt;/g,'>').replace(/&lt;/g,'<').replace(/&amp;/g,'&'));
}
cat.add(new Option('Все разделы',''));
Array.from(new Set(commands.map(x=>x.cat))).sort((a,b)=>a.localeCompare(b,'ru')).forEach(s=>cat.add(new Option(s,s)));
function searchScore(x,term,parts){
 if(!term)return 1;
 if(/^\d{1,3}$/.test(term)&&Number(term)===x.id)return 98;
 if(x.names.includes(term))return 100;
 if(x.names.some(n=>n.startsWith(term)))return 90;
 if(x.name.includes(term))return 80;
 if(term.includes(' ')&&norm(x.keys).includes(term))return 86;
 if(x.words.includes(term))return 70;
 if(parts.every(t=>x.words.includes(t)))return 60;
 if(x.full.includes(term))return 45;
 if(parts.every(t=>x.words.includes(t)||x.full.includes(t)))return 30;
 return 0
}
function catalog(reset=false){
 const term=norm(q.value), parts=term.split(' ').map(stem), old=$('list').scrollTop;
 $('clear').hidden=!term;q.nextElementSibling.hidden=!!term;
 all('[data-mode]').forEach(e=>e.setAttribute('aria-pressed',String(mode===e.dataset.mode)));
 const recent=mode==='recent';
 $('order').innerHTML=state.alpha?'А–Я':icon('sort');$('order').disabled=recent;
 label($('order'),state.alpha?'По порядку глав':'По алфавиту');
 const entries=[];
 const translated=term&&!byName.has(term)?Kit.layout(term):'';
 const alt=byName.has(translated)?translated:'';
 const firstWord=term.split(' ')[0];
 for(const x of commands){
  if(cat.value&&x.cat!==cat.value||mode!=='all'&&!state[mode].includes(x.id))continue;
  const rate=alt&&x.names.includes(alt)?99:term.includes(' ')&&x.names.includes(firstWord)?95:searchScore(x,term,parts);if(rate)entries.push({x,rate})
 }
 entries.sort((a,b)=>b.rate-a.rate||(recent?state.recent.indexOf(a.x.id)-state.recent.indexOf(b.x.id):state.alpha?a.x.name.localeCompare(b.x.name):a.x.id-b.x.id));
 studio.rows(term,mode,cat.value,entries,state.alpha);
 $('amount').textContent=mode==='all'&&!cat.value&&!term?'Глав '+max+' · Карточек '+extra.pocket.length:'Найдено '+entries.length;
 const base=entries.map(({x,html})=>html||'<button class="entry" data-go="'+x.id+'" aria-current="'+(!studio.active()&&x.id===page)+'"><strong>'+x.name+'<i>'+(state.saved.includes(x.id)?icon('bookmark'):'')+(state.done.includes(x.id)?icon('check'):'')+'</i></strong><small>'+x.desc+'</small></button>').join('');
 $('list').innerHTML=base||
 '<div class="empty">'+(mode==='saved'&&!state.saved.length?'Закладок пока нет. Нажмите на значок закладки рядом с названием команды.':mode==='recent'&&!state.recent.length?'Здесь будут последние открытые команды.':'Ничего не найдено. Проверьте запрос или выберите другой раздел.')+'<button id="reset">Все команды</button></div>';

 $('list').scrollTop=reset?0:old;
}
function reveal(){
 const sel=$('list').querySelector('[aria-current=true]');if(!sel)return;
 const box=$('list').getBoundingClientRect(),r=sel.getBoundingClientRect();
 if(r.top<box.top||r.bottom>box.bottom)$('list').scrollTop+=r.top-box.top-10;
}
function filter(m){mode=m;catalog(true)}
function reset(){q.value='';cat.value='';filter('all')}
q.oninput=()=>catalog(true);cat.onchange=()=>catalog(true);
$('clear').onclick=()=>{q.value='';catalog(true);q.focus()};
$('order').onclick=()=>{state.alpha=!state.alpha;catalog(true);save()};
all('[data-mode]').forEach(e=>e.onclick=()=>filter(e.dataset.mode));
function closeList(){document.body.classList.remove('catalog');q.blur();if(mobile.matches){if(studio.active())$('studio').scrollTop=restore;else reader.scrollTop=restore;}section()}
function list(m,search){
 if(!document.body.classList.contains('catalog'))restore=studio.active()?$('studio').scrollTop:reader.scrollTop;
 if(m!==null){cat.value='';q.value='';mode=m}
 if(mobile.matches){document.body.classList.add('catalog');$('up').hidden=true}
 catalog(true);if(!search)reveal();
 if(search){q.focus();q.select()}
}
$('find').onclick=()=>list('all',true);$('close').onclick=closeList;$('favorites').onclick=()=>list('saved',false);$('browse').onclick=()=>list(null,false);
function sync(){
 $('stat').textContent='Прочитано '+state.done.length+' из '+max;
 const isCmd=page>0&&page<=max;
 $('actions').hidden=!isCmd;
 const star=state.saved.includes(page),seen=state.done.includes(page);
 $('mark').setAttribute('aria-pressed',String(star));label($('mark'),star?'Убрать из закладок':'Добавить в закладки');
 $('done').setAttribute('aria-pressed',String(seen));label($('done'),seen?'Снять отметку о прочтении':'Отметить прочитанным');
 $('pcount').textContent=state.done.length+' из '+max;$('bar').style.width=(100*state.done.length/max)+'%';
 $('railnav').innerHTML='<button id="prev" class="icon" aria-label="Предыдущая глава" data-go="'+(page-1)+'" '+(page===0?'disabled':'')+'>'+icon('left')+'</button><span>'+(isCmd?page+' из '+max:'')+'</span><button id="next" class="icon" aria-label="Следующая глава" data-go="'+(page+1)+'" '+(page>max?'disabled':'')+'>'+icon('right')+'</button>';
 $('footer').innerHTML=(page?'<button data-go="'+(page-1)+'">'+icon('left')+'<b>'+book[page-1].name+'</b></button>':'')+(isCmd?'<button class="finish" id="finish">'+icon('check')+(seen?'Прочитано':'Отметить прочитанным')+'</button>':'')+(page<=max?'<button data-go="'+(page+1)+'"><b>'+book[page+1].name+'</b>'+icon('right')+'</button>':'<button data-go="0">К началу книги</button>');
 if(isCmd)$('finish').onclick=()=>toggle('done');
}
function toggle(k){
 const has=state[k].includes(page);
 state[k]=has?state[k].filter(id=>id!==page):[page].concat(state[k]);sync();catalog();save();
 notify((k==='saved'?(has?'Закладка удалена':'Добавлено в закладки'):(has?'Отметка снята':'Глава прочитана'))+(enabled?'':' · Только до закрытия страницы'));
}
$('mark').onclick=()=>toggle('saved');$('done').onclick=()=>toggle('done');
function section(){
 $('up').hidden=studio.active()||reader.scrollTop<620||document.body.classList.contains('catalog');
 let pos=-1;
 const top=reader.getBoundingClientRect().top;
 heads.forEach((h,i)=>{if(h.getBoundingClientRect().top<=top+90)pos=i});
 if(reader.scrollTop+reader.clientHeight>=reader.scrollHeight-4)pos=heads.length-1;
 pos=Math.max(0,pos);
 if(active!==pos){active=pos;all('#jump button').forEach((b,i)=>b.classList.toggle('here',i===active))}
}
function record(){if(document.body.classList.contains('catalog')||studio.active())return;state.page=page;state.y=reader.scrollTop;save()}
reader.onscroll=()=>{section();clearTimeout(scrollTimer);scrollTimer=setTimeout(record,180)};
window.addEventListener('pagehide',record);
document.addEventListener('visibilitychange',()=>{if(document.hidden)record()});
function render(n,offset=0){
 if(!book[n])return;
 closeList();studio.hide();page=n;const x=book[n],isCmd=n>0&&n<=max;
 if(isCmd)state.recent=[n].concat(state.recent.filter(i=>i!==n)).slice(0,30);
 document.title=x.name+' · Команды Linux';
 $('crumb').innerHTML=icon(isCmd?'folder':'book')+(isCmd?x.cat:'101 Linux Commands · 0.139.0');
 $('title').className=isCmd?(x.name.length>9?'wide':''):'plain';
 $('title').innerHTML=(isCmd?'<span class="sigil" aria-hidden="true">$</span>':'')+x.name;
 $('desc').textContent=x.desc;$('warning').hidden=!x.warn;
 $('warning').innerHTML=x.warn?icon('alert')+'<div>'+x.warn+'</div>':'';
 $('body').innerHTML=x.html;
 all('pre',$('body')).forEach(pre=>{
  const code=pre.querySelector('code'),output=!code||code.classList.contains('language-text');
  const art=code&&/language-(train|red|green)/.exec(code.className);
  const box=document.createElement('div');box.className=art?'block out tty '+art[1]:output?'block out':'block cmd';
  pre.parentNode.insertBefore(box,pre);box.appendChild(pre);
  if(!output&&!art&&code.textContent.trim().length<500&&!code.textContent.trim().includes('\n')&&!code.textContent.includes('[OPTIONS]')){
   box.classList.add('canExplain');box.insertAdjacentHTML('beforeend','<button class="icon decode" title="Разобрать команду" aria-label="Разобрать команду">'+icon('split')+'</button>')
  }
  if(!output&&!art)box.insertAdjacentHTML('beforeend','<button class="icon copy" title="Копировать" aria-label="Копировать">'+icon('copy')+'</button>');
 });
 all('table',$('body')).forEach(t=>{
  const box=document.createElement('div');box.className='table';t.parentNode.insertBefore(box,t);box.appendChild(t);
  if(t.rows[0].cells[0].textContent==='Параметр')t.classList.add('options')
 });
 all('p',$('body')).forEach(p=>{if(p.textContent==='Пример вывода')p.className='result'});
 all('li code, p code',$('body')).forEach(c=>{
  const dest=byName.get(c.textContent);
  if(dest&&dest!==page&&!c.closest('a,pre')){
   const a=document.createElement('a');a.href='#'+dest;a.dataset.go=dest;a.title='Открыть главу '+c.textContent;c.parentNode.insertBefore(a,c);a.appendChild(c)
  }
 });
 heads=all('h2',$('body'));active=-1;
 const toc=heads.map((h,i)=>'<button data-jump="'+i+'">'+h.textContent+'</button>').join('');
 $('jump').innerHTML='<strong>В этой главе</strong>'+toc;const quick={'Основные параметры':'Параметры','Примеры':'Примеры','Попробуйте сами':'Практика','Советы и частые ошибки':'Советы','Связанные команды':'См. также'};
 const shortcuts=heads.map((h,i)=>[i,quick[h.textContent]]).filter(pair=>pair[1]);
 const priority=['Параметры','Примеры','Практика','Советы','См. также'];
 shortcuts.sort((a,b)=>priority.indexOf(a[1])-priority.indexOf(b[1]));
 $('quick').innerHTML=isCmd?shortcuts.filter(pair=>pair[1]!=='Практика').slice(0,2).map(([i,title])=>'<button data-jump="'+i+'">'+title+'</button>').join(''):toc;
 all('a[href^="#"]',$('body')).forEach(a=>a.dataset.go=a.getAttribute('href').slice(1));

 if(isCmd){
  const practice=heads.find(el=>el.textContent==='Попробуйте сами');
  if(practice)practice.insertAdjacentHTML('afterend','<button class="startLesson inlineStart" data-start></button>');
 }
 $('quick').insertAdjacentHTML('afterbegin','<button class="startLesson" data-start></button>');
 school.labels();
 sync();catalog();reveal();reader.scrollTop=offset;section();record();
}
function go(n){
 if(!book[n])return;
 if(n!==page||studio.active()){
  try{snapshot();history.pushState({id:n,y:0},'','#'+n)}catch(e){}
 }
 render(n,studio.active()&&n===state.page?state.y||0:0);
}
$('about').onclick=$('intro').onclick=()=>go(0);$('brand').onclick=()=>studio.home();
async function copy(btn){
 const code=btn.parentNode.querySelector('code'),s=code.textContent.replace(/\n$/,'');let success=false;
 try{await navigator.clipboard.writeText(s);success=true}catch(e){}
 if(!success){
  const box=document.createElement('textarea');box.value=s;box.readOnly=true;box.style.cssText='position:fixed;top:0;left:-2000px';
  document.body.appendChild(box);box.select();box.setSelectionRange(0,s.length);
  try{success=document.execCommand('copy')}catch(e){}box.remove()
 }
 if(success){btn.innerHTML=icon('check');setTimeout(()=>btn.innerHTML=icon('copy'),1500);notify('Скопировано')}
 else{const sel=getSelection(),r=document.createRange();r.selectNodeContents(code);sel.removeAllRanges();sel.addRange(r);notify('Текст выделен. Выберите «Копировать».')}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-go],[data-jump],.copy,#reset');
 if(!b)return;e.preventDefault();
 if(b.id==='reset')reset();
 else if(b.classList.contains('copy'))copy(b);
 else if(b.dataset.jump!==undefined){const h=heads[Number(b.dataset.jump)];reader.scrollTop+=h.getBoundingClientRect().top-reader.getBoundingClientRect().top-18}
 else go(Number(b.dataset.go))
});
$('actions').insertAdjacentHTML('afterbegin','<button class="startLesson" id="openLesson" data-start></button>');
function snapshot(){
 const y=document.body.classList.contains('catalog')?restore:studio.active()?$('studio').scrollTop:reader.scrollTop;
 history.replaceState(studio.active()?{view:studio.active(),y}:{id:page,y},'')
}
const school=setupLessons({$,all,icon,book,state,save,enabled:()=>enabled,go,current:()=>page,commands,label,resetTitle:()=>studio.afterLesson(),inStudio:()=>studio.active()});
const studio=setupStudio({$,all,icon,book,commands,extra,state,save,enabled:()=>enabled,reader,school,catalog,closeList,snapshot,notify,searchScore,stem,sync,mobile});
window.closePanel=function(){if(school.visible()){school.close();return true}if(!$('zoom').hidden){zoom(false);return true}if(document.body.classList.contains('catalog')){closeList();return true}return false};
document.addEventListener('keydown',e=>{
 if(school.visible()){if(e.key==='Escape')school.close();return}
 if(e.key==='Escape'){if(!window.closePanel()){q.blur();reset()}return}
 if(e.target===q){if(e.key==='Enter'){const x=$('list').querySelector('button:not(#reset)');if(x){x.click();if(!studio.active())reader.focus()}}return}
 if(e.target.closest('input,textarea,select'))return;
 if(e.key==='/'||(e.ctrlKey&&e.code==='KeyK')){e.preventDefault();list('all',true)}
 if(!studio.active()&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!document.body.classList.contains('catalog')){
  if(e.key==='ArrowRight')go(page+1);if(e.key==='ArrowLeft')go(page-1)
 }
});
window.addEventListener('popstate',e=>{const x=e.state||{};if(school.pop(x))return;const hash=location.hash.slice(1);if(x.view||studio.valid(hash)){studio.open(x.view||hash,true,x.y);return}render(x.id===undefined?Number(location.hash.slice(1))||1:x.id,x.y||0)});
mobile.addListener(()=>{closeList();style();reveal()});
style();
const first=/^#\d+$/.test(location.hash)&&book[Number(location.hash.slice(1))]?Number(location.hash.slice(1)):(Number.isInteger(state.page)&&book[state.page]?state.page:1);
const oldY=first===state.page&&Number.isFinite(state.y)?state.y:0;
try{history.replaceState({id:first,y:oldY},'')}catch(e){}
const desired=location.hash.slice(1),startInStudio=studio.valid(desired)?desired:!desired?'home':'';
const previous=[state.page,state.y,state.recent];
render(first,oldY);
if(startInStudio){
 [state.page,state.y,state.recent]=previous;save();
 try{history.replaceState({view:startInStudio,y:0},'')}catch(e){}
 studio.open(startInStudio,true)
}
if(/^#lesson-\d+$/.test(location.hash))school.direct();
if(!startInStudio&&oldY&&document.fonts)document.fonts.ready.then(()=>{if(page===first)reader.scrollTop=oldY});
})();
