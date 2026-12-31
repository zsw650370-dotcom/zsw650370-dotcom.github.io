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
 assert.equal(vault.recs.length,132);assert.equal(vault.streaming.length,13)
 assert.equal(new Set(vault.chapterMap.map(c=>c.url)).size,259)
 for(let c of vault.chapterMap){assert(!/[?<>&]/.test(c.t));assert(c.url.endsWith('1101-'+c.slug+'.html'));assert(c.group>=0&&c.group<=12)}
 assert.equal(new Set(vault.chapterMap.map(c=>c.group)).size,13)
 assert.equal(new Set(vault.streaming.map(r=>r.url)).size,13)
 assert(!vault.cross(scholar.analyze('王凤麟紫微斗数'),[]).includes('data-yi="record"'))
 assert(vault.tocMatches(scholar.analyze('指法与脉位')).includes('指法与脉位'))
 assert(vault.cross(scholar.analyze('周左宇口述'),[]).includes('口述史'))
 assert(vault.cross(scholar.analyze('李可手稿'),[]).includes('医话医案'))
 assert(vault.cross(scholar.analyze('倪海厦金匮'),[]).includes('金匱'))
 for(let r of vault.recs)assert.equal(new URL(r.url).protocol,'https:')
 assert.equal(new Set(vault.reports.map(r=>r.url)).size,135);
 assert.equal(new Set(vault.interviews.map(r=>r.code)).size,86);
 assert.deepEqual([0,1,2].map(g=>vault.interviews.filter(x=>x.group===g).length),[49,31,6]);
 assert.deepEqual([0,1,2,3].map(g=>vault.reports.filter(x=>x.group===g).length),[45,43,17,30]);
 assert(vault.reports[9].url.endsWith('/clinictraning10.htm')&&vault.reports[33].url.endsWith('/clinictraing34.htm')&&vault.reports[92].url.includes('english/en_Articles/'))
 assert.equal(vault.reels.reduce((s,r)=>s+r.count,0),666);
 assert(vault.cross(scholar.analyze('周左宇十三鬼穴'),[]).includes('watchQ'))
 assert(vault.cross(scholar.analyze('倪海厦跟诊93'),[]).includes('学员跟诊心得 · 093'))
 assert(vault.interviews.every(x=>x.title&&!x.title.includes('undefined')));
 assert(vault.gaps.every(a=>a.length>=2))
 for(let [j,arr] of [[false,vault.reports],[true,vault.interviews]])for(let [i,r] of arr.entries()){
   vault.openChild(i,j);let h=document.querySelector('#inside').innerHTML;
   assert(h.includes('yBox yyRoom'));assert(h.includes(esc(r.url))||r.clip&&h.includes(r.clip[1]));assert(h.includes(esc(r.title)));assert(!h.includes('undefined'))
 }
 assert.equal(vault.reports.filter(r=>r.offline).length,1);
 assert.equal(vault.replayed.length,49);assert.equal(vault.school.length,10)
 let clips=[...vault.replayed,...vault.school];assert.equal(new Set(clips.map(x=>x.url)).size,59)
 assert.equal(clips.reduce((s,x)=>s+x.seconds,0),4352);
 for(let [i,x] of vault.school.entries()){vault.openChild(i,true,true);assert(document.querySelector('#inside').innerHTML.includes(x.clip[1]))}
 let peers=vault.chapterMap.filter(c=>c.parallel);
 assert.equal(new Set(peers.map(x=>x.parallel)).size,255)
 for(let c of peers){vault.comparePeng(c.i);let s=document.querySelector('#inside').innerHTML;assert(s.includes(c.url)&&s.includes(c.parallel))}
 assert.deepEqual(vault.chapterMap.filter(c=>c.unclear).map(c=>c.parallel.split('#')[1]),['?t=H2%5B167%5D','?t=H2%5B178%5D'])
 console.log('PASS 59 external clips & 255 parallel links')
 assert.equal(vault.caseFiles.length,145)
 assert.equal(new Set(vault.caseFiles.map(x=>x.url)).size,145)
 assert.deepEqual(vault.caseShelves.map((_,i)=>vault.caseFiles.filter(x=>x.g===i).length),[59,5,5,44,31,1]);
 for(let [i,c] of vault.caseFiles.entries()){vault.openCase(i);let h=document.querySelector('#inside').innerHTML;assert(h.includes(c.url)&&h.includes(esc(c.title))&&!h.includes("undefined"))}
 assert(vault.clinicalHits(scholar.analyze('睡不着')).includes('长期失眠'))
 assert(vault.clinicalHits(scholar.analyze('甲亢')).includes('甲状腺'))
 assert(vault.clinicalHits(scholar.analyze('20100714')).includes('2010-07-14'))
 const cues17=[{start:0,end:1.2,line:'中文甲'},{start:1,end:2.45,line:'中文乙'}]
 for(let v of [true,false])assert.deepEqual(folio.validate(folio.format(cues17,v)),cues17)
 assert.equal(new Set(vault.interviews.map(folio.keyFor)).size,86)
 const d17={key:'a"<&',title:'<x>',cues:cues17};
 folio.drafts.set(d17.key,d17);
 assert(vault.captionHits(scholar.analyze('中文乙')).includes('draftAt'))
 assert(!vault.captionHits(scholar.analyze('中文乙')).includes('<x>'))
 assert(!vault.captionHits(scholar.analyze('胸痛呼吸困难')))
 folio.drafts.delete(d17.key);
 assert.equal(folio.measure(cues17).span,2.45);assert.equal(folio.measure(cues17).overlaps,1)
 assert.throws(()=>folio.shift(cues17,-1));assert.equal(folio.shift(cues17,2)[1].start,3)
 assert.throws(()=>folio.validate('00:00:00,000 --> 00:00:00,000\n坏'))
 assert.equal(folio.makeCues([{text:'x',timestamp:[null,3]},{text:'y',timestamp:[0,1]}],3).length,1)
 console.log('PASS 145 clinical references and SRT/VTT roundtrip, validation, timing and ASR filtering')
 console.log('PASS 135 reports, 86 interview topics, 666 episode links, 5 gap lists')
 console.log(vault.people.map(([n],i)=>[n,vault.recs.filter(r=>r.m===i).length]))
 assert.equal(new Set(vault.recs.map(r=>r.k)).size,vault.recs.length);
 for(let n of ['倪海厦','李可','周左宇','彭子益','王凤麟']){let s=vault.cross(scholar.analyze(n),[]);assert(s.includes(n)&&s.includes('data-yi="record"'),n)}
 console.log(subjects.length,chapters.length,assessmentRows.length,classicGzip.length,subjects[14].rows.length, vault.recs.filter(r=>r.grade==="E").length)
window.scrollTo=()=>{};document.querySelector('#yPointDetail').querySelectorAll=()=>[];
for(let t of tracks){for(let [i,[a,b,,c,d]] of vault.plates[t.code].entries()){assert(vault.packs['meridians/'+t.code+'-'+(i+1)]);assert(a<=b);assert(b<=t.terms.length)}
for(let n=1;n<=t.terms.length;n++)assert.equal(vault.plates[t.code].filter(([a,b,,c,d])=>n>=a&&n<=b||n>=c&&n<=d).length,1,t.code+n)}

 document.querySelector('#workspace').querySelectorAll=()=>[]
 for(let n of ['clinical','captions','gaps','reports','interviews','sources','pengtoc','masters','ni','li','zhou','peng','wang','all','medicine','yi','stats','archive','round','desk','practice','atlas','atlas-LU1','atlas-CV24']){
 vault.go(n,true);vault.render();assert(document.querySelector('#workspace').innerHTML.length>150,n)}
 console.log('PASS 5 masters, 14 channels, 361 points, 755 references, 1444 drills, comparison and routes')
}
eval(program+'\n('+checks.toString()+')()')
