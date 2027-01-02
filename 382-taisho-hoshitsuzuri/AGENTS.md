# 382 大正星綴奇譚 — AI（Codex / Claude / Cursor）共通の引き継ぎ

## 最初に読む順
1. このファイル → 2. `HANDOFF.md`（末尾が最新）→ 3. `LEARNINGS.md` → 4. `SPEC.md`

## ファイルの担当範囲
| ファイル | 中身 |
|---|---|
| `data.js` | 数値の調整（体力・色・敵・襲来の時間） |
| `world.js` | 町の中心部、人物、市電、車、自転車、喫茶 |
| `land.js` | 田んぼ・神社・寺・川・茶屋・竹林（当たり判定は boxes / circles） |
| `yokan.js` | 星見の洋館（外観と応接間） |
| `sea.js` | 鉄砲水・荒海・漁師の釣り |
| `extra.js` | 入れる建物、星のしるし6つ、唐傘お化け、市電の自動運行 |
| `kaii.js` / `boss.js` | 大入道の出現と戦闘 |
| `game.js` | 操作・進行・カメラ |
| `blender/katana.py` → `katana_mesh.js` | 日本刀。形を直すときは py を直して実行し直す |
| `cat.js` | 黒猫のしぐさ20種 |
| `town2.js` | 庭・幽霊とお皿・眼鏡橋と海・ネズミ・雪山・山姥 |
| `police.js` | 住民を斬ると逃げる・憲兵・牢屋 |
| `fc-ios-controller.js` | 共通コントローラー部品（直接書き換えない） |

## 作業ルール
- 直したら必ず `node --check *.js` と、ブラウザで開いてエラー0を確認する。
- コントローラー監査 `node _tools/controller-audit.mjs 382-taisho-hoshitsuzuri` は 17/17 を保つ。
- 画面の下25%は操作パネル専用。保存キーは `tg.382.*`。
- push / 公開はタイタンの指示があったときだけ。作業後は `HANDOFF.md` に追記し、Slack #general へ報告。
- 同じファイルを2つのAIで同時に直さない。始める前に `git pull`。

## 分担の案
- Claude：ゲームの機能追加、Blender素材、画面確認テスト。
- Codex：タイタンのMacでの公開（`publish.sh`）、iPhone実機向けの確認、コードレビュー。

## 次の候補（未着手）
- iPhone実機で、町の端まで移動したときの重さを確認する。
- 神社の境内・寺の裏手など、奥へ歩ける場所を増やす。
- 千代の両手持ち。

- kids.js（ふりがな・かけら・道しるべ・色の解放）／genkan.js（戸と室内）／prologue.js（始まりの物語）／blender/*.py → *_mesh.js（焼き込みメッシュ。再生成は python3 blender/名前.py）
