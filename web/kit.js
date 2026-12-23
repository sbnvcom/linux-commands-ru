'use strict';
// Локальные функции поиска, подготовки аргументов и переноса результатов.
const Kit=(()=>{
 const esc=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const norm=s=>String(s).trim().toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ');
 const rus='йцукенгшщзхъфывапролджэячсмитьбю',lat="qwertyuiop[]asdfghjkl;'zxcvbnm,.";
 function layout(x){return Array.from(x,c=>rus.includes(c)?lat[rus.indexOf(c)]:c).join('')}
 function near(s,t){
  if(s.length<3||t.length<3||Math.abs(s.length-t.length)>1)return false;
  let i=0;while(i<s.length&&s[i]===t[i])i++;
  if(i===s.length&&i===t.length)return false;
  if(s.length===t.length)return s.slice(i+1)===t.slice(i+1)||s[i]===t[i+1]&&s[i+1]===t[i]&&s.slice(i+2)===t.slice(i+2);
  return s.length<t.length?s.slice(i)===t.slice(i+1):s.slice(i+1)===t.slice(i)
 }
 const defaults={pid:[1,4194304],port:[1,65535],width:[1,128],count:[1,9999]};
 const limits={vendor:/^[\da-fA-F]{4}$/,slot:/^(?:[\da-fA-F]{4}:)?[\da-fA-F]{2}:[\da-fA-F]{2}\.[0-7]$/,interface:/^[A-Za-z0-9_][a-zA-Z0-9.:_-]{0,14}$/,service:/^[a-zA-Z0-9_][a-zA-Z0-9_.@:-]*$/,table:/^[a-zA-Z0-9_]+$/};
 const quote=s=>"'"+s.replace(/'/g,"'\\''")+"'";
 function prepare(r,raw){
  let error='';
  const code=r.code.replace(/\{([a-z_]+)\}/g,(_,key)=>{
   const v=String(raw[key]===undefined?r.fields[key][1]:raw[key]),label=r.fields[key][0];
   if(!v.trim()||v.length>160||/[\u0000-\u001f\u007f]/.test(v)||v.startsWith('-'))error='Проверьте поле «'+label+'». Укажите значение без начального дефиса или переводов строки.';
   if(limits[key]&&!limits[key].test(v))error='Проверьте формат поля «'+label+'». Например, '+r.fields[key][1]+'.';
   if(defaults[key]){
    const [a,b]=defaults[key];
    if(!/^\d+$/.test(v)||+v<a||+v>b)error='В поле «'+label+'» нужно целое число от '+a+' до '+b+'.';
    return String(+v)
   }
   return /^[a-zA-Z0-9_./:@+,]+$/.test(v)?v:quote(v)
  });return {code:error?'':code,error}
 }
 function replay(project,step,line){
  const sim=Sandbox.create();
  for(let i=0;i<step;i++)sim.run(project.steps[i][1]);
  const result=line?sim.run(line):null;
  return {result,folder:sim.folder(),files:sim.files()}
 }
 function grade(project,step,line){
  const goal=replay(project,step,project.steps[step][1]),user=replay(project,step,line);
  return {user,ok:!!user.result&&Sandbox.matches(user.result,goal.result)&&user.files===goal.files&&user.folder===goal.folder}
 }
 function init(state,book,sets){
  const valid=(n,len)=>Number.isInteger(n)&&n>=0&&n<len;
  const ids=(a,k)=>Array.from(new Set((Array.isArray(a)?a:[]).filter(n=>valid(n,k))));
  const pin=s=>typeof s==='string'&&/^[cr]\d{1,2}$/.test(s)&&valid(+s.slice(1),s[0]==='c'?sets.pocket.length:sets.recipes.length);
  const cleanse=o=>({
   saved:ids(o.saved,book.length-1).filter(Boolean),
   done:ids(o.done,book.length-1).filter(Boolean),
   lessons:book.slice(1,-1).map(x=>{const n=o.lessons&&o.lessons[x.id];return valid(n,x.labs.length+x.tasks.length+1)?n:0}),
   pins:Array.from(new Set((Array.isArray(o.pins)?o.pins:[]).filter(pin))),
   wrong:ids(o.wrong,(book.length-2)*2),
   runs:sets.projects.map((p,i)=>{const n=o.runs&&o.runs[i];return valid(n,p.steps.length+1)?n:0})
  });
  const clean=cleanse(state);
  for(const k of ['pins','wrong','runs'])state[k]=clean[k];
  function encode(){return 'LR4-'+btoa(JSON.stringify(cleanse(state)))}
  function decode(s){
   if(s.length>24000||!s.startsWith('LR4-'))throw Error();
   const v=JSON.parse(atob(s.slice(4).replace(/\s/g,'')));
   for(const k of ['saved','done','pins','wrong','runs','lessons'])if(!Array.isArray(v[k]))throw Error();
   if(v.lessons.length!==book.length-2||v.runs.length!==sets.projects.length)throw Error();
   const after=cleanse(Object.assign({},v,{lessons:[0].concat(v.lessons)}));
   for(const k of Object.keys(after))if(JSON.stringify(after[k])!==JSON.stringify(v[k]))throw Error();
   return after
  }
  function merge(other){
   for(const k of ['saved','done','pins','wrong'])state[k]=Array.from(new Set(state[k].concat(other[k])));
   other.lessons.forEach((v,i)=>state.lessons[i+1]=Math.max(v,state.lessons[i+1]||0));
   other.runs.forEach((v,i)=>state.runs[i]=Math.max(v,state.runs[i]))
  }
  return {encode,decode,merge}
 }
 return {esc,norm,layout,near,prepare,replay,grade,init,quote}
})();
