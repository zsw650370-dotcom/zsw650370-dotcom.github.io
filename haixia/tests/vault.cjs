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
 assert.equal(new Set(vault.recs.map(r=>r.k)).size,vault.recs.length);
 for(let n of ['倪海厦','李可','周左宇','彭子益','王凤麟']){let s=vault.cross(scholar.analyze(n),[]);assert(s.includes(n)&&s.includes('data-yi="record"'),n)}
 window.scrollTo=()=>{};make().querySelectorAll=()=>[];
 document.querySelector('#workspace').querySelectorAll=()=>[]
 for(let n of ['masters','ni','li','zhou','peng','wang','all','medicine','yi','stats','archive','round','desk','practice']){
 vault.go(n,true);vault.render();assert(document.querySelector('#workspace').innerHTML.length>150,n)}
 console.log('PASS 5 masters, 14 channels, 361 points, 755 references, 1444 drills, comparison and routes')
}
eval(program+'\n('+checks.toString()+')()')
