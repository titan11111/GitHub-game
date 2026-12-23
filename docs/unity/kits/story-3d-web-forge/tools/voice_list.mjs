// 声にするセリフの一覧を作る。 node voice_list.mjs <作品フォルダ> [語りとふきだしも含める=all]
// 出力 voice_src/lines.json： id, who, show（画面の文）, read（読ませる文。直すのはここだけ）, style（VOICEVOXのスタイル番号）
// 2回目以降は、前に付けた id・read・style をそのまま引き継ぐ
import fs from 'fs'; import path from 'path'; import { root, story, lines } from './lib.mjs';
const { STORY: D } = await story(), dir = path.join(root, 'voice_src'), f = path.join(dir, 'lines.json'), old = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : [], by = new Map(old.map(q => [q.who + q.show, q])), style = Object.fromEntries(old.map(q => [q.who, q.style])), max = {};
for (const q of old) max[q.who] = Math.max(max[q.who] || 0, +q.id.slice(q.who.length)); fs.mkdirSync(dir, { recursive: true });
const out = lines(D).filter(l => process.argv[3] === 'all' || !l[2]).map(([who, show]) => by.get(who + show) || { id: who + String(max[who] = (max[who] || 0) + 1).padStart(2, '0'), who, show, read: show.replace(/[（）「」]/g, '').replace(/…+/g, '、').replace(/^、/, '').replace(/、(?=[。！？、]|$)/g, ''), style: style[who] ?? null });
fs.writeFileSync(f, JSON.stringify(out, null, 1)); console.log(`${out.length}本 → ${f}（新しいもの ${out.filter(q => !by.has(q.who + q.show)).length}本）。style に声の番号を入れてから録る`);
