// お話のデータの点検（数秒）。 node check.mjs <作品フォルダ>
import fs from 'fs'; import path from 'path'; import { root, story, lines } from './lib.mjs';
const { STORY: D } = await story(), e = [], n = [], C = D.cast, need = (ok, t) => ok || e.push(t);
need(C[D.hero], '主人公が cast にいない'); need(C[D.bossId], '対決の相手が cast にいない'); need(C[D.bossId]?.hidden, '対決の相手は hidden:true にする（最初から見えてしまう）');
for (const [w, t] of lines(D)) { need(w === 'N' || C[w], `話す人「${w}」が cast にいない：${t}`); if (t.length > 60) n.push(`長いセリフ（${t.length}字。60字までが読みやすい）：${t}`) }
for (const q of D.recruits) need(q.opts.filter(o => o.ok).length === 1, `${q.who} の正解の選択肢は1つにする`);
const all = Object.values(D.boss.cards).flat(), owner = v => Object.keys(D.boss.cards).find(w => D.boss.cards[w].some(c => c.v === v));
for (const [i, p] of D.boss.phases.entries()) { need(owner(p.ok), `対決${i + 1}の正解「${p.ok}」が cards にない`); need(owner(p.ok) === p.hint, `対決${i + 1}：正解を持つ人と、しぐさで教える人（hint）が違う`); if (i && owner(D.boss.phases[i - 1].ok) === owner(p.ok)) e.push(`対決${i}と${i + 1}の正解が同じ人。続けて頼めないので進みにくい`) }
for (const c of all) need(c.quick || D.boss.bad[c.v], `外れたときの会話がない：${c.v}`); need(new Set(all.map(c => c.v)).size === all.length, 'cards の v が重なっている'); for (const w in D.boss.cards) { need(D.boss.tired[w], `${w} の tired がない`); need(D.boss.party[w], `${w} の対決での立ち位置がない`) }
for (const k of ['win', 'lose']) need(D.endings[k], `結末 ${k} がない`); if (all.some(c => c.quick)) need(D.endings.force, '結末 force がない');
for (const id in C) if (C[id].model) need(fs.existsSync(path.join(root, 'models', C[id].model)), `モデルがない：${C[id].model}`); else n.push(`${C[id].name} は仮の人形のまま`);
const VO = (await import('data:text/javascript;base64,' + fs.readFileSync(path.join(root, 'voice.js')).toString('base64'))).VO; if (Object.keys(VO).length) { need(/VOICEVOX:/.test(D.credit), '声があるのに、credit に「VOICEVOX:名前」がない'); for (const [w, t] of lines(D)) if (!VO[w + t]) n.push(`声がない：${C[w]?.name || '語り'}「${t}」`) }
if (/（公開前に書く）|（公開URL）|（題名）/.test(fs.readFileSync(path.join(root, 'index.html'), 'utf8'))) n.push('index.html に「公開前に書く」所が残っている'); if (D.id === '000') n.push('id が 000 のまま');
let size = 0; const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(f => { if (/^(_playtest|node_modules|\.git)$/.test(f.name)) return; const p = path.join(d, f.name); f.isDirectory() ? walk(p) : size += fs.statSync(p).size }); walk(root); need(size <= 20 * 1048576, `20MBを超えている`);
console.log(`${D.title.replace('\n', '')}：セリフ ${lines(D).length}本、容量 ${(size / 1048576).toFixed(1)}MB`); for (const t of e) console.log('✗ ' + t); for (const t of n) console.log('・' + t); console.log(e.length ? `直す所 ${e.length}件` : '○ データに問題なし'); process.exit(e.length ? 1 : 0);
