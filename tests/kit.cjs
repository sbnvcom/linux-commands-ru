const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const root=require('node:path').resolve(__dirname,'..');
const read=p=>fs.readFileSync(root+'/'+p,'utf8');
const ctx={btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('binary')};
vm.runInNewContext(read('web/shell.js')+'\nthis.Sandbox=Sandbox;',ctx);
vm.runInNewContext(read('web/kit.js')+'\nthis.Kit=Kit;',ctx);
const Kit=ctx.Kit, Sandbox=ctx.Sandbox;
const projects=JSON.parse(read('content/projects.json')),recipes=JSON.parse(read('content/recipes.json')),pocket=JSON.parse(read('content/pocket.json'));
const book=[{id:0,labs:[],tasks:[]},...projects.map((p,i)=>({id:i+1,labs:p.steps.map(()=>({})),tasks:[]})),{id:projects.length+1,labs:[],tasks:[]}];
const sets={projects,recipes,pocket};
let steps=0;
for(const project of projects){for(let i=0;i<project.steps.length;i++){const expected=project.steps[i][1];const grade=Kit.grade(project,i,expected);assert.equal(grade.ok,true,`${project.name} step ${i+1}: ${expected}`);assert.equal(grade.user.result.error,undefined);steps++}}
assert.equal(steps,37);
const p=projects[0];assert.equal(Kit.grade(p,0,'mkdir nowhere').ok,false);assert.equal(Kit.grade(p,0,'rm -rf /').ok,false);
const fields=recipes.find(x=>Object.keys(x.fields||{}).length).fields;const recipe=recipes.find(x=>Object.keys(x.fields||{}).length);const bad=Kit.prepare(recipe,{[Object.keys(fields)[0]]:'-bad'});assert.equal(bad.code,'');assert.match(bad.error,/Проверьте поле/);
for(const [key,val] of [['pid','0'],['port','65536'],['count','x'],['width','129']]){const r={code:`echo {${key}}`,fields:{[key]:['Поле','1']}};assert.equal(Kit.prepare(r,{[key]:val}).code,'');assert.match(Kit.prepare(r,{[key]:val}).error,/целое число|Проверьте/)}
assert.equal(Kit.esc('<img src="x"> &'),'&lt;img src=&quot;x&quot;&gt; &amp;');assert.equal(Kit.norm('  Ёлка\n  ДОМ '),'елка дом');assert.equal(Kit.layout('руддщ'),'hello');assert.equal(Kit.near('gret','grep'),true);
const state={saved:[1,1,999],done:[2],lessons:[3],pins:['r0','c0','bad'],wrong:[0,9999],runs:[37,999]};const init=Kit.init(state,book,sets);const encoded=init.encode();assert.match(encoded,/^LR4-/);const decoded=init.decode(encoded);assert.equal(JSON.stringify(decoded.pins),JSON.stringify(['r0','c0']));assert.equal(decoded.runs[0],0);assert.equal(decoded.lessons.length,projects.length);
const state2={saved:[],done:[],lessons:[],pins:[],wrong:[],runs:[]};const init2=Kit.init(state2,book,sets);init2.merge(decoded);assert.equal(state2.runs[0],decoded.runs[0]);assert(state2.saved.includes(1));state2.lessons[1]=0;const newer=Kit.init(state2,book,sets);newer.merge(Object.assign({},decoded,{lessons:decoded.lessons.map(()=>4)}));assert.equal(state2.lessons[1],4);
assert.throws(()=>init.decode('LR4-'+Buffer.from(JSON.stringify({})).toString('base64')));assert.throws(()=>init.decode('bad'));
console.log(`kit tests OK: ${steps} project solutions, validation, escaping, progress transfer and best-score merge`);
