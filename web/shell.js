'use strict';
// Миниатюрная модель команд. Все данные живут в памяти одной задачи.
const Sandbox=(()=>{
 const home='/home/anna',start=home+'/lab';
 const supported='ls dir cd pwd cat tac head tail touch mkdir rmdir cp mv rm echo grep sort uniq wc cut nl tree find stat chmod basename whoami groups hostname who uname printenv env history clear which tr factor paste free df ps'.split(' ');
 function fail(s){throw new Error(s)}
 function words(s){
  if(s.length>256)fail('Слишком длинная команда. Максимум 256 символов.');
  const out=[];let word='',quote='',started=false;
  function flush(){if(started)out.push(word);started=false;word=''}
  for(let i=0;i<s.length;i++){
   const c=s[i];
   if(!quote&&/\s/.test(c)){flush();continue}
   if(!quote&&c==='|'){flush();out.push(null);continue}
   if(!quote&&';<>&`'.includes(c))fail('Тренажёр принимает одну команду или конвейер с |.');
   started=true;
   if(c===quote){quote='';continue}
   if(!quote&&(c==="'"||c==='"')){quote=c;continue}
   if(c==='\\'&&quote!=="'"){if(++i===s.length)fail('Незавершённое экранирование.');word+=s[i]}
   else word+=c;
  }
  if(quote)fail('Закройте кавычки.');flush();
  if(!out.length)fail('Сначала введите команду.');
  return out
 }
 function create(){
  const nodes=new Map(),history=[],dirs=['/','/home',home,start,start+'/docs',start+'/empty',home+'/Downloads','/tmp'];
  const files={'notes.txt':'Linux\nBash\nLinux\nPython\n','events.log':'INFO start\nERROR disk\nINFO ready\nERROR timeout\n','names.txt':'Boris\nAnna\nAnna\nOlga\n','data.csv':'anna,8\noleg,5\nira,7\n','.secret':'42\n','docs/plan.txt':'read\npractice\n','old.txt':'draft\n'};
  function put(p,body=null,mode){nodes.set(p,{body,mode:mode||(body===null?'755':'644')})}
  dirs.forEach(p=>put(p));Object.keys(files).forEach(f=>put(start+'/'+f,files[f]));
  let cwd=start,prev='';
  const basename=p=>p.split('/').pop()||'/', parent=p=>p.slice(0,p.lastIndexOf('/'))||'/';
  const get=p=>nodes.get(p)||fail(p+' — нет такого файла или каталога.');
  const isDir=p=>get(p).body===null;
  function dir(p){if(!isDir(p))fail(p+' — это не каталог.');return p}
  function path(s){
   if(!s)fail('Укажите непустое имя.');
   if(s==='~'||s.startsWith('~/'))s=home+s.slice(1);
   const v=s.startsWith('/')?[]:cwd.split('/').slice(1);
   for(const c of s.split('/')){if(!c||c==='.')continue;if(c==='..')v.pop();else v.push(c)}
   const p='/'+v.join('/');if(p.length>240)fail('Слишком длинный путь.');return p
  }
  const children=p=>Array.from(nodes.keys()).filter(f=>f!==p&&parent(f)===p).sort();
  const read=p=>{if(isDir(p))fail(p+' — каталог. Укажите файл.');return get(p).body};
  const lines=s=>s?s.replace(/\n$/,'').split('\n'):[];
  const bytes=s=>unescape(encodeURIComponent(s)).length;
  function protect(p){if(!p.startsWith(start+'/'))fail('Изменять можно только содержимое ~/lab.')}
  function step(input,stdin){
   const cmd=input[0],args=input.slice(1),flags=new Set(),a=[],options={
    ls:'laAh1',dir:'laAh1',pwd:'LP',cat:'n',head:'n',tail:'n',mkdir:'p',echo:'n',grep:'ivncF',sort:'ru',uniq:'c',wc:'lwcm',cut:'df',tree:'a',find:'',basename:'',uname:'smnr',history:'',free:'hm',df:'h',ps:'e'
   },long={all:'a','almost-all':'A','human-readable':'h',parents:'p',lines:cmd==='wc'?'l':'n',words:'w',bytes:'c',reverse:'r',unique:'u','ignore-case':'i','line-number':'n',count:'c','invert-match':'v','fixed-strings':'F',fields:'f',delimiter:'d','kernel-name':'s','kernel-release':'r',machine:'m',nodename:'n'};
   let number=10,delimiter='\t',field=0,parse=true;
   function integer(str){if(!/^\d{1,5}$/.test(str))fail('Ожидается целое число от 0 до 99999.');return +str}
   function requireArgs(min,max=min){if(a.length<min||a.length>max)fail('Проверьте число аргументов команды '+cmd+'.')}
   function result(text='',tag=''){return {cmd,text,tag,flags:Array.from(flags).sort().join('')}}
   if(!supported.includes(cmd)&&cmd!=='help')fail('Команда «'+cmd+'» не поддерживается. Введите help для списка.');
   if(cmd==='help'&&args.length||args.length===1&&args[0]==='--help'){
    const name=cmd==='help'?args[0]:cmd;
    if(!supported.includes(name))fail('Введите help без аргументов для списка.');
    const usage={ls:'[-laAh1] [путь]',dir:'[-laAh1] [путь]',pwd:'[-LP]',cd:'[каталог]',cat:'[-n] файл ...',tac:'файл',nl:'файл',head:'[-n число] файл',tail:'[-n число] файл',mkdir:'[-p] каталог',rmdir:'каталог',touch:'файл',rm:'файл',cp:'файл назначение',mv:'файл назначение',chmod:'режим файл',echo:'текст',grep:'[-ivncF] текст файл',sort:'[-ru] файл',uniq:'[-c] файл',wc:'[-lwcm] файл',cut:'-d разделитель -f номер файл',tree:'[-a] [каталог]',find:'[каталог] [-name имя] [-type f|d]',stat:'файл',basename:'путь [суффикс]',uname:'[-smnr]',printenv:'[имя]',which:'команда',tr:'набор1 набор2 (после |)',factor:'целое число',paste:'файл1 файл2',free:'[-hm]',df:'[-h] [путь]',ps:'[-e]'};
    return {cmd:'help',text:name+' '+(usage[name]||'— без параметров'),tag:'help'}
   }
   if(cmd==='help')return result('Учебные команды (часть параметров)\n'+supported.join('  ')+'\nПример справки: help ls. Команды можно соединять через |. Для возврата исходных файлов нажмите «Сбросить».');
   const raw=['find','echo','cd','tr'].includes(cmd);
   for(let i=0;i<args.length;i++){
    let t=args[i];
    if(cmd==='echo'&&i===0&&t==='-n'){flags.add('n');continue}
    if(!parse||raw||t==='-'||!t.startsWith('-')){a.push(t);continue}
    if(t==='--'){parse=false;continue}
    if(t.startsWith('--')){
     const pair=t.slice(2).split('='),f=Object.prototype.hasOwnProperty.call(long,pair[0])&&long[pair[0]];
     if(!f||pair.length>2||pair.length===2&&!((f==='n'&&['head','tail'].includes(cmd))||cmd==='cut'))fail('Параметр '+t+' недоступен в тренажёре.');
     t='-'+f+(pair[1]||'')
    }
    if(['head','tail'].includes(cmd)&&/^-\d+$/.test(t))t='-n'+t.slice(1);
    for(let j=1;j<t.length;j++){
     const f=t[j];if(!(options[cmd]||'').includes(f))fail('Параметр -'+f+' недоступен для '+cmd+' в тренажёре.');
     flags.add(f);
     if((f==='n'&&['head','tail'].includes(cmd))||cmd==='cut'){
      const value=t.slice(j+1)||args[++i];if(!value)fail('Укажите значение параметра -'+f+'.');
      if(f==='d'){delimiter=value;if(value.length!==1)fail('Укажите один символ-разделитель.')}
      else if(f==='f')field=integer(value);else number=integer(value);
      break
     }
    }
   }
   const has=f=>flags.has(f);
   const src=()=>{requireArgs(0,1);if(a.length)return read(path(a[0]));if(stdin==null)fail('Укажите имя файла или передайте текст через |.');return stdin};
   const one=()=>{requireArgs(1);return path(a[0])};
   const env={USER:'anna',HOME:home,SHELL:'/bin/bash',PWD:cwd,LANG:'ru_RU.UTF-8'};
   switch(cmd){
    case 'pwd':requireArgs(0);return result(cwd);
    case 'who':requireArgs(0);return result('anna    pts/0    2026-01-12 10:00');
    case 'whoami':requireArgs(0);return result(env.USER);
    case 'hostname':requireArgs(0);return result('linux-lab');
    case 'groups':requireArgs(0);return result('anna users audio');
    case 'uname':requireArgs(0);return result([(!flags.size||has('s'))&&'Linux',has('n')&&'linux-lab',has('r')&&'6.8.0',has('m')&&'x86_64'].filter(Boolean).join(' '));
    case 'env':case 'printenv':
     requireArgs(0,cmd==='env'?0:1);
     if(a.length&&!Object.prototype.hasOwnProperty.call(env,a[0]))fail('Нет такой переменной.');
     return result(a.length?env[a[0]]:Object.keys(env).map(k=>k+'='+env[k]).join('\n'));
    case 'history':requireArgs(0);return result(history.map((s,i)=>(i+1)+'  '+s).join('\n'));
    case 'clear':requireArgs(0);return result();
    case 'which':requireArgs(1);if(!supported.includes(a[0])||['cd','history'].includes(a[0]))fail('Исполняемый файл не найден.');return result('/usr/bin/'+a[0]);
    case 'cd':{
     requireArgs(0,1);const p=a[0]==='-'?(prev||fail('Предыдущего каталога пока нет.')):path(a.length?a[0]:'~');
     dir(p);prev=cwd;cwd=p;return result(a[0]==='-'?cwd:'',p)
    }
    case 'ls':case 'dir':{
     requireArgs(0,1);const p=path(a.length?a[0]:'.'),isdir=isDir(p);
     const items=isdir?children(p).filter(x=>has('a')||has('A')||basename(x)[0]!=='.').map(x=>[x,basename(x)]):[[p,basename(p)]];
     if(isdir&&has('a'))items.unshift([p,'.'],[parent(p),'..']);
     return result(items.map(([x,n])=>{
      const obj=get(x),d=isDir(x),perm=obj.mode.split('').map(z=>['---','--x','-w-','-wx','r--','r-x','rw-','rwx'][z]).join('');
      return has('l')?(d?'d':'-')+perm+'  '+(d?2+children(x).filter(isDir).length:1)+' anna anna '+(d?(has('h')?'4.0K':'4096'):bytes(obj.body))+'  Jan 12 10:00 '+n:n;
     }).join(has('l')||has('1')?'\n':'  '),p)
    }
    case 'tree':case 'find':{
     let root='.',type='',name='';
     if(cmd==='tree')requireArgs(0,1);
     if(a.length&&!a[0].startsWith('-'))root=a.shift();
     while(a.length){
      const k=a.shift(),v=a.shift();
      if(k==='-type'&&['d','f'].includes(v))type=v;
      else if(k==='-name'&&v)name=v;
      else fail('В модели find доступны -name и -type f или d.')
     }
     const out=[];
     function visit(p,rel,prefix,arm){
      const d=isDir(p),n=basename(p);
      if(cmd==='tree')out.push(prefix+arm+(arm?n:root));
      else if((!type||type===(d?'d':'f'))&&(!name||name===n||name.startsWith('*')&&n.endsWith(name.slice(1))))out.push(rel);
      if(d){
       const kids=children(p).filter(k=>cmd==='find'||has('a')||!basename(k).startsWith('.'));
       kids.forEach((f,i)=>visit(f,rel.replace(/\/$/,'')+'/'+basename(f),prefix+(arm?(arm==='└── '?'    ':'│   '):''),i===kids.length-1?'└── ':'├── '))
      }
     }
     visit(path(root),root,'','');return result(out.join('\n'))
    }
    case 'touch':case 'mkdir':{
     const p=one();protect(p);
     if(nodes.size>=80)fail('Много учебных файлов. Сбросьте задание.');
     if(cmd==='mkdir'&&has('p')){
      let u=start;
      for(const name of p.slice(start.length+1).split('/')){u+='/'+name;if(nodes.has(u))dir(u);else put(u)}
     }else{
      dir(parent(p));
      if(nodes.has(p)){if(cmd==='mkdir')fail('Каталог или файл уже существует.')}
      else put(p,cmd==='touch'?'':null)
     }
     return result('',p)
    }
    case 'cp':case 'mv':{
     requireArgs(2);const p=path(a[0]);let dest=path(a[1]);const data=read(p),source=get(p);
     if(nodes.has(dest)&&isDir(dest))dest+='/'+basename(p);
     protect(dest);dir(parent(dest));if(p===dest||nodes.has(dest)&&isDir(dest))fail('Неверный путь назначения.');
     if(nodes.size>=80)fail('Сбросьте учебную папку.');
     if(cmd==='mv'){protect(p);nodes.delete(p)}
     put(dest,data,source.mode);return result('',p+'→'+dest);
    }
    case 'rm':case 'rmdir':{
     const p=one();protect(p);
     if(cmd==='rm')read(p);
     else{dir(p);if(children(p).length)fail('Каталог не пуст.')}
     if(p===cwd||cwd.startsWith(p+'/'))fail('Сначала выйдите из этого каталога.');
     nodes.delete(p);return result('',p)
    }
    case 'chmod':{
     requireArgs(2);const p=path(a[1]);protect(p);read(p);
     if(!/^[0-7]{3}$/.test(a[0]))fail('В тренажёре задайте права тремя цифрами.');
     get(p).mode=a[0];return result('',p+' '+a[0])
    }
    case 'stat':{
     const p=one(),o=get(p);return result('  File: '+a[0]+'\n  Size: '+(isDir(p)?4096:bytes(o.body))+'\nAccess: (0'+o.mode+')  Uid: (1000/anna)')
    }
    case 'echo':return result(a.join(' '));
    case 'basename':{
     requireArgs(1,2);const n=basename(a[0].replace(/\/+$/,''));return result(a[1]&&n!==a[1]&&n.endsWith(a[1])?n.slice(0,-a[1].length):n)
    }
    case 'cat':case 'tac':case 'nl':case 'head':case 'tail':case 'sort':case 'uniq':case 'grep':case 'wc':case 'cut':case 'tr':{
     const key=cmd==='grep'||cmd==='tr'?a.shift():null,to=cmd==='tr'?a.shift():null;
     const s=cmd==='cat'&&a.length?a.map(f=>read(path(f))).join(''):src();
     let list=lines(s);
     if(cmd==='head')list=list.slice(0,number);
     if(cmd==='tail')list=number?list.slice(-number):[];
     if(cmd==='tac')list.reverse();
     if(cmd==='nl'||(cmd==='cat'&&has('n')))list=list.map((l,i)=>String(i+1).padStart(6)+'\t'+l);
     if(cmd==='sort'){list.sort();if(has('r'))list.reverse();if(has('u'))list=Array.from(new Set(list))}
     if(cmd==='uniq'){
      const out=[];for(let i=0;i<list.length;){let j=i+1;while(j<list.length&&list[i]===list[j])j++;out.push((has('c')?String(j-i).padStart(7)+' ':'')+list[i]);i=j}
      list=out
     }
     if(cmd==='grep'){
      if(!key)fail('Укажите искомый текст перед именем файла.');
      const norm=t=>has('i')?t.toLowerCase():t;
      if(!has('F')&&/[.*+?^$|()[\]{}\\]/.test(key))fail('В модели доступен поиск обычного текста. Для спецсимволов укажите -F.');
      const out=[];list.forEach((l,i)=>{if(norm(l).includes(norm(key))!==has('v'))out.push((has('n')&&!has('c')?i+1+':':'')+l)});list=has('c')?[String(out.length)]:out
     }
     if(cmd==='wc'){
      const counts=[['l',(s.match(/\n/g)||[]).length],['w',(s.match(/\S+/g)||[]).length],['m',Array.from(s).length],['c',bytes(s)]];
      return result(counts.filter(t=>flags.size?has(t[0]):t[0]!=='m').map(t=>t[1]).concat(a).join(' '))
     }
     if(cmd==='cut'){if(!field)fail('Укажите номер поля с помощью -f.');list=list.map(l=>l.includes(delimiter)?l.split(delimiter)[field-1]||'':l)}
     if(cmd==='tr'){
      if(a.length||!key||!to)fail('Используйте tr с двумя наборами символов после |.');
      const expand=v=>v==='a-z'?'abcdefghijklmnopqrstuvwxyz':v==='A-Z'?'ABCDEFGHIJKLMNOPQRSTUVWXYZ':v;
      const from=expand(key),dest=expand(to);
      list=list.map(l=>Array.from(l,c=>from.includes(c)?dest[Math.min(from.indexOf(c),dest.length-1)]:c).join(''))
     }
     return result(list.join('\n'))
    }
    case 'paste':{
     requireArgs(2);const x=lines(read(path(a[0]))),y=lines(read(path(a[1])));
     return result(Array.from({length:Math.max(x.length,y.length)},(_,i)=>(x[i]||'')+'\t'+(y[i]||'')).join('\n'))
    }
    case 'factor':{
     requireArgs(1);let n=integer(a[0]);const primes=[];
     for(let i=2;i<=n;i++)while(n%i===0){primes.push(i);n/=i}
     return result(a[0]+': '+primes.join(' '))
    }
    case 'ps':requireArgs(0);return result('  PID TTY          TIME CMD\n'+(has('e')?'    1 ?        00:00:01 init\n':'')+'  204 pts/0    00:00:00 bash\n  217 pts/0    00:00:00 ps');
    case 'free':requireArgs(0);return result('      total    used    free    shared  buff/cache  available\nMem:  '+(has('h')?'4.0Gi   1.0Gi   2.0Gi   0B      1.0Gi       2.8Gi':has('m')?'4096    1024    2048    0       1024        2867':'4194304 1048576 2097152 0       1048576     2935808'));
    case 'df':requireArgs(0,1);if(a.length)get(path(a[0]));return result('Filesystem '+(has('h')?'Size Used Avail':'1K-blocks Used     Available')+' Use% Mounted on\n/dev/vda1  '+(has('h')?' 20G   5G   15G':'20971520  5242880  15728640 ')+'  25% /',a.length?path(a[0]):'')
   }
  }
  function run(line){
   try{
    const tokens=words(line.trim().replace(/^\$\s+/,'')),parts=[[]];
    for(const t of tokens){if(t===null)parts.push([]);else parts[parts.length-1].push(t)}
    if(parts.length>4||parts.some(p=>!p.length))fail('Укажите от одной до четырёх команд.');
    if(parts.length>1&&parts.some(p=>['cd','mkdir','touch','rm','rmdir','cp','mv','chmod','clear'].includes(p[0])))fail('Изменяйте учебную папку отдельной командой.');
    history.push(line);if(history.length>30)history.shift();
    let r=null;for(const p of parts){r=step(p,r&&r.text+(r.text?'\n':''));if(r.text.length>16384)fail('Слишком много строк. Уточните команду.')}
    r.programs=parts.map(p=>p[0]).join('|');return r
   }catch(e){return {error:true,text:e.message}}
  }
  return {run,folder:()=>cwd===home||cwd.startsWith(home+'/')?'~'+cwd.slice(home.length):cwd,files:()=>children(cwd).map(p=>basename(p)+(isDir(p)?'/':'')).join('  ')}
 }
 function matches(actual,expected){
  if(actual.error||expected.error||actual.cmd!==expected.cmd||actual.programs!==expected.programs)return false;
  if(expected.cmd==='history')return true;
  if(actual.tag!==expected.tag)return false;
  if(['ls','dir'].includes(expected.cmd)){
   const f=actual.flags,g=expected.flags;
   if(!g)return !f;
   return f.includes('l')===g.includes('l')&&(!g.includes('h')||f.includes('h'))&&
    (g.includes('a')?f.includes('a'):g.includes('A')?f.includes('A')&&!f.includes('a'):!/[aA]/.test(f))
  }
  return actual.text===expected.text
 }
 return {create,matches,words,supported}
})();
