const location={hash:''},window={addEventListener(){}};
const assert=require('node:assert'),fs=require('fs'),nodes={},make=()=>({classList:{toggle(){}},firstElementChild:{isConnected:false},value:'',dataset:{},setAttribute(){},replaceChildren(){},append(){},after(){},focus(){},querySelector(){return make()},showModal(){}});
const store=new Map(),localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},document={querySelector:s=>s.includes(',')?null:nodes[s]??=make(),body:make(),createElement:make,addEventListener(){}},fetch=()=>Promise.reject();
const program=['data.js','app.js'].map(x=>fs.readFileSync(x,'utf8')).join('\n');
async function checks(){
 scholar.init();await scholar.classics()
 const {points,tracks}=scholar, qs=new Set();
 assert.equal(new Set(points.map(p=>p.code)).size,361);
 assert.deepEqual(tracks.map(t=>t.terms.length),[11,20,45,21,9,19,67,27,9,23,44,14,28,24])
 for (let p of points)for(let end of ['','-bone'])assert(vault.packs['points/'+p.code+end],p.code+end)
 assert.equal(Object.keys(vault.packs).length,755)
 for (let i=0;i<1444;i++){let {q,correct,opts}=vault.task(i);assert(opts.includes(correct),q);qs.add(q)}
 assert.equal(qs.size,1444)
 assert(vault.delta('四两','五两').every(x=>x.includes('mark')))
 console.log('records',vault.recs.length)
 assert.equal(vault.recs.length,84);assert.equal(vault.streaming.length,13)
 assert.equal(new Set(vault.chapterMap.map(c=>c.url)).size,142)
 for(let c of vault.chapterMap){assert(!/[?<>&]/.test(c.t));assert(c.url.endsWith('1101-'+c.slug+'.html'));assert(c.group>=0&&c.group<=12)}
 assert.equal(new Set(vault.chapterMap.map(c=>c.group)).size,13)
 assert.equal(new Set(vault.streaming.map(r=>r.url)).size,13)
 assert(!vault.cross(scholar.analyze('王凤麟紫微斗数'),[]).includes('data-yi="record"'))
 assert(vault.tocMatches(scholar.analyze('指法与脉位')).includes('指法与脉位'))
 assert(vault.cross(scholar.analyze('周左宇口述'),[]).includes('口述史'))
 assert(vault.cross(scholar.analyze('李可手稿'),[]).includes('医话医案'))
 assert(vault.cross(scholar.analyze('倪海厦金匮'),[]).includes('金匱'))
 for(let r of vault.recs)assert.equal(new URL(r.url).protocol,'https:')
 console.log(vault.people.map(([n],i)=>[n,vault.recs.filter(r=>r.m===i).length]))
 assert.equal(new Set(vault.recs.map(r=>r.k)).size,vault.recs.length);
 for(let n of ['倪海厦','李可','周左宇','彭子益','王凤麟']){let s=vault.cross(scholar.analyze(n),[]);assert(s.includes(n)&&s.includes('data-yi="record"'),n)}
 console.log(subjects.length,chapters.length,assessmentRows.length,classicGzip.length,subjects[14].rows.length, vault.recs.filter(r=>r.grade==="E").length)
window.scrollTo=()=>{};document.querySelector('#yPointDetail').querySelectorAll=()=>[];
for(let t of tracks){for(let [i,[a,b,,c,d]] of vault.plates[t.code].entries()){assert(vault.packs['meridians/'+t.code+'-'+(i+1)]);assert(a<=b);assert(b<=t.terms.length)}
for(let n=1;n<=t.terms.length;n++)assert.equal(vault.plates[t.code].filter(([a,b,,c,d])=>n>=a&&n<=b||n>=c&&n<=d).length,1,t.code+n)}

 document.querySelector('#workspace').querySelectorAll=()=>[]
 for(let n of ['sources','pengtoc','masters','ni','li','zhou','peng','wang','all','medicine','yi','stats','archive','round','desk','practice','atlas','atlas-LU1','atlas-CV24']){
 vault.go(n,true);vault.render();assert(document.querySelector('#workspace').innerHTML.length>150,n)}
 console.log('PASS 5 masters, 14 channels, 361 points, 755 references, 1444 drills, comparison and routes')
}
eval(program+'\n('+checks.toString()+')()')
