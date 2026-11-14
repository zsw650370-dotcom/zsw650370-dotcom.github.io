"""Add a bounded, progressive search loader to the assembled public site."""
import json
from pathlib import Path
import re
import sys

root = Path(sys.argv[1])
version = '20261114-search'
app = root / 'app.js'
source = app.read_text(encoding='utf-8')


def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError(f'Unexpected site source for {old[:100]}')
    return text.replace(old, new, 1)


index = json.loads((root / 'search-index.json').read_text(encoding='utf-8'))
corpus = json.loads((root / 'laws/corpus.json').read_text(encoding='utf-8'))
laws = [item for item in index if item['type'] in ('民法典', '主题', '法规检索入口')]
extra = [item for item in index if item['type'] not in ('民法典', '主题', '法规检索入口', '其他法律')]
laws.extend({
    'title': row['law'] + row['article'],
    'law': row['law'],
    'type': '其他法律',
    'status': row['status'],
    'law_id': row['law_id'],
    'article': row['number'],
    'number': row['article'],
    'text': row['text'],
    'url': row['url'],
    'meta': (row.get('version') or row.get('published') or '') + ' · ' + row['status'] +
            (' · 施行 ' + row['effective'] if row.get('effective') else ''),
} for row in corpus)
assert len({item['url'] for item in laws if item['type'] in ('民法典', '其他法律')}) == 6882
assert len(laws) + len(extra) == len(index)
assert [item for item in index if item['type'] != '其他法律'] == laws[:-len(corpus)] + extra
for name, data in [('search-laws', laws), ('search-materials', extra)]:
    (root / f'{name}-{version}.json').write_text(
        json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')

loader = r"""
function loadSearchPart(name) {
 const url='/search-'+name+'-'+searchVersion+'.json';
 return new Promise((resolve,reject)=>{
  const request=new XMLHttpRequest();
  request.open('GET',url,true);
  request.timeout=12000;
  const fail=()=>reject(new Error('Search source unavailable'));
  request.onerror=request.ontimeout=request.onabort=fail;
  request.onload=()=>{
   if(request.status!==200){fail();return;}
   try{
    const rows=JSON.parse(request.responseText);
    if(!Array.isArray(rows)) throw new Error('Invalid search data');
    resolve(rows);
   }catch(error){reject(error);}
  };
  request.send();
 });
}
"""
source = replace_once(source, "const searchVersion='20261105-relations';", f"const searchVersion='{version}';")
source = replace_once(source, 'function highlight(s,q)', loader + '\nfunction highlight(s,q)')
# Lower the syntax requirement for older embedded browser engines.
for old, new in (
    ("String(s??'')", "String(s==null?'':s)"),
    ("String(q??'')", "String(q==null?'':q)"),
    ("m?.[3]", "m&&m[3]"),
    ("d.sectionNumbers?.includes(num)", "(d.sectionNumbers&&d.sectionNumbers.includes(num))"),
    ("document.querySelector('.legal-text')?.innerText", "((document.querySelector('.legal-text')||{}).innerText)"),
    ("host.before(toolbar)", "host.parentNode.insertBefore(toolbar,host)"),
    ("law?.value", "(law&&law.value)"),
    ("window.legalRelations?.render", "if(window.legalRelations)window.legalRelations.render"),
    ("x[1]?.value", "x[1]&&x[1].value"),
    ("target?.tagName", "(target&&target.tagName)"),
):
    if old not in source:
        raise ValueError(f'Missing compatibility pattern {old}')
    source = source.replace(old, new)
assert not re.search(r'\?\?\.?|\?\.', source)

old_loader = re.search(r"(?m)^ const load=\(\)=>\{document\.getElementById\('result-count'\).*?;\};load\(\);$", source)
assert old_loader
new_loader = """
 const progress=document.getElementById('search-load-status');
 const retry=document.getElementById('retry-search');
 const heading=document.getElementById('result-count');
 const lawRowsStart=__LAW_ROWS_START__;
 const searchPage=!host.dataset.kind;
 progress.setAttribute('data-search-started','true');
 let requestNumber=0;
 let primaryRows;
 function indicate(message,canRetry){
  progress.textContent=message;
  retry.hidden=!canRetry;
 }
 function populateLawChoices(){
  if(!law)return;
  const selection=new URLSearchParams(location.search).get('law')||'';
  const names=[...new Set(data.filter(row=>row.type==='民法典'||row.type==='其他法律').map(row=>
   row.type==='民法典'?'中华人民共和国民法典':row.law))];
  law.innerHTML='<option value="">全部法律与材料</option>'+names.map(name=>
   '<option value="'+E(name)+'">'+E(name.replace(/^中华人民共和国/,''))+'</option>').join('');
  law.value=names.includes(selection)?selection:'';
 }
 async function load(){
  const request=++requestNumber;
  if(!primaryRows){
   ready=false;
   heading.textContent='正在加载检索资料…';
   indicate('加载时也可按目录查阅。',false);
  }
  try{
   const first=primaryRows||await loadSearchPart(searchPage?'laws':'materials');
   if(request!==requestNumber)return;
   primaryRows=first;
   data=first;
   populateLawChoices();
   ready=true;
   render();
   indicate(searchPage?'已加载法条，正在补充司法解释等资料…':'已加载司法解释等资料，正在补充法条…',false);
   try{
    const rest=await loadSearchPart(searchPage?'materials':'laws');
    if(request!==requestNumber)return;
    const laws=searchPage?first:rest,materials=searchPage?rest:first;
    data=laws.slice(0,lawRowsStart).concat(materials,laws.slice(lawRowsStart));
    populateLawChoices();
    render();
    indicate('',false);
   }catch(error){
    if(request!==requestNumber)return;
    indicate(searchPage?'法条可查。司法解释等资料暂未加载，可重试。':'司法解释可查。法条资料暂未加载，可重试。',true);
   }
  }catch(error){
   if(request!==requestNumber)return;
   ready=false;
   heading.textContent='检索资料暂未加载';
   indicate('请重试，或直接从下方入口查阅条文。',true);
  }
 }
 retry.addEventListener('click',load);
 load();
"""
new_loader = new_loader.replace('__LAW_ROWS_START__', str(len(laws) - len(corpus)))
source = source[:old_loader.start()] + new_loader + source[old_loader.end():]
app.write_text(source, encoding='utf-8')

recommend = root / 'law-relations.js'
recs = recommend.read_text(encoding='utf-8').replace('dataPromise ??= fetch(', 'if (!dataPromise) dataPromise = fetch(')
recommend.write_text(recs.replace('host.replaceChildren(fragment);', 'host.textContent = "";\n        host.appendChild(fragment);')
                     .replace('matches.flatMap(row => data.graph[row.url] || [])',
                              'matches.reduce((links, row) => links.concat(data.graph[row.url] || []), [])'), encoding='utf-8')

fallback = """
<div class="panel" aria-label="检索加载与目录入口">
  <p class="small" id="search-load-status" role="status">检索可用前，也可直接查阅条文。</p>
  <button type="button" id="retry-search" hidden>重新加载</button>
  <a href="/books/">民法典目录</a> · <a href="/laws/">其他法律目录</a>
</div>
<script>
(function(){
  var status=document.getElementById('search-load-status');
  var heading=document.getElementById('result-count');
  window.setTimeout(function(){
    if(!status.hasAttribute('data-search-started')||heading.textContent.indexOf('正在加载')===0){
      heading.textContent='检索暂未就绪';
      status.textContent='可刷新页面重试，或从下方目录直接打开条文。';
    }
  },14000);
})();
</script>
"""
for relative in ('search/index.html', 'interpretations/index.html'):
    page = root / relative
    data = page.read_text(encoding='utf-8')
    data = replace_once(data, '正在加载检索资料…', '条文检索')
    data = replace_once(data, '<p class="small" id="search-note"></p>', fallback + '<p class="small" id="search-note"></p>')
    data = re.sub(r'(/(?:app|law-relations)\.js)\?v=[^"]+', r'\1?v=' + version, data)
    page.write_text(data, encoding='utf-8')
print('Prepared two search pages and progressive indexes')
