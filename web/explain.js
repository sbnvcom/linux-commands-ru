'use strict';
const Explain=(()=>{
 const dangerous=new Set(['rm','rmdir','mkfs','fdisk','parted','dd','shutdown','reboot','poweroff','halt','kill','killall','userdel','chmod','chown','mount','umount','iptables','ufw','sudo','su']);
 const splitFlags=new Set(['ss','lspci','uname','pstree','inxi','pv','nstat','ls','dir','cat','head','tail','grep','sort','uniq','wc','cut','chmod','cp','mv','rm','mkdir','rmdir','tree','ps','df','du','tar','gzip','gunzip','ping','curl','wget','ssh','scp','date','tr']);
 const ops=['2>&1','2>>','||','&&','>>','2>','|',';','>','<','&'];
 const tokenize=line=>{let out=[],buf='',raw='',q='',esc=false,quoted=false;
  const push=()=>{if(raw||buf){out.push({text:buf,raw:raw||buf,quoted});buf='';raw='';quoted=false}};
  for(let i=0;i<line.length;i++){let c=line[i];if(esc){buf+=c;raw+=c;esc=false;continue} if(c==='\\'&&q!=="'"){esc=true;raw+=c;continue} if(q){raw+=c;if(c===q)q='';else buf+=c;continue} if(c==='"'||c==="'"){q=c;quoted=true;raw+=c;continue} const op=ops.find(x=>!(raw&&x[0]==='2')&&line.startsWith(x,i)); if(op){push();out.push({text:op,raw:op,operator:true});i+=op.length-1;continue} if(/\s/.test(c)){push();continue} buf+=c;raw+=c}
  if(esc)buf+='\\';if(q)return {error:'Незакрытые кавычки.'};push();return {tokens:out}
 };
 const operators={
  '|':'Передаёт стандартный вывод слева на стандартный ввод справа.',
  '&&':'Следующая команда выполнится при успехе предыдущей.',
  '||':'Следующая команда выполнится при ненулевом коде завершения предыдущей.',
  ';':'Разделяет команды, выполняемые последовательно.',
  '&':'Оставляет предшествующую команду работать в фоне.',
  '>':'Перезаписывает файл стандартным выводом или создаёт его.',
  '>>':'Добавляет стандартный вывод в конец файла.',
  '2>':'Записывает ошибки в файл с заменой его содержимого.',
  '2>>':'Дописывает сообщения об ошибках в файл.',
  '2>&1':'Направляет ошибки туда же, куда сейчас идёт стандартный вывод.',
  '<':'Читает стандартный ввод из файла.'
 };
 const takes={
  fd:'-t',expand:'-t',python3:'-m',cmake:'-S -B',lsusb:'-d',lspci:'-s',lshw:'-class',
  gpioinfo:'-c',openssl:'-in',tmux:'-s',parallel:'-j',scriptreplay:'--timing --divisor',
  lsblk:'-o',ping:'-c',
  head:'-n -c --bytes --lines',tail:'-n -c -s --bytes --lines --sleep-interval',
  grep:'-e -f -m -A -B -C --regexp --file --max-count --include --exclude --exclude-dir',
  rg:'-e -f -g -t --glob --type',find:'-name -iname -path -type -user -group -size -mtime -maxdepth -mindepth -printf -newer -perm',
  sudo:'-u -g --user --group',env:'-u --unset',cut:'-c -f -d -b --fields --delimiter --bytes --characters',
  sort:'-k -t -o --key --field-separator',tar:'-f -C --file --directory',du:'-d --max-depth',
  curl:'-H -X -o -d --data --output --header',ssh:'-i -p -l',scp:'-i -P',date:'-d -r --date',
  journalctl:'-n -p -u --unit --lines --since --until',ls:'--color --sort --time-style --block-size',
  chmod:'--reference',stat:'-c --format',xargs:'-n -P -I',ps:'-p -u -o -C',mkdir:'-m --mode'
 };
 const help={
  'find -printf':'Печатает результат в заданном формате. Перевод строки указывают явно.',
  'find -print':'Выводит имя каждого совпавшего объекта с переводом строки.',
  'find -daystart':'Отсчитывает время от начала сегодняшнего дня для следующих условий.',
  'find -mindepth':'Исключает объекты выше заданной глубины.',
  'expand -t':'Задаёт шаг табуляции или список позиций.',
  'pgrep -a':'Выводит командную строку процесса рядом с его номером.',
  'pgrep -f':'Ищет по полной командной строке процесса.',
  'pstree -a':'Добавляет аргументы запуска процессов.',
  'pstree -p':'Показывает идентификаторы процессов.',
  'ss -l':'Оставляет сокеты, ожидающие входящих соединений или сообщений.',
  'ss -t':'Отбирает сокеты TCP.',
  'ss -u':'Отбирает сокеты UDP.',
  'ss -n':'Показывает числовые адреса и номера портов.',
  'ss -p':'Показывает доступные сведения о процессах, открывших сокеты.',
  'ss -s':'Выводит сводку по сокетам.',
  'journalctl --no-pager':'Печатает журнал сразу, без программы постраничного просмотра.',
  'lsusb -d':'Отбирает USB-устройства по идентификатору производителя и, при наличии, продукта.',
  'lspci -n':'Показывает числовые коды. Повторный ключ добавляет к ним названия.',
  'lspci -k':'Показывает драйвер и подходящие модули ядра.',
  'swapon --show':'Показывает активные области подкачки.',
  'uname -s':'Выводит название ядра.',
  'uname -r':'Выводит выпуск ядра.',
  'uname -m':'Показывает архитектуру машины.',
  'uname -o':'Показывает название операционной системы.',
  'rg -n':'Печатает номера найденных строк.',
  'rg -i':'Не различает строчные и прописные буквы.',
  'fd -t':'Ограничивает поиск типом объекта. Например, d для каталогов.',
  'file -b':'Выводит только описание типа файла без его имени.',
  'realpath -m':'Разрешает отсутствующие компоненты пути.',
  'readlink -f':'Раскрывает цепочку ссылок и приводит путь к абсолютному виду.',
  'namei -l':'Показывает права, владельца и группу каждого компонента пути.',
  'pathchk -p':'Сравнивает имя с ограничениями переносимых путей POSIX.',
  'getfacl -d':'Показывает только ACL по умолчанию для новых объектов в каталоге.',
  'git --short':'Сокращает вывод git status до строк с кодами изменений.',
  'git --oneline':'Показывает по одной строке на коммит.',
  'jq -r':'Выводит строковый результат без кавычек JSON.',
  'python3 -m':'Ищет и запускает указанный модуль Python.',
  'gcc -Wall':'Включает основную группу предупреждений компилятора.',
  'gcc -Wextra':'Включает дополнительные предупреждения.',
  'gcc -fsyntax-only':'Проверяет исходный текст без создания объектного файла.',
  'g++ -std':'Выбирает стандарт языка C++.',
  'g++ -fsyntax-only':'Проверяет исходный текст без создания объектного файла.',
  'cmake -S':'Указывает папку с исходным проектом.',
  'cmake -B':'Указывает папку, куда CMake запишет файлы сборки.',
  'cargo --workspace':'Включает все пакеты рабочего пространства.',
  'node --check':'Проверяет синтаксис файла JavaScript без его запуска.',
  'shellcheck --severity':'Задаёт минимальную важность сообщений.',
  'lsusb -t':'Рисует дерево USB-шин, портов и устройств.',
  'udevadm --query':'Выбирает, какие сведения запросить из базы udev.',
  'udevadm --name':'Указывает файл устройства в /dev.',
  'udevadm --attribute-walk':'Показывает атрибуты устройства и его родителей для правил udev.',
  'sensors -u':'Показывает исходные имена и числовые значения датчиков.',
  'lshw -short':'Показывает краткую таблицу оборудования.',
  'lshw -class':'Ограничивает вывод указанным классом устройств.',
  'gpioinfo -c':'Выбирает контроллер GPIO.',
  'smartctl --scan-open':'Находит накопители и пробует открыть их для уточнения типа.',
  'smartctl -H':'Запрашивает общий результат самодиагностики накопителя.',
  'inxi -S':'Выводит сведения о системе.',
  'inxi -G':'Выводит сведения о графических устройствах.',
  'inxi -x':'Добавляет подробности. Ключ можно повторить.',
  'uptime -p':'Печатает длительность работы в удобном для чтения виде.',
  'id -u':'Печатает только числовой идентификатор пользователя.',
  'type -a':'Перечисляет все известные оболочке варианты команды.',
  'swapon --summary':'Выводит сводную таблицу областей подкачки.',
  'sysctl -a':'Читает все доступные параметры ядра.',
  'lslocks --json':'Выводит сведения о блокировках в формате JSON.',
  'lsinitramfs -l':'Показывает права, размеры и другие подробности о файлах.',
  'chrt -p':'Обращается к существующему процессу по его PID.',
  'ethtool -i':'Выводит сведения о драйвере интерфейса.',
  'openssl -in':'Указывает входной файл сертификата.',
  'openssl -noout':'Скрывает закодированное представление сертификата.',
  'openssl -subject':'Показывает, кому выдан сертификат.',
  'openssl -dates':'Показывает начало и конец срока действия сертификата.',
  'nstat -a':'Выводит абсолютные значения счётчиков.',
  'nstat -z':'Включает счётчики с нулевым значением.',
  'nstat -s':'Не обновляет сохранённую статистику.',
  'arp -n':'Печатает адреса без разрешения имён узлов.',
  'arp -a':'Показывает записи кэша ARP в формате BSD.',
  'route -n':'Оставляет адреса в числовом виде.',
  'route -e':'Использует формат таблицы маршрутов netstat.',
  'fzf --height':'Ограничивает высоту области выбора.',
  'bat --plain':'Выводит содержимое без рамки и номеров строк.',
  'bat --language':'Выбирает язык подсветки синтаксиса.',
  'eza --long':'Добавляет сведения о каждом объекте.',
  'eza --header':'Печатает заголовки столбцов.',
  'eza --tree':'Показывает вложенные папки в виде дерева.',
  'eza --level':'Ограничивает глубину обхода.',
  'tmux -s':'Задаёт имя нового сеанса.',
  'entr -c':'Очищает экран перед каждым запуском программы.',
  'entr -d':'Следит за изменениями в каталогах и завершает ожидание при появлении новых файлов.',
  'parallel -j':'Ограничивает число одновременно выполняемых заданий.',
  'parallel --dry-run':'Показывает подготовленные команды без запуска.',
  'pv -p':'Показывает шкалу выполнения.',
  'pv -t':'Показывает прошедшее время.',
  'pv -e':'Оценивает оставшееся время.',
  'pv -b':'Показывает объём переданных данных.',
  'pv -a':'Показывает среднюю скорость.',
  'pv -r':'Показывает текущую скорость.',
  'numfmt --to':'Задаёт единицы для вывода результата.',
  'numfmt --suffix':'Добавляет обозначение единицы измерения.',
  'numfmt --from':'Задаёт систему единиц для входных данных.',
  'scriptreplay --timing':'Указывает файл с интервалами между событиями.',
  'scriptreplay --divisor':'Делит интервалы на заданное число для изменения скорости.',
  'grep -F':'Принимает образец буквально, без регулярных выражений.',
  'find -name':'Выбирает имена по шаблону с учётом регистра.',
  'find -type':'Ограничивает поиск по типу объекта.',
  'sudo -u':'Выбирает учётную запись для запуска.',
  'head -n':'Ограничивает число строк в начале потока.',
  'tail -n':'Ограничивает число строк в конце потока.',
  'ls -l':'Включает подробный список с правами и владельцем.',
  'sort -h':'Учитывает единицы размера при сортировке.',
  'du --max-depth':'Задаёт глубину вывода относительно выбранной папки.',
  'chmod -R':'Изменяет права рекурсивно.'
 };
 const own=(o,k)=>o&&Object.prototype.hasOwnProperty.call(o,k);
 function argument(cmd,n,s){
  if(cmd==='grep'||cmd==='rg')return n===0?'Образец для поиска в строках.':'Путь, в котором нужно искать.';
  if(['cp','mv'].includes(cmd))return n===0?'Источник данных.':'Путь назначения или дополнительный источник. Последний путь обычно задаёт назначение.';
  if(cmd==='chmod'&&n===0&&/^[0-7]{3}$/.test(s)){
   return 'Новый режим доступа '+s.split('').map(d=>['---','--x','-w-','-wx','r--','r-x','rw-','rwx'][d]).join('')+' для владельца, группы и остальных.'
  }
  if(cmd==='echo'||cmd==='printf')return n===0&&cmd==='printf'?'Формат вывода.':'Значение для вывода в терминал.';
  if(s==='..')return 'Родительский каталог.';
  if(s==='.')return 'Текущий каталог.';
  if(s==='~')return 'Без кавычек оболочка подставит домашний каталог.';
  if(cmd==='cd')return 'Каталог, в который нужно перейти.';
  if(cmd==='ls')return 'Путь к файлу или каталогу для просмотра.';
  if(cmd==='find')return 'Каталог, с которого начинается поиск.';
  if(cmd==='rm'||cmd==='rmdir')return 'Объект, который команда попытается удалить.';
  if(['cat','head','tail','wc','sort','uniq','cut','nl'].includes(cmd))return 'Входной файл для обработки.';
  return s.includes('/')?'Путь к объекту.':'Аргумент команды '+cmd+'.'
 }
 function parse(line,index){
  const parts=[],warnings=[];
  const fail=error=>({parts:[],warnings,error});
  if(typeof line!=='string'||line.length>2048)return fail('Допустимо не более 2048 символов.');
  if(/[\r\n]/.test(line.trim()))return fail('Разбирайте по одной строке за раз.');
  const t=tokenize(line.trim().replace(/^\$\s+/,''));
  if(t.error)return fail(t.error);
  const ts=t.tokens;
  const warn=note=>{if(!warnings.includes(note))warnings.push(note)};
  const add=(text,kind,note,id)=>{parts.push({text,kind,note,id})};
  const lookup=s=>own(index,s)?index[s]:s==='pgrep'?{desc:'Ищет процессы по имени или другим признакам и выводит их номера.'}:undefined;
  let cmd='',wrap=false,pos=0,stop=false,waiting='',redirect='',missing=false;
  function flush(){
   if(waiting)warn('Проверьте значение параметра '+waiting+'.');
   if(redirect)warn('Укажите путь для перенаправления.');
   waiting=redirect=''
  }
  function value(raw){
   let note='Значение параметра '+waiting+'.';
   if((cmd==='head'||cmd==='tail')&&['-n','--lines'].includes(waiting))note='Количество строк для вывода.';
   if(cmd==='find'&&waiting==='-type')note=raw==='f'?'Искать обычные файлы.':raw==='d'?'Искать каталоги.':'Тип искомого объекта.';
   if(cmd==='grep'&&['-e','-f','--regexp','--file'].includes(waiting))pos++;
   if(cmd==='sudo')note='Учётная запись или группа для запуска.';
   add(raw,'значение',note);waiting=''
  }
  function flag(key){
   const info=lookup(cmd),opts=info&&info.options;
   let note=help[cmd+' '+key]||(own(opts,key)?opts[key]:'');
   if(!note&&key==='--help')note='Печатает краткую справку программы.';
   if(!note&&key==='--version')note='Выводит версию программы.';
   if(cmd==='git'&&/^-\d+$/.test(key))note='Ограничивает число показываемых коммитов.';
   if(!note)note='Параметр отсутствует в краткой таблице. Проверьте справку '+cmd+'.';
   if(cmd==='tar'&&['-c','-x','--create','--extract'].includes(key))warn('Архиватор может создать или перезаписать файлы. Проверьте путь и содержимое архива.');
   if(cmd==='find'&&key==='-delete')warn('Ключ -delete удаляет найденные объекты.');
   if((cmd==='sed'&&key==='-i')||cmd==='rsync'&&key.startsWith('--delete'))warn('Этот параметр может изменить или удалить данные.');
   add(key,'ключ',note);
   if(own(takes,cmd)&&takes[cmd].split(' ').includes(key)&&!(cmd==='ls'&&key==='--color'))waiting=key
  }
  for(const x of ts){
   const s=x.text;
   if(parts.length>155)return fail('Слишком много фрагментов. Разберите строку по частям.');
   if(x.operator){
    flush();add(s,'оператор',operators[s]);
    if(s==='2>&1')continue;
    if(s.includes('>')||s==='<'){
     redirect=s;
     if(s!== '<')warn(s.endsWith('>>')?'Вывод будет дописан в файл.':'Перенаправление может очистить существующий файл ещё до запуска команды.');
    }else{
     if(!cmd)warn('Слева от оператора ожидается команда.');
     cmd='';wrap=stop=false;missing=s!=='&'&&s!==';'
    }
    continue
   }
   if(redirect){add(x.raw,'путь',redirect==='<'?'Источник стандартного ввода.':'Файл для записи.');redirect='';continue}
   if(waiting){value(x.raw);continue}
   if(!cmd||wrap&&(stop||!s.startsWith('-'))){
    if(/^[A-Za-z_][A-Za-z0-9_]*=/.test(s)){add(x.raw,'переменная','Задаёт значение переменной окружения или оболочки.');continue}
    cmd=s.split('/').pop();pos=0;stop=missing=false;
    const info=lookup(cmd);
    wrap=['sudo','command','env','nohup','xargs','entr','parallel'].includes(cmd)&&ts.length>1;
    add(x.raw,wrap?'обёртка':'команда',info?info.desc:cmd==='command'?'Запускает команду, обходя функции оболочки.':'Команда не найдена в справочнике. Уточните её назначение.',info&&info.id);
    if(!info&&cmd!=='command')warn('Команда не найдена в локальном справочнике.');
    if(cmd==='sudo'||cmd==='su')warn('Возможен запуск с повышенными правами. Проверьте, от чьего имени выполняется команда.');
    else if(dangerous.has(cmd)||cmd.startsWith('mkfs.')||['mv','cp','tee','fsck','truncate','shred'].includes(cmd))warn('Команда '+cmd+' может менять данные или состояние системы. Проверьте цель и параметры.');
    continue
   }
   if(!stop&&s==='--'){stop=true;add(s,'ключ','Завершает список параметров. Дальше идут аргументы.');continue}
   if(!stop&&s.startsWith('-')&&s!=='-'&&s.length<72){
    const eq=s.indexOf('=');
    if((s.startsWith('--')||cmd==='g++'||cmd==='gcc')&&eq>2){
     const key=s.slice(0,eq);flag(key);waiting=key;value(x.raw.slice(x.raw.indexOf('=')+1))
    }else if(!s.startsWith('--')&&splitFlags.has(cmd)&&s.length>2&&!/^-[0-9]/.test(s)){
     for(let j=1;j<s.length;j++){
      flag('-'+s[j]);
      if(waiting){if(j+1<s.length)value(x.raw.slice(j+1));break}
     }
    }else flag(s);
    continue
   }
   add(x.raw,'аргумент',argument(cmd,pos++,s))
  }
  flush();if(missing)warn('После оператора ожидается команда.');
  if(/\$\(|`/.test(line))warn('Подстановка команды может запускать дополнительные программы. Вложенные выражения здесь не разбираются.');
  if(/\$\{?\w+/.test(line))warn('Значения переменных зависят от окружения и кавычек.');
  if(/<<|[(){}]|(^|\s)#/.test(line))warn('Сложный синтаксис оболочки. Ниже дан только разбор отдельных фрагментов.');
  return {parts,warnings,error:''}
 }
 return {parse};
})();
