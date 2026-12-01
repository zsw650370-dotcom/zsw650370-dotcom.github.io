// Run from repository root: node tools/life-stage/simulate.cjs [site HTML] [seed]
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const file = process.argv[2] || path.resolve(__dirname, '../../life-stage/index.html');
const seed = Number(process.argv[3] || 1347);
assert(Number.isSafeInteger(seed), 'Seed must be an integer');
const html = fs.readFileSync(file, 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
const end = script?.indexOf('// 离线绘制山岳星图');
assert(end > 0, 'Cannot locate the scoring code in the site');
const sandbox = vm.createContext({});
vm.runInContext(script.slice(0, end), sandbox);
const {score, DATA} = vm.runInContext('({score, DATA})', sandbox);

let state = seed >>> 0;
function random() {
  state = (Math.imul(1664525, state) + 1013904223) >>> 0;
  return state / 4294967296;
}
const total = 1000;
const stage = Array(6).fill(0), mind = Array(3).fill(0), peer = Array(4).fill(0);
let mixed = 0;
for (let i = 0; i < total; i++) {
  const answers = DATA.questions.map(q => Math.floor(random() * q.options.length));
  const age = 16 + Math.floor(random() * 45);
  const r = score(answers, age);
  stage[r.stage]++;
  peer[r.tier]++;
  if (r.realms.length > 1) mixed++;
  for (const realm of r.realms) mind[realm] += 1 / r.realms.length;
}
function report(label, names, counts, checkRange) {
  assert(Math.abs(counts.reduce((a,b)=>a+b) - total) < 1e-8);
  console.log(label);
  for (const [i, count] of counts.entries()) {
    const pct = 100 * count / total;
    const outside = pct < 5 || pct > 30;
    console.log('  '+names[i]+'  '+pct.toFixed(2)+'%'+(outside?'（超出 5%–30%）':''));
    if (outside && checkRange) process.exitCode = 1;
  }
}
console.log('随机作答 '+total+' 次；种子 '+seed+'；各题选项等概率，年龄在 16–60 周岁均匀抽取。');
report('人生阶段', DATA.stages.map(s=>s[0]), stage, true);
report('想法·心境', DATA.realms.map(r=>r[0]), mind, false);
console.log('混合心境 '+mixed+' 次，权重按并列境界均分。三境合计 100%，30% 上限不可同时满足。');
report('同龄对比', ['蓄力中','中等','偏上','超越同龄'], peer, true);
