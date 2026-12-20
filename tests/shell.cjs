const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const S=vm.runInNewContext(fs.readFileSync(__dirname+'/../web/shell.js','utf8')+'\nSandbox');
const labs=require('../content/labs.json');
const run=s=>S.create().run(s);
for(const [id,steps] of Object.entries(labs)){
 for(const {answer,question} of steps){
  const r=run(answer);assert(!r.error,id+' '+answer+' '+r.text);assert(S.matches(r,run(answer)));
  assert(!S.matches(run('help'),r));
  assert.equal((question.match(/`/g)||[]).length%2,0);
 }
}
assert(S.matches(run('ls -l -a .'),run('ls -al')));
assert(!S.matches(run('ls -A'),run('ls -la')));
assert.equal(run('grep ERROR events.log | wc -l').text,'2');
assert.equal(run('head --lines=2 notes.txt').text,'Linux\nBash');
assert.equal(run('sort notes.txt | uniq -c').text.trim().split('\n')[1].trim(),'2 Linux');
for(const s of ['rm -rf /','ls; reboot','sudo exit','ls && whoami','ls > files','cat /etc/passwd','touch /tmp/new','cd /etc','eval(42)','ls |','touch ../../../file','chmod 777 /','mkdir /home/else','grep "(a+)+" notes.txt','cat notes.txt | rm old.txt'])assert(run(s).error,s);
const v=S.create();assert.equal(v.run('cd docs').error,undefined);
assert.equal(v.run('pwd').text,'/home/anna/lab/docs');
assert.equal(v.run('cat plan.txt').text,'read\npractice');
v.run('cd ..');v.run('mkdir -p a/b');v.run('cp notes.txt a/b/c');v.run('mv a/b/c "d e"');assert.equal(v.run('cat "d e"').text,run('cat notes.txt').text);
assert(!v.run('rm "d e"').error);assert(v.run('cat "d e"').error);
assert(!v.run('rm old.txt').error);assert(v.run('cat old.txt').error);assert(!run('cat old.txt').error);
console.log(Object.keys(labs).length,Object.values(labs).flat().length,'OK');
assert.equal(run('help ls').text,run('ls --help').text);
assert(!S.matches(run('history --help'),run('history')));
assert(!S.matches(run('ls -l'),run('ls')));
