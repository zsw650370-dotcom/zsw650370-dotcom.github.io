// 在 haixia 目录用 Node 22+ 运行 node tests/semantic.cjs 。只读取本地数据，不联网。
const location={hash:''},window={addEventListener(){}};
const assert=require('node:assert'),fs=require('fs'),nodes={},make=()=>({classList:{toggle(){}},firstElementChild:{isConnected:false},value:'',dataset:{},setAttribute(){},replaceChildren(){},append(){},after(){},focus(){},querySelector(){return make()},showModal(){}});
const store=new Map(),localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},document={querySelector:s=>s.includes(',')?null:nodes[s]??=make(),body:make(),createElement:make,addEventListener(){}},fetch=()=>Promise.reject();
const program=['data.js','app.js'].map(x=>fs.readFileSync(x,'utf8')).join('\n');
async function checks(){
 const {init,analyze,rank,suggest,idx,classics,points}=scholar;init();await classics();console.log(idx.length,points.length,idx.filter(d=>d.book!=null).length)

const suites=`前臂 小臂上的筋有点疼 前臂靠手腕这里发麻 胳膊下半截拉着疼 手臂下半截劳损了
上臂 大臂最近老疼 上臂外侧木木的 肩到肘这一截酸胀 大臂内侧想看看经络
手腕 手脖子一动就疼 腕关节怎么查 手腕子那块不舒服 手腕活动时更明显
肘部 胳膊肘疼 手肘外面酸疼 肘窝有点痒 肘关节使不上力
肩部 肩膀抬不起来 抬手肩头疼 肩关节僵住了 肩背酸痛看哪个章节
颈部 落枕是在哪一讲 脖子转不过来 后颈发紧 颈椎这块有点麻
背部 后背疼得厉害 脊背酸胀 背痛的案例 老是背疼查什么
腰部 弯腰时疼 后腰坠着疼 腰眼发酸 腰痛的课讲过没
膝部 膝盖上下楼疼 膝窝有点肿 膝关节怎么查 膝痛在古书里叫什么
小腿 腿肚子抽筋 小腿外侧痛 小腿肚酸软 腿肚疼想查书
脚踝 脚脖子肿了 脚腕子刺痛 踝关节不得劲 脚腕酸疼
足底 脚底板疼 脚心发热 足底有点疼 脚底发麻
手掌 手心总是热 手掌正中疼 掌心出汗 手心凉还有点木
手指 大拇指疼 指头发麻 指尖冰凉 手指头有点肿
腹部 肚子一按就疼 肚脐周围不舒服 小腹隐隐作痛 腹中痛的条文
头部 头顶疼 得了头痛在哪一讲 额头发热 脑袋容易疼
面部 脸上痒 下巴一动就痛 脸颊常发红 面颊麻木
眼睛 眼干有没有案例 眼睛发涩 眼花怎么查 眼睛干有相关书吗
耳部 耳朵里疼 耳鸣是哪一课 耳痛的医案 耳朵后边不舒服
咽喉 嗓子哑了 喉咙总是痛 咽痛怎么搜 咽喉发干想看原文
失眠 每天凌晨三点醒来之后睡不着 半夜总醒 睡不踏实看什么课 倪师讲过一个关于睡眠的案例
多梦 老做梦怎么办 多梦是哪个章节 夜里总做梦 梦多睡不好
手足冷 手脚冰凉晚上发热 经常四肢发凉 手脚冷是哪个病例 手脚凉得很
发热 总觉得发烧 一到晚上就发热 身上发烫又不舒服 发热在伤寒论里有吗
畏寒 怕风还会出汗 我容易怕冷 一直畏寒 恶寒想找一段原文
盗汗 半夜出汗 睡着了出汗 睡觉出汗是什么说法 嘴干还有盗汗
口干 晚上嘴巴干 口渴总要喝水 嘴干上哪查 失眠加口干
口苦 早晨嘴巴苦 嘴苦心烦 口苦的医案 口苦还想吐
胃痛 胃疼反复 胃痛但没有反酸 胃脘痛哪课讲到 伤寒论里的心下痛
腹胀 吃完饭肚子胀经常打嗝 常常胃胀 胀气在哪本书 饭后肚子鼓
嗳气 打饱嗝是啥 总打嗝想看类似医案 饱嗝怎么说 嗳气的相关课程
反酸 饭后老反酸 嘴里冒酸水 吞酸的原文 胃酸倒流古书怎么写
恶心 我总想吐 饭后反胃 恶心的例子 恶心的原文
呕吐 昨天吐了 吃饭就干呕 呕吐相关书籍 呕逆在原书哪页
腹泻 最近拉肚子 一直拉稀 泄泻的课 有点便溏
便秘 大便干 我便秘的资料在哪里 拉不出来 排便困难想找医案
食欲不振 最近没胃口 不想吃饭 胃胀吃不下 纳差是什么
头晕 这两天头昏 起来天旋地转 经常头晕 眩晕的相关讲解
心悸 最近心慌 心跳快的病例 心悸查什么 经常心慌睡不着
心烦 晚上烦躁 心里烦睡不着 烦闷在古书里怎么写 心烦口苦
乏力 早上没力气 总是没精神 乏力有讲解吗 倦怠的古文
咳嗽 晚上咳个不停 白天干咳 秋天咳嗽了 咳痰查哪节课
流涕 早起流鼻涕 老是有鼻涕 清涕的记载 流涕看哪里
水肿 早上浮肿 脸水肿了 脚肿起来 水肿相关方剂
尿频 晚上老想尿 频繁起夜 尿频的课 小便频怎么查
月经 经期头疼 大姨妈不准 月事的文献 月经问题哪个视频
瘙痒 晚上发痒 皮肤痒怎么办 很痒想查资料 瘙痒有医案吗
麻木 手发麻 腿麻了 胳膊木木的 麻木见于哪里
足三里 zu-san-li zsl 足三理 ST36
伤寒论 傷寒論 伤寒伦 伤寒轮 想查倪海厦伤寒论的讲解
金匮要略 金贵要略 金柜要略 金匱要略 金匮要略讲过没
黄帝内经 皇帝内经 黄帝内径 黃帝內經 黄帝内经要看哪一集
桂枝汤 桂枝汤原方 桂枝湯怎么读 想看桂枝汤方剂 桂枝汤哪节课讲过`.replace('zu-san-li','zu san li'.replaceAll(' ','_'));
let n=0,fail=[],missing=[],top=0;
for(let line of suites.split('\n')){
 let [key,...terms]=line.split(' ');
 for(let value of terms){
 let s=value.replaceAll('_',' '),a=analyze(s),g=a.groups.find(g=>g.includes(key));n++;
 if(!g){fail.push([s,key,a.groups.map(g=>g[0])]);continue}
 let r=rank(a);if(!r.length)missing.push(s);if(r.slice(0,5).some(x=>x.hits.some(t=>g.includes(t))))top++;
 }
}
console.log({n,fail:JSON.stringify(fail),missing:JSON.stringify(missing),top});assert.equal(top,n);
for(let s of ['突然一侧无力','喘不过气','胸口疼','叫不醒','呼吸困难','大量吐血']){let a=analyze(s);assert(a.urgent&&!rank(a).length)}
let neg=analyze('胃痛，但没有反酸');assert(neg.excludes.includes('反酸')&&!neg.terms.includes('反酸'));assert(rank(neg).every(r=>!neg.excludes.some(t=>r.d.txt.includes(t))));
assert(!analyze('脚脖子').body.includes('颈部'));assert(!analyze('有没有类似的真实医案').negative.length)
assert.equal(idx.filter(d=>d.course).length,24);assert.equal(idx.filter(d=>d.chapter!=null).length,744);assert.equal(idx.filter(d=>d.quiz!=null).length,270);
assert.equal(new Set(idx.filter(x=>x.book!=null).map(x=>x.book)).size,6);assert.equal(rank(analyze('zsl'))[0].d.name,'足三里');
files.set(0,[{key:'smoke',name:'测试.srt',file:new Blob(['1\n00:02:03,000 --> 00:02:04,000\n测试足三里'])}]);await scholar.localSubs();assert(rank(analyze('足三里')).some(r=>r.d.time===123));files.delete(0);assert(!rank(analyze('足三里')).some(r=>r.d.time===123));
console.log('PASS safety, negative, labels, coverage, subtitle indexing and deletion');assert.equal(fail.length,0);
}
eval(program+'\n('+checks.toString()+')()');