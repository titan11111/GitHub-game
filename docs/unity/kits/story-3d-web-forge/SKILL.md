---
name: story-3d-web-forge
description: 仲間を集め、相手の本音を見つけて事件を解決する3D物語ゲームを、お話のデータを書きかえるだけで作る型。動くひな形、自動プレイ確認、声の読みチェック、つまずき集つき。「怪異対策課みたいなゲーム」「3Dの物語ゲーム」「第二話」「この型で新作」で使う。
---

# 3D物語ゲームの型

「怪異対策課 第一話」と同じ作り方で、別の作品を作る。`KIT` はこのフォルダ、`GAME` は作品のフォルダ。

**最初から動く。** 人形・仮の家具・合成音つきで、最初から3つの結末まで遊べる。そこから中身を入れかえていく。

| 変えたいこと | 触る所 |
|---|---|
| 話、人物、選択肢、間取り、結末 | `story.js`（まずここだけ） |
| 部屋の作り込み、小物、看板 | `world.js` |
| 見せ場の演出 | `story.js` の `SCENES` |
| 色、文字 | `index.html` の `:root` と見出し |
| 曲と効果音 | `sound.js` |
| 移動、会話、対決のしくみ | `engine.js`（ふだんは触らない） |

## 手順（順番を守る。各段の合格を見てから次へ）

1. **企画**：`references/design.md` を読み、面白さの中心を一文で書く。弱点を3つ挙げて直す
   合格：遊んだ人が最後に何に気づくかを、一文で言える
2. **作品フォルダを作る**：`bash $KIT/tools/new.sh $GAME` → `SPEC.md` を埋める。番号は使用済みでないか必ず確認
3. **話を人形で動かす**：`story.js` を書く
   `node $KIT/tools/check.mjs $GAME`（データの点検、数秒）
   `node $KIT/tools/play.mjs $GAME`（自動で全部の結末まで遊ぶ、1〜2分）
   合格：✗ が0件、出なかったセリフが0本。**ここで一度人に遊んでもらい、面白さを決める**
4. **人物**：スキル `real-human-3d-forge` で作り、`models/` に入れて `cast` の `model` に書く
   動きの名前は idle / walk / talk / special / surprise / hurt / attack / bow。無い動きは飛ばされる
5. **舞台と光**：`world.js` に小物を足す。目立つ小物は、先に参考画像を作る
6. **声**：下の「声の入れ方」
7. **軽くする**：`node $KIT/tools/optimize.mjs 元 $GAME/models`。全体20MB以下
8. **確認**：`check.mjs` と `play.mjs` をもう一度。画像を**自分の目で**開いて見る。`references/lessons.md` の表と照らす
9. **公開の準備**：`index.html` の「公開前に書く」を埋める。`LEARNINGS.md` に学びを書く。公開は、タイタンの指示があってから

## 声の入れ方（VOICEVOX）

1. `node $KIT/tools/voice_list.mjs $GAME` → `voice_src/lines.json`
2. `style` に声の番号を入れる。人物ごとに声を変え、規約も確認する
3. `python3 $KIT/tools/readings.py $GAME` で全セリフの読みを見る。違うものは `read` だけひらがなにする
4. `read` を録り、`voice_src/audio/<id>.wav` に置く
5. `node $KIT/tools/voice_pack.mjs $GAME`
6. `story.js` の `credit` に、使った全員を「VOICEVOX:名前」で書く

`voice_src/` は公開しない（`.gitignore` に入れるか、作品フォルダの外へ移す）。

## 準備

- `play.mjs`：Node 20以上と Playwright（`npm i playwright && npx playwright install chromium`）。別のChromeを使う時は、環境変数 `CHROME` に実行ファイルの場所を書く。`node_modules` のある場所で実行する
- `readings.py`：`pip install pyopenjtalk`
- `optimize.mjs`：先頭に書いた npm の部品

## 守ること

- 実在の人・会社・顧客・業績は入れない。見本の人物・題名・セリフも使わない
- 確認していないことは「未確認」と書く。iPhone実機は自動では確認できない
- 直した所は `references/lessons.md` に「見え方・原因・直し方」で足す。型そのものが育つ

## 動作確認の範囲（2026-12-23）

クラウドの作業場（Linux、Node 22、描画はソフトウェア）で確認した。

- ひな形のままで、3つの結末（win／force／lose）が最後まで通る。スマホ縦390×844、横844×390、小さい縦375×667、PC 1280×720。会話42本が全部画面に出る
- 本物の人物モデル3体に差しかえても、win が縦とPCで最後まで通る
- 声のまとめと差しこみは、試験用の短い音3本で確認。glbの圧縮は1体で確認

未確認：Mac・Codex・Cursorでの実行、iPhone実機、この型で作った新作の公開、VOICEVOXの録音から通しての作業。
