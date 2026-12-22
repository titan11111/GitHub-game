# 監査器キャリブレーション台帳

`_tools/audit.mjs` の**誤判定を記録して、監査器そのものを賢くしていく**ための台帳。
ここが「教育」の実体です。AIが賢くなるのではなく、**このファイルに書いた分だけ監査器のルールが太る**。

## なぜAIではなく台帳を育てるのか

AIに学習させると、何を学んだかが見えない。見えないものは検証できない。
監査器のコードとこの台帳に落とせば、**なぜその判定になるのかを後から誰でも読める**。
「教育」がテキストとして残る＝説明できる、という状態を優先する。

---

## 1. 誤判定ログ

`audit.mjs` の判定が実際と違ったとき、1件1行で足す。**言い訳ではなく、コードをどう直したかまで書く。**

| 日付 | 対象 | 項目 | audit判定 | 実際 | 原因 | audit.mjsをどう直したか |
|---|---|---|---|---|---|---|
| 2026-08-02 | 017-action | 未使用アセットがない | ×（6件削除すべき） | **削除したら事故る** | 参照切れ3件の参照先候補が未参照ファイル側にあった（`hero.png`←`image_0.png`） | 参照切れが1件でもある間は「削除禁止」と根拠に明記し、人間箱へ移動 |
| 2026-08-02 | 全対象 | （判定ではなく副作用） | — | **監査器が対象リポジトリに `.git/index.lock` を残す** | `git status` はmtimeが変わっているとindexを書き戻すためlockを作る。このワークスペースのマウントは unlink が効かずlockが残り、次のcommitを止めていた | indexを一時ディレクトリへコピーし `GIT_INDEX_FILE` で差し替え。lockは/tmp側に出て消える。`--no-optional-locks` 単体では不十分だった。`touch` でmtimeを変えた状態で再現テストし、lockが出ないことを確認 |

### 誤判定#3-#4 の詳細（2026-08-02 全128本一括監査で発覚）

1本だけ見ていたときは気づかなかった偽陽性が、全数調査で一気に出た。**サンプル1本では監査器の精度は測れない**という教訓。

| 回 | 参照切れ | 死にファイル | 何を直したか |
|---:|---:|---:|---|
| 初回 | 37本 | 28本 | — |
| 2 | 21本 | 28本 | `.md` を参照スキャン対象から除外（SPEC.md・CRITIQUE.md に書かれた素材名を「参照切れ」と誤判定していた）／テンプレートリテラル `${...}` を除外／`getImageUrl(` への `url(` 誤ヒットを修正 |
| 3 | 18本 | 28本 | `url(#noise)` のSVGフィルタ参照（`%23`）を除外／`.png` のような拡張子だけの文字列を除外 |
| 4 | 15本 | 28本 | `new URL(request.url)` への誤ヒットを修正（`url(` を大文字小文字区別に）／`%20` のURLデコード対応 |
| 5 | 12本 | 28本 | 実行時にベースパスを足す書き方（`'audio/' + file`）に対応 |
| 6 | 11本 | 28本 | 同名ファイルがフォルダ内のどこかにあれば解決とみなす。判定内容を「**そのファイルがどこにも存在しない**」に限定 |
| 7 | 13本 | 25本 | `import`／動的import／`new Worker`／`addModule`／`serviceWorker.register` を参照経路として追加 |
| **確定** | **13本** | **20本** | サーバー側・テスト・ビルド用スクリプトを死にファイル判定から除外 |

**参照切れが11→13に戻ったのは正しい挙動**。import経路を見るようになったことで、モジュールが存在しないケースを新たに検出したため。

### 2026-09-13 audit.mjs の「BGMループ設定」— WebAudio合成BGMでの偽陽性

| 項目 | 内容 |
|---|---|
| 対象 | `232-carorydas`（ゲームボーイ様式・カードダス×カロリーバトル） |
| audit判定 | × 「ループ指定を検出できない（1回鳴って終わる）」 |
| 実際 | **無限にループしている**。`<audio loop>` を使っていないだけ |
| 原因 | 判定が `loop` 属性／`.loop = true` を探している。本作のBGMは WebAudio の16分ステップシーケンサで、`bgmStep % 32` と先読みスケジューラ（`bgmTick()`）によって曲が循環する。ループの実体が**再生要素ではなく計算**にあるため、文字列検索では原理的に拾えない |
| 検証 | Playwright で全画面を1周（タイトル→ショップ→ガチャ→ずかん→テフダ選択→バトル3ラウンド→けっか→エンディング）通し、コンソールエラー0件・未定義グリフ0件を実測。BGMは `bgmAt` が進み続けるためセッション中止まらない |
| audit.mjsをどう直したか | **直していない**（鉄則: 監査ループは `audit.mjs` を書き換えない）。また、判定を通すためだけに使われない `loop = true` を足すのは採点の細工なので入れない。次に `audit.mjs` を触る機会があれば「AudioContext + 周期スケジューラの存在」をループ実装として認める判定を追加する候補としてここに残す |

**教訓**: 「機能があるか」を**実装手段の文字列**で測ると、別手段で実装した作品を必ず偽陽性にする。
音の有無は harness 側（実行して確認できる層）で測るほうが正しい。

### 2026-09-12 game-harness.mjs の「タップ」判定 — 幕付きタイトル設計での偽陽性

**対象**: `233-gyoretsu-sabaki-shotengai`
**harness判定**: `タップ FAIL（失敗: locator.tap: Timeout 3000ms exceeded.）`
**実際**: ゲームは正常にタッチへ反応する。修正不要。

**原因（裏取り済み）**:
`_tools/game-harness.mjs:189` は `page.locator('button, [role="button"], canvas').first()` ＝
**DOM順の1番目**を叩く。このゲームの1番目は `index.html:261` の `<canvas id="gl">` だが、
`.sheet{position:absolute;inset:0}`（`index.html:108`）のタイトル幕が起動時に全面を覆っている。
WebKit で `document.elementFromPoint(canvas中心)` を実行したところ **タイトル文字の `SPAN`** が返った。
Playwright の hit-target チェックが「対象要素がポインタを受け取れない」と判断してタイムアウトしている。

**裏取りコマンド**: Playwright WebKit（390×844・hasTouch）で
1. `#bStart` を `.tap()` → タイトル `hidden=true` / ステージ選択 `hidden=false` ＝タッチは通っている
2. 幕が消えた後に `#gl` を `.tap()` → **OK**
3. コンソールエラー0 / 失敗リクエスト0

**audit.mjs / game-harness.mjs をどう直したか**: **直していない**。検証器の書き換えは鉄則で禁止のため。
このパターン（起動時に全面の幕を出し、canvas が DOM順1番目にある設計）は他ゲームでも再発するので、
**harness の「タップ」FAIL が単独で出た場合は、幕の有無を `elementFromPoint` で確認してから判断する**。
幕が原因なら偽陽性として扱い、ゲーム側を触らない。

**偽陰性として同時に見つかった穴（harnessが検出できない項目）**:
`bgm-shotengai.m4a` は拡張子 `.m4a`・コンテナ MP4 だが **codec は Opus** だった（Opus in MP4）。
iOS Safari は MP4 中の AAC しか再生しないため実機で無音になる危険があったが、
harness はファイルの codec を見ないので PASS のまま通る。`ffprobe` での codec 確認は人間箱に近い。
→ AAC-LC 128kbps へ変換して解消済み。

### 2026-09-27 audit.mjs の「死にファイル」「参照切れ」— importmap 方式での偽陽性（2項目）

| 項目 | 内容 |
|---|---|
| 対象 | `272-getsuyo-tsukin-rpg`（月曜朝の通勤RPG・three.js r160） |
| audit判定 | ×「読み込まれていないJS/CSSがない」→ `three.module.js` が HTML から未参照 ／ ×「参照切れがない」→ `three`（＋`esbuild` `node:fs` `node:path` `node:url`） |
| 実際 | **両方とも正常**。`three.module.js` は `<script type="importmap">{"imports":{"three":"./three.module.js"}}</script>` 経由で読まれており、ゲームは動く（harness PASS・描画61RAF/秒） |
| 原因 | 判定が `<script src>` と相対パスだけを見ており、**importmap を解決していない**。bare specifier（`three`）はフォルダ内に同名ファイルが無いため「参照切れ」に落ちる。`node:*` と `esbuild` はブラウザ用ではなくビルドスクリプトの依存 |
| 裏取り | **公開済みの `268-final-brawl` で同じ×が再現する**。`node _tools/audit.mjs 268-final-brawl` → 「HTMLから未参照 1件 / 1243.1KB: three.module.js」。268 は importmap 方式で実際に公開・稼働している作品なので、この×は作品側の欠陥ではない |
| audit.mjsをどう直したか | **直していない**（鉄則: 監査ループは `audit.mjs` を書き換えない）。判定を通すためだけに `<script src="three.module.js">` を足すのは、モジュール版では動かない**採点の細工**になるので入れない。次に `audit.mjs` を触る機会があれば「importmap の `imports` を解決してから参照グラフを作る」を追加候補としてここに残す |

**教訓**: 依存の解決方法が増える（importmap / bundler / dynamic import）たびに、**静的な参照グラフは実態から遅れる**。
「HTMLから辿れるか」ではなく「実行して読まれたか」で測れる harness 側に寄せるほうが正しい。


---

### 書き方のルール

- **「たぶん」「おそらく」は書かない。** 裏取りしたコマンドか行番号を残す
- 誤判定の種類は2つ。両方ともここに書く
  - **偽陽性（×なのに実は正しい）** — ループが正しいコードを壊す原因。最悪
  - **偽陰性（○なのに実は壊れてる）** — 実機で落ちる原因。harnessやSPEC側の穴かもしれない
- 直せなかったときは「直せない理由」を書く。空欄にしない

---

## 2. autofix 昇格カウンタ

自動修正を「全部か無か」で解禁しない。**項目ごとに実績で昇格させる**。

**昇格条件: 半自動で3回直して、3回とも再監査で○になったら `autofix: true`**
**降格条件: 誤判定ログに1件でも偽陽性が載ったら即 `false` に戻す**

| 項目 | 成功回数 | 状態 |
|---|---:|---|
| 読み込まれていないJS/CSSがない | 0/3 | 手動 |
| 重複コードがない（同名function重複定義） | 0/3 | 手動 |
| safe-area対応 | 0/3 | 手動 |
| BGM開始処理（ユーザージェスチャー内でunlock） | 0/3 | 手動 |
| 不要なデバッグ出力が残っていない | 0/3 | 手動 |

※ 人間箱の5項目（未使用アセット / 参照切れ / パス切れ / 外部CDN / SPEC.md）は**昇格対象外**。永久に人間が決める。

**現在の自動化率: 0/31項目**

---

## 3. 決定の履歴（監査器の憲法）

判定基準を変えたときは必ずここに残す。基準がいつのまにか緩むのを防ぐため。

| 日付 | 決めたこと | 理由 |
|---|---|---|
| 2026-08-02 | 根拠なしの ○ は実装レベルで × に自動降格 | 「根拠を書いて」と頼む方式は忖度で崩れる |
| 2026-08-02 | 判定は ○/×/― の3値。静的解析で測れない項目は ― | ×と混ぜると直せない項目で永久にFAILしてループが止まる |
| 2026-08-02 | **3MB鉄則を撤廃**。サイズは参考値として表示のみ | 3MB超でFAILにすると大半のゲームが成立しない（タイタン判断） |
| 2026-08-04 | **8MB鉄則を再設定**。公開実体合計 8.00MB超は × / FAIL（`.git` / `node_modules` / `_playtest` 除外） | 携帯回線の実用上限。3MBは厳しすぎたが上限なしは重すぎる（タイタン判断） |
| 2026-08-02 | 人間箱／機械箱の仕分けは `audit.mjs` に静的に書く。AIに仕分けさせない | 仕分けをAIに任せた瞬間に丸投げに戻る |
| 2026-08-02 | 「たぶん直った」でのコミット禁止。判定は exit code のみ | AIの自己申告を信じたのが過去の失敗の根因 |
| 2026-08-02 | 想定外の事態（誤判定・修正しても×が減らない）は**その場で停止して聞く**。事前に分かってる仕様判断は**最後にまとめて4件** | 前者は原因が新鮮なうちに台帳へ書きたい。後者は中断が無駄 |

---

## 4. Obsidian同期について

現状このファイルはリポジトリ内のローカルmd。Obsidianへは同期していない。
Obsidian / Notion のMCPは**認証が通っていない**ため、このセッションからは書き込めない。
（claude.aiのコネクタ設定、または対話セッションで `/mcp` から認証が必要）

同期するとしても、**正はこのリポジトリ内のファイル**にしたい。理由は `audit.mjs` のコードと同じコミットに乗るから。
「判定を変えた」と「台帳に書いた」がgit上で1つの変更として残るのが、あとから追える唯一の形。

### 2026-09-14 同じ偽陽性の再発 — `234-kitaku-onigokko`

**harness判定**: `タップ FAIL（失敗: locator.tap: Timeout 3000ms exceeded.）`
**実際**: タップは通る。修正不要（2026-09-12 の 233 と同一原因）。

**裏取り（Playwright WebKit 390×844・hasTouch で実測）**:
- `document.elementFromPoint(canvas中心)` → **`DIV`（`#overlay` のタイトル幕）**。`<canvas id="game">` はDOM順1番目だが全面を幕が覆う
- 幕を `page.touchscreen.tap(195,300)` → `#overlay` の `display` が `flex` → **`none`** ＝ タッチでゲームが開始している
- 併せて 仮想スティック追従／押しっぱなし保持／ダッシュの press 付与・解除／ミュート（`tg.234.mute`）／ポーズ・再開／Pキー／エンディング2種／JSエラー0件 の **17項目 ALL PASS**

**結論**: 「幕付きタイトル＋canvas」構成では harness のタップ判定は**構造的に必ずFAILになる**（2件目）。
単独FAIL時は `elementFromPoint` で幕を確認し、偽陽性として扱う。採点基準（`game-harness.mjs`）は書き換えない。

### 2026-09-16 3件目 — `241-shichirin-sanma`。ただし今回は**偽陽性として見送らず、実際に直せた**

**harness判定**: `タップ FAIL（失敗: locator.tap: Timeout 3000ms exceeded.）`
**実際**: 233・234 と同一原因（幕付きタイトル＋canvas）。**しかし今回はゲーム側の構造を直して PASS にした。**

**裏取り（Playwright Chromium 390×844・hasTouch・dsf3 で実測）**:
- `document.elementFromPoint(canvas中心)` → **`DIV.how`**（タイトル幕の説明ブロック）。canvas は `document.body.prepend()` でDOM先頭に挿入されていた
- 幕の `#startBtn` を `.tap()` → `state` が `title` → `play` ＝ タッチ自体は通っている

**どう直したか（2行）**:
1. 重なり順を**DOM順ではなく z-index で明示**した（canvas:0 / HUD・パッド:3 / 幕:5）
2. `document.body.prepend(renderer.domElement)` → `appendChild` に変え、**タイトル幕を body 先頭へ移動**した

結果、DOM先頭の操作対象が「押せない canvas」から「実際に見えている開始ボタン」になり、`タップ PASS`。
表示は z-index で制御しているので、幕を前に置いても見た目は1ピクセルも変わらない。

**結論の更新**: 「幕付きタイトル＋canvas」は**必ず偽陽性**ではない。
**canvas がDOM先頭にあること**が原因なので、z-index を明示して幕を先頭に置けば直せる。
これは 238-cactus-oasis の LEARNINGS「開始ボタンを canvas より前に置く」と同じ結論。
→ **単独FAIL時の手順を差し替える**: まず `elementFromPoint` で幕を確認し、
  (a) canvas がDOM先頭なら**直す**（z-index明示＋幕を前へ）、
  (b) 構造上どうしても直せない場合のみ偽陽性として扱う。
採点基準（`game-harness.mjs`）は今回も書き換えていない。

**同時に見つかった偽陰性に近い穴（harnessが拾わない／拾い方が環境に左右される）**:
`描画ループ` の RAF 計測は**機械の負荷に丸ごと引きずられる**。
2026-09-16 のセッションで、**同一コードの 241 が 60 RAF → 3 RAF まで振れた**。
原因は別アプリ（Cursor）が約310%のCPUを占有していたこと（`load average 22.5`）。
2Dキャンバスの 239 は同じ負荷でも 43 RAF で PASS したので、
**WebGL（ソフトウェア描画）だけがCPU競合で潰れる**と切り分けられる。
→ `描画ループ` が FAIL したら、**コードを削る前に `uptime` の load average と `ps aux -r` を見る**。
  負荷が高いときの数値でチューニングすると、実機では不要な画質劣化だけが残る。

### 2026-09-19 4件目 — `243-shiosai-no-yoru`。241と同じ直し方で PASS（偽陽性扱いはしていない）

**harness判定**: `タップ FAIL（失敗: locator.tap: Timeout 3000ms exceeded.）`
**実際**: 233・234・241 と同一原因（幕付きタイトル＋canvasがDOM先頭）。**ゲーム側を直して PASS にした。**

**裏取り（Playwright Chromium 390×844・hasTouch・dsf3 で実測）**:
- `index.html` は `shiosai-no-yoru.html` への meta-refresh。harness はリダイレクト先を計測している（`page.url()` で確認）
- `document.querySelector('button,[role="button"],canvas')` → **`CANVAS#cv`**（DOM順1番目）
- `document.elementFromPoint(canvas中心)` → **`BUTTON#startBtn`**（`#title` の幕が全面を覆う）
- `#startBtn` を `.tap()` → `#title` hidden / `#stage` 表示 ＝ **タッチは元から通っている**
- 幕が消えた後に canvas を `.tap()` → **なお FAIL**。`#stage{position:fixed;inset:0}` が覆うため、
  この作品の canvas は**設計上いつまでもタップ対象にならない**（233・234 との違い。幕を消しても解決しない）

**どう直したか（2手・241と同じ）**:
1. 重なり順を DOM順ではなく **z-index で明示**（canvas:0 / `#stage`:2 / `#dash`・`#hint`:3 / `#title`:5）
2. `<canvas id="cv">` を **body末尾へ移動**（DOM順1番目が `#startBtn` になる）

**結果**: `タップ PASS`（8項目 ALL PASS。`docs/harness-reports/243-shiosai-no-yoru-2026-09-19T09-35-26-329Z.md`）。
見た目の非退行も実測: `getImageData` で背景canvasの描画あり／`verified-title.png` に雨・灯台の背景が写っている。
公開後の本番URLでも JSエラー0・失敗リクエスト0・タップで本文が進むことを確認（`verified-live.png`）。

**この4件で確定した手順**: 単独タップFAILは、まず `elementFromPoint` を見る。
canvas がDOM先頭なら**直す**（z-index明示＋操作対象を前へ）。3件連続で同じ直し方が効いている。

**併せて見つかった穴（harnessが見ない領域）**: harness は「公開されているか」を一切見ない。
243 は harness を通しても **GitHub上にリポジトリが無く 404 のまま**だった（親リポジトリでも未追跡 `??`）。
公開確認は `curl -o /dev/null -w "%{http_code}"` を本番URLに撃つしかない。


### 2026-09-19 新種の穴 — 「本体200・旧エントリだけ404」は harness も audit も検出できない

**症状**: タイタンから「245-raiken-hikari が404」。調べると本体 `https://titan11111.github.io/245-raiken-hikari/` は **200**、
Pages も `status=built`、アセットも全部 200。**壊れていないのに404が出る**状態。

**原因**: 同日の改修で **エントリHTMLを `raiken-hikari.html` → `index.html` に改名**していた。
フォルダ改名はリポジトリごと作り直すので影響が目に見えるが、**エントリ改名は本体URLが200のままなので誰も気づかない**。
改名前に配ったリンク（Slack・メモ・iPhoneのホーム画面）だけが静かに死ぬ。

**なぜ既存の検査を素通りしたか**:
- `game-harness.mjs` は **ローカルの index.html** を見る。旧ファイル名は視界に入らない
- `audit.mjs` は静的監査。**公開URLを一切叩かない**（2026-09-19の243で判明した「harnessが公開状態を見ない穴」と同根）
- publish.sh は `index.html` の存在しか見ない。**消えた旧エントリを検知しない**

**対処（2段）**:
1. 旧ファイル名で1行リダイレクトHTMLを置き直す（meta refresh ＋ `location.replace()`。`?query`・`#hash` も引き継ぐ）
2. `_tools/check-legacy-entry.sh` を新設。LEARNINGS本文から旧エントリ名を拾い、**本番URLへ実際にcurlを撃って** 404を検出する。404が1件でもあれば exit 1

**実測結果（修復済み4本）**: 245 / 242 / 246 / 247 の旧URLが **404 → 200**。本体URLはいずれも200のまま非退行。

**偽陽性を5件出して、証拠付き除外リストで潰した**（`_tools/legacy-entry-ignore.txt`）。
LEARNINGS本文に出てくる `.html` が全部「旧エントリ」ではないため、初版は網を張りすぎていた:
- `025-kamigonn/code_artifact.html` … 分割前の作業ファイル。公開名ではない
- `033-nekubi/controller-wrapper.html` … すでに互換リダイレクト済みの内部ファイル
- `232-carorydas/carorydas.html`・`card-dispenser.html` … LEARNINGSに「git履歴に一度も入っていない」と明記
- `278-elevator-chanbara/elevator-chanbara.html` … 取り込み元のローカルファイル名

**除外に入れてよい条件**: 「そのファイル名が公開URLになったことが一度も無い」と**裏が取れたものだけ**。
「404だが困っていない」では入れない（ここを緩めると検出器が死ぬ）。

**残り4件も同日中に修復済み**（タイタン指示。2026-09-19）:
`231-sky-reign/soten-dive.html` / `237-iai-samurai/iai-samurai.html` /
`240-bear-studio/3d_bear_model_animator.html` / `241-shichirin-sanma/shichirin-sanma-battle.html`
→ 4件とも **404 → 200** を実測。本体URLも全て200のまま非退行。
これで `check-legacy-entry.sh` は **検出0件・exit 0** のクリーン状態になった（＝今後の検出は新規発生分だけ）。

**副次発見（未対応・別件）**: `231-sky-reign` は**親リポジトリにもファイルが追跡されている**（`git ls-files` で10件）。
親側の内容は9/14時点で止まっており、独自リポジトリ（Pagesの配信元）と**二重管理・内容乖離**の状態。
Pagesは独自リポジトリを見ているため公開物への実害はないが、親を触ると古い内容で上書きする事故が起きうる。
他の7本は親では `??`（未追跡）なので、231だけの固有問題。

**鉄則化した学び**: **エントリファイル名を変えるときは、旧名をリダイレクトとして必ず残す。**
そして「公開できたか」は自己申告ではなく **本番URLへのcurlの数字**でしか判定しない。

### 2026-09-19【重要な自己訂正】上の「旧エントリ404」の記述は、8件中7件が誤認だった

**何を間違えたか**: 検出器v1は **LEARNINGS.md の本文** から旧エントリ名を拾っていた。
「エントリを `foo.html` から `index.html` へ変更」と書いてあれば、`…/フォルダ/foo.html` が
かつて生きていたURLだと解釈した。**この解釈が誤り。**

**gitで裏を取った結果**（`git cat-file -e <修復コミット>^:<旧ファイル名>`）:

| フォルダ | 旧名 | 修復直前にリポジトリに実在したか |
|---|---|---|
| 231-sky-reign | `soten-dive.html` | **あり**（`fb6cbda add 231-day055` に実在）★本物 |
| 245-raiken-hikari | `raiken-hikari.html` | なし |
| 242-konta-factory | `konta-factory.html` | なし |
| 246-gesshoku-no-keiyakusha | `gesshoku.html` | なし |
| 247-shiomiso | `shiomiso_game.html` | なし |
| 237-iai-samurai | `iai-samurai.html` | なし |
| 240-bear-studio | `3d_bear_model_animator.html` | なし |
| 241-shichirin-sanma | `shichirin-sanma-battle.html` | なし |

**なぜ「なし」になるのか**: 改名は**ローカルフォルダ内で完結**しており、GitHubリポジトリは
**改名後に新規作成**されている（`git show --stat <初回コミット>` に旧名が無い）。
つまり旧名のURLは**一度も公開されたことがない**。死んでいたのではなく、最初から存在しなかった。

**本当に壊れていたのは 231 の1本だけ**。残り7本に置いたリダイレクトは害はないが、
**壊れていたものを直したわけではない**（将来その名前で来た人を受ける保険にすぎない）。

**根本原因（これが今回いちばんの学び）**:
> **LEARNINGS.md の本文を「証拠」として扱った。本文は作業メモであって証拠ではない。**
> 公開されていたかどうかの証拠は **git履歴** にしかない。

`audit.mjs` の設計思想（○/×に必ず根拠1行）を、自分の調査では守れていなかった。
「LEARNINGSにこう書いてある」は根拠ではなく伝聞。

**検出器をv2へ作り直した**: `_tools/check-legacy-entry.sh`
- 判定を「git履歴に **存在した** かつ HEADに **不在**」に変更（本文は一切読まない）
- 除外リスト `legacy-entry-ignore.txt` は**不要になったので廃止**（本文を読まないので偽陽性の入口が消えた）
- v2の実測結果は v1 と**完全に別のリスト**になった（下記10件。すべて公開実績がgitにある）:
  `012-rocket/index1.html` / `033-nekubi/controller-wrapper.html` /
  `101-nikkisakusei/114-battle_arena/{index,battle_arena_full}.html` /
  `108-bearfait/dogs/slime-reference.html` / `131-oldman-run/ojii-action.html` /
  `151-racing3/gpt-race.html` / `180-action-z/_test_debug.html` ほか
  ※ `_test_debug.html` のようにリダイレクトを置く意味がないものも含む。**機械の出力は候補であって判決ではない**

**未解決のまま残っていること**: タイタンが最初に踏んで404になった実際のURLは、**いまも不明**。
`…/245-raiken-hikari/` は最初から200であり、旧名URLは元々存在しなかった。
つまり**今日の修復8本は、報告された症状の再現には一度も成功していない**。
「それらしい原因を見つけて直した」だけで、症状そのものは未再現。ここを曖昧にしない。

### 2026-10-10 誤判定: 「参照切れ」が `toDataURL(` を拾う（316-korogari-kyubin）

- 症状: `切れ1件: +c.toDataURL((←index.html)`
- 実体: `style.backgroundImage='url('+c.toDataURL()+')'`。canvas で作ったノイズ画像を data URL で貼っているだけで、ファイル参照ではない
- 扱い: 偽陽性。対象ファイルは直していない。監査器も触っていない（文字列連結で組み立てた `url(` を参照として読んでいる）

### 2026-10-12 誤判定: 同梱three.module.jsと検証証跡フォルダ（318-catch-the-phone）
| 項目 | 内容 |
|---|---|
| 該当 | 「重複コードがない」74件／「不要なデバッグ出力」20件／「ファイル構成」／「未使用アセット」45件 |
| 実際 | `index.html` 自身に `console.log/debug/info` は0件、同名function重複もなし。74件・20件はすべて同梱ライブラリ `vendor/three.module.js` の中身（上流のコード）。「未使用アセット45件」は検証証跡 `_playtest/evidence/`、「サブフォルダ」は `vendor/` `_playtest/`（317・他作品も同形） |
| 原因 | 監査が「自作コード」と「同梱ライブラリ」「検証証跡」を区別せず、フォルダ内の全JS/全ファイルを走査している |
| audit.mjsをどう直したか | **直していない**（監査ループは採点基準を書き換えない）。importmapの偽陽性（2026-09-27）と同根。次に `audit.mjs` を触る機会に「`vendor/` と `_playtest/` を除外する」「importmapを解決する」を追加候補とする |
| BGMループ | 318はBGMなし（効果音のみ）。BGMを持たない作品では「ループ指定が無い」は設計どおりで、項目自体が非該当 |

## 2026-10-17 `<body> 開4/閉1` は誤判定（audit.mjs「HTMLエラーなし」）

- 対象: `323-hikari-no-shizuku/index.html`
- 監査の出力: `index.html: <body> 開4/閉1`
- 実測: `grep -o "<body[^>]*>"` は **1件**、`grep -o "</body>"` も **1件**。タグは正しく閉じている
- 原因（2026-10-17 特定）: 開きタグの計数が、JS の比較式 **`pl.x<body.x`** を `<body` として数えている。
  `document.body` ではなく「`<` の直後に識別子 `body` が来る式」が原因なので、ボス当たり判定を書くたびに1件増える。
  実測: `grep -n '<body' index.html` → 1件は本物の `<body>`、残りは `pl.x<body.x+body.w-2`（ジャングルボス・海ボス）
- 扱い: この項目の×は、`grep -nE '<body[ >]'` の実測が 開1/閉1 なら無視してよい。無視した場合は報告でそう言い切る
- audit.mjs をどう直したか: **直していない**（監査ループは採点基準を書き換えない）。
  次に触る機会の候補: 開きタグの正規表現を `<body[\s>]` にする（`<` の後にスペース/`>`が続くものだけ数える）

## 2026-12-22 誤判定2件（374-kuge-fue-to-tsue）

### 「BGMループ設定」×：プログラムで鳴らし続けるBGMを拾えない
- 監査の出力: `ループ指定を検出できない（1回鳴って終わる）`
- 実体: BGMは音声ファイルではなく Tone.js の PluckSynth を、メインループの中で 0.9〜2.2秒ごとに鳴らし続けている（`G.bgm` のタイマー）。止まらないので「1回鳴って終わる」ことはない
- 原因: 監査が `loop` 属性／`.loop=true`／`AudioBufferSourceNode.loop` のような「ファイル再生のループ指定」だけを探している
- 扱い: 偽陽性。BGMをプログラム生成している作品では、この×は無視してよい（無視したら報告でそう言い切る）
- audit.mjs をどう直したか: **直していない**（監査ループは採点基準を書き換えない）。次に触る機会の候補: `setInterval`／`Tone.Transport`／ゲームループ内のタイマーで音を鳴らしている場合を「ループあり」とみなす

### 「HTMLエラーなし」×：`id重複 ${id}` はJSのテンプレート文字列
- 監査の出力: `index.html: id重複 ${id}`
- 実体: `` `<button data-id="${id}" ...>` `` のように、JSのテンプレート文字列の中に書いたHTMLの `id`／`data-id` を、本物のidとして数えている。実行後のDOMでは id は重複していない
- 扱い: 偽陽性。`grep -o 'id="[^"$]*"' index.html | sort | uniq -d` が空なら無視してよい
- audit.mjs をどう直したか: **直していない**。次に触る機会の候補: `${` を含む id 値は数えない

