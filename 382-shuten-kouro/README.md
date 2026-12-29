# 朱天航路 — Unity制作途中・正式版未公開
**Source candidate 382-shuten-kouro — NOT a shipped Unity player.** Original 3D assets and actual Unity game code; Unity Editor not available in the cloud and Mac not connected.
## 開く
- `UnityProject/` を既存Unity Hubで開く（6000.3.26f1を想定）。WebGL Build Support とライセンスを確認。プロジェクト以外を更新しない。
- `Blender/ShutenAssets.blend`: 9種類の編集可能なモデル。 `Blender/generate.py`: 再生成。FBXはUnityProject/Assets/Resources/Models/。
- Editorのメニュー **TITAN → Shuten → Prepare Scene** でFBXが実際に読めることを確認、シーンを生成。シーンのScene/Playで軸・寸法・材質・メッシュを目視。
- Play中、**TITAN → Shuten → Run Simulation Checks (Play Mode)**。実際のTick・勝敗等の状態検査が走る。コンソール SHUTEN_PASS を保存。この検査は描画/人体・操作性・バランスを保証しない。
- その後、通常速度で3分通しプレイ、ボス撃破・敗北・再挑戦・時間切れ・ポーズ、キーボード操作、スマホ操作を確認。設定も確認。ゲームに不具合があれば修正し再検証。
## Build command (Mac)
```bash
cd /path/to/382-shuten-kouro
UNITY="/Applications/Unity/Hub/Editor/6000.3.26f1/Unity.app/Contents/MacOS/Unity"
test -x "$UNITY" || { echo "Unity Editor not found; use actual installed path"; exit 1; }
test -d "$(dirname "$UNITY")/../PlaybackEngines/WebGLSupport" || echo "Confirm WebGL Build Support in Unity Hub"
export SHUTEN_WEBGL_OUT="$PWD/WebGL"
"$UNITY" -batchmode -nographics -quit -projectPath "$PWD/UnityProject" -buildTarget WebGL -executeMethod ShutenBuild.BuildWebGL -logFile "$PWD/unity-build.log"
grep 'SHUTEN_BUILD_OK' unity-build.log || exit 1
python3 -m http.server 8765 --directory WebGL
```
ブラウザーで http://127.0.0.1:8765/ を開き、Unityがロードされ実際に開始・操作・再挑戦できるか確認する。物理iPhoneは別途。デスクトップからPlaywrightの端末再現を実機と混同しない。付属 `Tests/test_controls.py` はUnityなしのDOMアダプター単体検証のみ。Chromium実体を設定して動かす（テスト内のモック受信機はゲームではなく、通信内容の検証専用）。
## 公開
GitHub-game main はリモート再確認して、382が使われていない場合のみ新規フォルダを追加。今回のソースブランチをそのままmainへマージしない。公開用フォルダには **検証合格済みWebGL出力の中身**、SPEC/LEARNINGSのみ置く。ソース・.blendはsourceブランチで保存し、WebGL出力に含めない。20,000,000 bytes以下、既存の `node _tools/controller-audit.mjs <folder>` と applicable harness を実行し合格後にコミット/push（force禁止）。もし番号が変わった場合、公開前にフォルダ名とtgキー、記録を直す。GitHub Pagesが実際にロードするまで完了扱いしない。
## 現時点の証拠
- Blender 4.3.2: 9 FBXを生成、再インポートでメッシュ・頂点・材質・範囲を確認。`Blender/fbx-reimport.json`。Unity側の検証は未実施。
- GitHubの既存380番の FCコントローラーCSS/JSをバイト一致でコピー。公開リポジトリの正本パスが404のため既存作品コードを採用。 `node _tools/controller-audit.mjs 382-shuten-kouro` 17/17（テンプレート静的監査）。ブラウザ実操作は未実施：クラウドのChromium実体欠落、ダウンロード失敗、別ブラウザlocalhost接続不可。 
- C#ソース作成。Unityコンパイル、FBXのUnity取り込み、Play、WebGLビルド・起動、実機、完成判定は未実施。
