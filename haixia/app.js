const $=s=>document.querySelector(s),paths={
book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',save:'M6 3h12a1 1 0 0 1 1 1v18l-7-5-7 5V4a1 1 0 0 1 1-1Z',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.3',search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',list:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',disc:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M5 11q1-5 6-6',close:'M5 5l14 14M5 19 19 5',plus:'M5 12h14m-7-7v14',text:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3'};
function icon(k,w=20,on=false){return '<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="'+(on?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('ni3-'+k))??d}catch{return d}},put=(k,d)=>{try{localStorage.setItem('ni3-'+k,JSON.stringify(d));return true}catch{return false}};
const nav=['学科总览','视频课程','书籍讲义','原文手记'],groups=['全部','人纪','天纪','地纪','其他'],favs=new Set(get('fav',[])),dialog=$('#detail'),q=$('#query');
let tab=0,group=0,mode=get('mode',0),current=null,timer,objectURL,files=new Map();
function say(t){clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',2200)}
function bookmark(id){const on=favs.has(id),word=on?'取消收藏':'收藏';return '<button class="mark" data-save="'+id+'" aria-pressed="'+on+'" title="'+word+'" aria-label="'+word+subjects.find(s=>s.id===id).title+'">'+icon('save',21,on)+'</button>'}
function bt(k,val,active,label,title=''){return '<button data-'+k+'="'+val+'" aria-pressed="'+(active===val)+'" '+(title?'aria-label="'+title+'" title="'+title+'"':'')+'>'+label+'</button>'}
function info(s){
let a=[];if(film[s.id]&&tab!==2&&tab!==3)a.push(icon('disc',17)+(s.group==='天纪'?'天纪合集':'视频 '+film[s.id][1]+' 集'));
if(s.books.length&&tab!==1)a.push(icon('book',17)+(tab===2?s.books[0][0]:s.id<5?'课堂文稿':'资料'));
if(!s.dvd)a.push(icon('text',17)+s.rows.length+' 篇原文');
if(tab===2&&s.books.length>1)a.push('另 '+(s.books.length-1)+' 部');
if(files.get(s.id)?.length)a.push('本地 '+files.get(s.id).length);
return a.map(x=>'<span>'+x+'</span>').join('')}
function card(s){return '<article class="card"><div class="art"><img src="art'+s.id+'.webp" alt=""><span class="tag g'+s.group+'">'+s.group+'</span></div><div class="body"><div class="line"><button class="title" data-id="'+s.id+'">'+s.title+'</button><span class="summary">'+s.caption+'</span>'+bookmark(s.id)+'</div><div class="meta">'+info(s)+'</div></div></article>'}
function matching(){
const terms=q.value.toLowerCase().trim().split(/\s+/);
return subjects.filter(s=>(!group||s.group===groups[group])&&[true,!!film[s.id],!!s.books.length,!s.dvd,favs.has(s.id)][tab]&&terms.every(k=>[s.title,s.group,s.caption,s.keys,s.note,s.dvd?'dvd 视频 光碟 字幕':'文章',...s.rows.flat(),...s.books.flat(),...s.refs.map(r=>src[r][0]),...(files.get(s.id)||[]).map(f=>f.name)].join(' ').toLowerCase().includes(k)))}
function draw(){
$('#nav').innerHTML=nav.map((v,i)=>bt('tab',i,tab,v)).join('');
$('#fav').setAttribute('aria-pressed',tab===4);$('#fav').innerHTML=icon('save',19,tab===4)+'我的收藏';
$('#heading').textContent=nav[tab]||'我的收藏';
$('#groups').innerHTML=groups.map((v,i)=>bt('group',i,group,v)).join('');
$('#modes').innerHTML=bt('mode',0,mode,icon('grid',19),'网格视图')+bt('mode',1,mode,icon('list',20),'列表视图');
let list=matching(),key=q.value.trim(),empty=tab===4&&!favs.size;
$('#status').innerHTML=key?'“'+esc(key)+'” 匹配 '+list.length+' 个专题 <button data-reset>清除搜索</button>':tab===2?'按授课主题列出书目，天纪各科共用《人间道》。':tab===1?'点击学科即可选集观看。网络视频按平台分集，原盘目录单独列在下方。':'';
$('#catalog').className=mode?'list':'';
$('#catalog').innerHTML=list.length?list.map(card).join(''):'<div class="empty"><h2>'+(empty?'还没有收藏':'没有符合条件的资料')+'</h2><p>'+(empty?'点击学科右侧的书签，保存到当前浏览器。':'试试其他关键词，或查看全部学科。')+'</p><button class="primary" data-tab="0">浏览全部学科</button></div>'}
function link(label,url){return '<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+'</a>'}
function rows(arr){return arr.map(([a,b,u])=>'<div class="row"><span>'+a+'</span>'+(u?link(b,u):'<span>'+b+'</span>')+'</div>').join('')}
function refs(keys){return '<div class="refs">'+keys.map(k=>link(...src[k])).join('')+'</div>'}
function pop(title,body,s){$('#inside').innerHTML='<div class="dtbar"><h2 id="dt">'+title+'</h2>'+(s?bookmark(s.id):'')+'<button class="square" data-close aria-label="关闭">'+icon('close',22)+'</button></div><div class="details">'+body+'</div>';dialog.showModal();dialog.scrollTop=0;dialog.querySelector('[data-close]').focus()}
function show(id){
const s=current=subjects.find(s=>s.id===id);
let a='<h3>'+(s.dvd?'影碟目录':'原文目录')+'</h3>'+rows(s.rows),b=s.books.length?'<h3>书籍与讲义</h3>'+rows(s.books):'';
pop(s.title,'<div id="study"></div><h3>版本与出处</h3><div class="note">'+s.group+'　/　'+s.caption+'</div><p>'+s.note+'</p>'+(tab===2?b+a:a+b)+'<h3>汉唐原站出处</h3>'+refs(s.refs)+'<div class="filebar"><h3>我的本地资料</h3><button class="primary" id="pick">'+icon('plus',16)+'添加文件</button></div><input hidden id="file" type="file" accept="video/*,audio/*,application/pdf,.pdf,.vtt,.srt,.txt" multiple><div class="note">可同时添加视频、音频、PDF 和同名 SRT、VTT 或 TXT 字幕。副本仅保存在当前浏览器，清除网站数据会移除副本。无法持久保存时，临时文件只在本次打开页面期间可用。请保留原件，添加文件不代表通过原版鉴定。</div><div id="flist"></div><div id="play"></div><div id="fmsg" role="status"></div>',s);
stage(s);fileList();$('#pick').onclick=()=>$('#file').click();$('#file').onchange=addFiles}
function about(){current=null;pop('关于海厦书阁','<p>这是个人整理的倪海厦学术资料索引。界面使用简体中文，外部链接保留汉唐网站的繁体原文。</p><h3>收录范围</h3><p>人纪五门主课按发行说明共 47 张 DVD。天纪六个专题共用一套 24 张 DVD。赠片、课内片段和地纪行记分别列出，尚未核实的分碟内容保留待核标记。</p><h3>如何核对原版</h3><p>课程使用平台外链播放器，文字由资料发布方提供。网络版本、分段、字幕和后期整理稿均未逐一比对原盘。本站插图为新绘示意图。原站目录只能证明发行信息。判定一份文件是否完整、未经删改，还需核对来源、盘面、章节、时长、版权页及可信原件。</p><h3>资料使用</h3><p>收藏和本地资料保存在当前浏览器。历史记录仅供文献研究，不能作为自行施针、用药或诊疗的依据。部分旧网页可能加载较慢或失效。</p><h3>原站索引</h3>'+refs(['r','t','di','rights']))}
function stopPlay(){let p=$('#play');if(p)p.replaceChildren();if(objectURL)URL.revokeObjectURL(objectURL);objectURL=null}
dialog.onclose=()=>{stopPlay();$('#inside').replaceChildren();current=null};
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
let db;const tempFiles=new Map();function mergeTemp(){for(let [key,f] of tempFiles){let arr=files.get(f.id)||[];if(!arr.some(x=>x.key===key))arr.push(f);files.set(f.id,arr)}}
function syncFiles(){return new Promise((ok,fail)=>{let r=db.transaction('items').objectStore('items').getAll();r.onsuccess=()=>{files.clear();r.result.forEach(f=>{if(!files.has(f.id))files.set(f.id,[]);files.get(f.id).push(f)});mergeTemp();draw();fileList();ok()};r.onerror=fail})}
function fileList(){if(!current||!$('#flist'))return;$('#flist').innerHTML=(files.get(current.id)||[]).map((f,i)=>'<div class="row"><button class="filename" data-play="'+i+'">'+esc(f.name)+(f.temp?'（临时）':'')+'</button><button data-remove="'+i+'">移除</button></div>').join('')}
function update(op){return new Promise((ok,fail)=>{let tx=db.transaction('items','readwrite');tx.oncomplete=ok;tx.onabort=fail;tx.onerror=fail;op(tx.objectStore('items'))})}
async function addFiles(e){const input=e.target,id=current.id,msg=$('#fmsg');let err=0,tmp=0;msg.textContent='正在保存到本地…';for(let file of Array.from(input.files)){if(!/^(audio|video)\/[a-z0-9.+-]+$/i.test(file.type)&&file.type!=='application/pdf'&&!subFile(file)){err++;continue}let key=JSON.stringify([id,file.name,file.size,file.lastModified]);try{await update(st=>st.put({key,id,name:file.name,file}));tempFiles.delete(key)}catch{tempFiles.set(key,{key,id,name:file.name,file,temp:true});tmp++}}
try{await syncFiles()}catch{mergeTemp();draw();fileList()}input.value='';msg.textContent=tmp?'浏览器没有保存部分副本。标记为临时的文件可在本页查看，刷新后需重新选择。':err?'部分文件未保存，请检查文件格式、浏览器存储权限及剩余空间。':'已保存到此浏览器。'}
async function localFile(index,remove){const f=files.get(current.id)[index];if(remove){if(!confirm('移除此浏览器里的「'+f.name+'」副本？原文件会保留。'))return;stopPlay();try{if(f.temp){tempFiles.delete(f.key);files.get(f.id).splice(index,1);draw();fileList()}else{await update(st=>st.delete(f.key));await syncFiles()}$('#fmsg').textContent='已移除副本'}catch{$('#fmsg').textContent='移除失败，请检查存储权限。'}return}
stopPlay();const prevScreen=$('#videoBox')?.querySelector('iframe');if(prevScreen){const again=document.createElement('button');again.className='primary';again.textContent='重新加载网络视频';again.onclick=()=>{stopPlay();again.replaceWith(prevScreen)};prevScreen.replaceWith(again)}if(subFile(f)){await subtitles(null,f,current.id);$('#play').scrollIntoView({block:'nearest'});return}objectURL=URL.createObjectURL(f.file);let el=document.createElement(f.file.type==='application/pdf'?'iframe':f.file.type.split('/')[0]);el.title=f.name;el.controls=true;el.src=objectURL;el.onerror=()=>$('#fmsg').textContent='浏览器无法预览该格式，请用本地播放器打开原件。';$('#fmsg').textContent=f.name;$('#play').append(el);if(el.tagName!=='IFRAME')await subtitles(el,f,current.id);el.scrollIntoView({block:'nearest'})}
function changeTab(t){tab=t;group=0;q.value='';draw()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
if(b.id==='home')changeTab(0);if(b.id==='fav')changeTab(tab===4?0:4);if(b.id==='rules'||b.id==='about')about();
if('tab'in d)changeTab(+d.tab);
if('group'in d){group=+d.group;draw()}
if('mode'in d){mode=+d.mode;put('mode',mode);draw()}
if('reset'in d){q.value='';draw();q.focus()}
if('id'in d)show(+d.id);
if('save'in d){const id=+d.save;if(favs.has(id))favs.delete(id);else favs.add(id);let ok=put('fav',[...favs]);draw();if(dialog.open)b.outerHTML=bookmark(id);else say(!ok?'浏览器未允许持久收藏':favs.has(id)?'已加入我的收藏':'已取消收藏')}
if('close'in d)dialog.close();if('play'in d)localFile(+d.play,false);if('remove'in d)localFile(+d.remove,true);
});
$('#glass').innerHTML=icon('search',22);$('#about').innerHTML=icon('info',20);
q.oninput=()=>{if(!q.value){draw();return}if(!matching().length){const oldG=group,oldT=tab;group=0;tab=0;if(!matching().length){group=oldG;tab=oldT}}draw()};
$('#form').onsubmit=e=>{e.preventDefault();draw();q.blur();$('.shelf').scrollIntoView({block:'start'})};
const film={
0:['BV1dAngzXEA6',71,'针灸','Fav2V2MQJRU'],
1:['BV1f14y1V7ox',78,'内经','eb0T1jBCXb0'],
2:['BV1Bn4y1d7wZ',59,'本草','32L-eqqyLdU'],
3:['BV12G4y1V7wm',199,'伤寒','nlw58faN2oc'],
4:['BV1hs4y1Q7b4',200,'金匮','r0aVq6Gb1cQ'],
12:['BV1im4y197mW',4,null,'x22bfdLuO9s'],
13:['BV1Z84y1b7HR',12,null,'xEWVJwztNYI'],
15:['BV1K14y1T7LW',1,null,'i0V5Zkdt6z8']
};
for(const [id] of topics)film[id]=['BV1KL411Y7t7',24,null,'Lfc3mDD2bSE'];
const baseDoc='https://www.qhsxzh.com/',upload=baseDoc+'wp-content/uploads/';
const frame=(url,label,cl='reader')=>'<iframe class="'+cl+'" src="'+esc(url)+'" title="'+esc(label)+'" referrerpolicy="strict-origin-when-cross-origin" allow="fullscreen; picture-in-picture" allowfullscreen></iframe>';
const archivePath='hoverfu/NiShiSanJi',revision='cf8e0b67a4e706f9c670560302cd1bf213f6940a';
const lectureTexts=["人纪文字实录TXT/人纪01_针灸.txt","人纪文字实录TXT/人纪02_黄帝内经.txt","人纪文字实录TXT/人纪03_神农本草经.txt","人纪文字实录TXT/人纪04_伤寒论.txt","人纪文字实录TXT/人纪05_金匮要略.txt"],tianDoc='天纪/天纪【视频课程字幕】.docx';
async function unpackText(buf){
 const bytes=new Uint8Array(buf),view=new DataView(buf),u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true);
 let end=bytes.length-22;
 while(end>=0&&u32(end)!==0x06054b50)end--;
 if(end<0)throw Error('zip');
 let pos=u32(end+16);
 for(let n=0;n<u16(end+10);n++){
 if(u32(pos)!==0x02014b50)break;
 const nameLength=u16(pos+28);
 if(new TextDecoder().decode(bytes.subarray(pos+46,pos+46+nameLength))==='word/document.xml'){
 const offset=u32(pos+42),start=offset+30+u16(offset+26)+u16(offset+28);
 if(u32(pos+24)>50000000)throw Error('size');
 const blob=new Blob([bytes.subarray(start,start+u32(pos+20))]);
 const xml=u16(pos+10)===0?await blob.text():await new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
 return xml.replace(/<w:tab\b[^>]*\/>/g,' ').replace(/<w:br\b[^>]*\/>/g,'\n').replace(/<\/w:p>/g,'\n').replace(/<[^>]+>/g,'').replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&quot;','"').replaceAll('&apos;',"'").replaceAll('&amp;','&');
 }
 pos+=46+nameLength+u16(pos+30)+u16(pos+32)
 }
 throw Error('no text')
}
async function renderRemote(path,root){
 root.innerHTML='<div class="textview">正在载入公开文稿…</div>';
 const active=root.firstElementChild;
 const raw='https://raw.githubusercontent.com/'+archivePath+'/'+revision+'/'+encodeURI(path),cdn='https://cdn.jsdelivr.net/gh/'+archivePath+'@'+revision+'/'+encodeURI(path);
 let content='';
 for(let url of [raw,cdn]){
 if(!active.isConnected)return;
 try{const resp=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(16000)});
 if(!resp.ok)continue;const body=path.endsWith('.docx')?await unpackText(await resp.arrayBuffer()):await resp.text();
 if(body.length>300&&!/^\s*</.test(body)){content=body;break}
 }catch{}
 }
 if(!active.isConnected)return;
 if(!content){active.textContent='未能连接文稿来源。可切换上方阅读内容，或点「单独打开」查看来源。';return}
 const lines=content.replace(/\r\n?/g,'\n').split('\n');
 const per=40,total=Math.ceil(lines.length/per),old=get('pos-'+path,0);
 let page=Number.isInteger(old)&&old>=0&&old<total?old:0,key='',found=[],at=0;
 root.innerHTML='<div class="findbar"><input aria-label="检索本篇文稿" type="search" placeholder="在整篇文稿中查找"><span role="status"></span><button>上一处</button><button>下一处</button></div><article class="textview" tabindex="0"></article><div class="pager"><button>上页</button>'+pickList(Array.from({length:total},(_,i)=>'第 '+(i+1)+' 页 / '+total),page,'sheet','文稿翻页')+'<button>下页</button></div>';
 const input=root.querySelector('input'),count=root.querySelector('[role=status]'),box=root.querySelector('article'),menu=root.querySelector('#sheet');
 const [prev,next,back,ahead]=root.querySelectorAll('button');
 function render(target=-1){
 menu.value=page;put('pos-'+path,page);back.disabled=page===0;ahead.disabled=page===total-1;prev.disabled=next.disabled=!found.length;count.textContent=key?((found.length?at+1:0)+' / '+found.length):'';
 box.replaceChildren();
 let selected=null;
 for(let i=page*per;i<Math.min(lines.length,(page+1)*per);i++){
 let row=document.createElement('p'),line=lines[i];if(key&&line.includes(key)){let chunks=line.split(key);row.append(chunks.shift());for(let item of chunks){let hit=document.createElement('mark');hit.textContent=key;row.append(hit,item)}}else row.textContent=line;
 if(target===i)selected=row;box.append(row)}
 box.scrollTop=selected?Math.max(0,selected.offsetTop-16):0
 }
 function gotoLine(delta){if(found.length){at=(at+delta+found.length)%found.length;page=Math.floor(found[at]/per);render(found[at])}}
 input.oninput=()=>{key=input.value.trim();at=0;found=[];if(key)lines.forEach((line,i)=>{if(line.includes(key))found.push(i)});if(found.length)gotoLine(0);else render()};
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();gotoLine(e.shiftKey?-1:1)}};
 prev.onclick=()=>gotoLine(-1);next.onclick=()=>gotoLine(1);
 menu.onchange=()=>{page=Number(menu.value);render()};back.onclick=()=>{if(page>0){page--;render()}};ahead.onclick=()=>{if(page<total-1){page++;render()}};render()
}
function reading(s){
 const f=film[s.id];
 if(!f)return s.rows.map(([date,title,url])=>[date+'　'+title,url]);
 if(f[2]){
 const num='0'+(s.id+1),name=f[2];
 return [['课堂文稿 PDF',upload+'2026/05/人纪'+num+name+'2026.4.pdf'],[s.id?'注释教材':'明代原典',s.id?upload+'2026/05/0'+s.id+'倪注'+name+'2026.4.13.pdf':baseDoc+'file/针灸大成 明.杨继洲569页A.pdf'],['2025 版文稿',upload+'2025/04/人纪'+num+name+'视频文稿2025.pdf']];}
 if(s.id===15)return [['演讲文字整理','https://www.nihaixiahope.com/yanjiang/'],...s.rows.map(([d,t,u])=>[t,u])];
 if(s.id===13)return [['金匮发行说明',src.j[1]],['金匮课程文稿',upload+'2026/05/人纪05金匮2026.4.pdf']];
 if(s.id===12)return [['赠片说明',src.t[1]]];
 return [['天纪发行说明',src.t[1]],['三纪自述',src.tt[1]],['第二讲笔记','https://www.nihaixiahope.com/blog/70.html'],['第三讲笔记','https://www.nihaixiahope.com/blog/72.html']];
}
function pickList(arr,idx,id,label){
return '<select id="'+id+'" aria-label="'+label+'">'+arr.map((v,i)=>'<option value="'+i+'" '+(i===idx?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>'}
function stage(s){
 const watch=film[s.id],book=tab===2&&s.id<5,article=tab===3&&s.id===15;
 let page=Number(get('episode'+s.id,0)),source=0;
 const docs=reading(s);
 const textPath=s.group==='天纪'?tianDoc:lectureTexts[s.id];
 if(textPath)docs.unshift([s.group==='天纪'?'课程字幕文本':s.id===3?'伤寒论整理稿':'课堂文字稿','https://github.com/'+archivePath+'/blob/'+revision+'/'+textPath]);
 let docIndex=book?2:article?1:0;
 if(!Number.isInteger(page)||page<0||page>=watch?.[1])page=0;
 const el=$('#study');
 el.innerHTML='<div id="videoBox"></div><div class="line docbar"><div id="docchoose"></div><span id="fullpage"></span></div><div id="docnote"></div><div id="readpane"></div>';
 function openDoc(){
 const [label,url]=docs[docIndex];
 $('#docchoose').innerHTML=pickList(docs.map(d=>d[0]),docIndex,'documents','切换阅读内容');
 $('#documents').onchange=e=>{docIndex=+e.target.value;openDoc()};
 $('#fullpage').innerHTML=link('单独打开',encodeURI(url));
 if(docIndex===0&&textPath){
 $('#docnote').innerHTML='按整门课阅读，网络整理版与视频分段可能不同，未逐句对时。仅供个人学习。 '+link('来源 · 倪师三纪','https://github.com/'+archivePath);
 renderRemote(textPath,$('#readpane'));return
 }
 $('#readpane').innerHTML=frame(encodeURI(url)+(url.endsWith('.pdf')?'#view=FitH&navpanes=0':''),label);
 $('#docnote').innerHTML=url.startsWith(baseDoc)?(s.id===13?'《金匮》相关文稿，未核实与各式演练逐句对应。':docIndex===2?(s.id?'志愿者整理的教材，非原版影印。':'杨继洲原著，课程参考用书。'):'按整门课提供文稿，志愿者校订，未逐集对时。')+' '+link('文稿来源',baseDoc+'?p=2179'):(!watch?'汉唐原站文章，无法加载时可单独打开。':s.id===15?'文字资料与网络视频可能存在版本差异。':'相关资料，暂未找到可核对的全篇字幕。');
 }
 function openPlayer(){
 const [bv,total,name,yt]=watch,box=$('#videoBox'),p=page+1;
 const url=source?'https://www.youtube-nocookie.com/embed/'+yt+'?cc_load_policy=1&hl=zh-CN&rel=0':'https://player.bilibili.com/player.html?bvid='+bv+'&p='+p+'&autoplay=0&danmaku=0';
 const linkOut=source?'https://www.youtube.com/watch?v='+yt:'https://www.bilibili.com/video/'+bv+'/?p='+p;
 let desc=source?'YouTube 备选片段，分集与主线路不同。':s.group==='天纪'?'六个专题共用《天纪》网络合集。':s.id===15?'2010 年旧金山演讲 · 网络字幕版。':'网络分集与原盘碟号不同。';
 box.innerHTML='<div class="toolbar">'+(source?'':pickList(Array.from({length:total},(_,i)=>'第 '+(i+1)+' 集 / '+total),page,'episodes','切换视频分集'))+
 (source||total===1?'':'<button id="prevEp" '+(!page?'disabled':'')+'>上集</button><button id="nextEp" '+(p>=total?'disabled':'')+'>下集</button>')+
 '<button id="switchSource">'+(source?'返回哔哩哔哩':'备用片源')+'</button>'+link('原站',linkOut)+'</div>'+frame(url,s.title+' 课程视频','screen')+'<div class="mediaHint">'+desc+' 影像及字幕未经原盘核验。</div>';
 function move(i){if(i<0||i>=total)return;page=i;put('episode'+s.id,page);openPlayer()}
 if(!source){$('#episodes').onchange=e=>move(+e.target.value);if(total>1){$('#prevEp').onclick=()=>move(page-1);$('#nextEp').onclick=()=>move(page+1)}}
 $('#switchSource').onclick=()=>{source=1-source;openPlayer()};
 }
 if(watch){if(book||article){$('#videoBox').innerHTML='<button class="primary" id="alsoWatch">同时观看课程视频</button>';$('#alsoWatch').onclick=openPlayer}else openPlayer()}
 openDoc();
}
function parseSub(text){
 const output=[],seconds=stamp=>stamp.replace(',','.').split(':').reduce((n,x)=>60*n+Number(x),0);
 for(const block of text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split(/\n[ \t]*\n+/)){
 const parts=block.split('\n'),i=parts.findIndex(s=>s.includes('-->'));
 if(i<0||parts[0].startsWith('NOTE'))continue;
 const m=parts[i].trim().match(/^((?:\d+:)?\d{1,2}:\d{2}(?:[.,]\d+)?)\s*-->\s*((?:\d+:)?\d{1,2}:\d{2}(?:[.,]\d+)?)/);
 if(!m)continue;const start=seconds(m[1]),end=seconds(m[2]),line=parts.slice(i+1).join(' ').replace(/<[^>]*>/g,'').trim();
 if(line&&end>start)output.push({start,end,line});
 }
 return output.sort((a,b)=>a.start-b.start)
}
function clock(t){return [Math.floor(t/3600),Math.floor(t/60)%60,Math.floor(t)%60].map(n=>String(n).padStart(2,'0')).join(':')}
const subFile=f=>/\.(vtt|srt|txt)$/i.test(f.name),stem=f=>f.name.replace(/\.[^.]+$/,'').replace(/\.(?:zh|cn|zh-cn|chs|zh-hans)$/i,'').toLowerCase();
async function subtitles(media,f,id){
 const collection=files.get(id)||[],subs=collection.filter(subFile);
 let choice=subFile(f)?f:subs.find(x=>stem(x)===stem(f));
 const panel=document.createElement('section');panel.className='subPanel';$('#play').append(panel);
 panel.innerHTML='<div class="toolbar"><strong>字幕全文</strong>'+pickList(['选择字幕文件',...subs.map(x=>x.name)],choice?subs.indexOf(choice)+1:0,'chooseSub','选择字幕文件')+'</div><div class="textLines"></div>';
 const lines=panel.querySelector('.textLines');
 let generation=0;
 async function renderSub(file){
 const v=++generation;if(media)media.ontimeupdate=null;lines.textContent='';
 if(!file){lines.textContent='添加同名 SRT 或 VTT 后再次打开视频，即可跟随播放。也可以在这里手动选择已添加的字幕。';return}
 try{let bytes=await file.file.arrayBuffer();if(v!==generation)return;
 let text=new TextDecoder().decode(bytes);if(text.includes('�'))text=new TextDecoder('gb18030').decode(bytes);
 const cues=parseSub(text);
 if(!cues.length){lines.textContent=text||'此文件为空';return}
 lines.innerHTML=cues.map((c,i)=>'<button data-cue="'+i+'"><time>'+clock(c.start)+'</time><span>'+esc(c.line)+'</span></button>').join('');
 if(!media)return;
 let prev=-1;
 lines.onclick=e=>{const b=e.target.closest('[data-cue]');if(b){media.currentTime=cues[+b.dataset.cue].start;media.play().catch(()=>{})}};
 media.ontimeupdate=()=>{let lo=0,hi=cues.length,t=media.currentTime;while(lo<hi){let mid=(lo+hi)>>1;if(cues[mid].start<=t)lo=mid+1;else hi=mid}let i=lo&&t<cues[lo-1].end?lo-1:-1;if(i===prev)return;lines.children[prev]?.classList.remove('active');prev=i;let row=lines.children[i];if(row){row.classList.add('active');lines.scrollTop=row.offsetTop-lines.clientHeight/3}};
 }catch{lines.textContent='未能读取字幕，请检查文件编码。'}}
 panel.querySelector('select').onchange=e=>renderSub(subs[+e.target.value-1]);await renderSub(choice)
}
draw();
try{let init=indexedDB.open('ni-archive-files',1);init.onupgradeneeded=()=>init.result.createObjectStore('items',{keyPath:'key'});init.onsuccess=()=>{db=init.result;syncFiles().catch(()=>{})}}catch{}
