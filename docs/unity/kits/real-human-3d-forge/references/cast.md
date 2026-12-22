# cast.json の書き方

人物の配列。`assets/cast_example.json` に例が8人分ある（係長・経理・受付・新人・座る社員2人・怪異の議長・人間の議長）。例の顔画像は `Days/day132/Art/face_*.png` を `faces/` に写して使う。

| 項目 | 意味 |
|---|---|
| `id` | 半角の名前。ファイル名になる |
| `role` | `main`（表情あり、既定）／ `seat`（座ったままの脇役。軽い）／ `boss`（時計頭・6本腕） |
| `gender` `age` | `male` / `female`、年齢。18歳以上の大人だけを作る |
| `tall` | 身長(m) |
| `height` `muscle` `weight` | 体型の調整。0〜1、0.5が普通 |
| `mix` | 骨格の混ぜ具合。0に近いほど東アジア寄り。既定0.25 |
| `skin` `eye` `brow` `lash` | 肌、目、眉、まつ毛 |
| `outfit` `hair` `shoes` | `{"id":…, "tint":[赤,緑,青]}`。tintは明るさの倍率 |
| `recolor` | 服の塗り替え。`black` `gray` `charcoal`（経理の服の型専用でネクタイがワイン色） `navy` `brown` |
| `glasses` | `true` で眼鏡 |
| `props` | `lanyard`社員証、`watch`腕時計、`torch`懐中電灯、`arm_cover`腕カバー、`pen`赤ペン、`calculator`電卓、`scarf`スカーフ、`headset`インカム、`stockings`黒ストッキング |
| `shape` | 顔や体の細かい調整。`{"eyes/*-eye-bag-incr":0.6}` のように書く |
| `face_fit` | `img` 顔画像の場所、`pts` 目印21点 |
| `motion` | 下の表 |

## face_fit の21点（1536×1536基準、画像の左から見た順）

0 左目の外側の端、1 左目の内側の端、2 左の上まぶたの頂点、3 左の下まぶたの底、4 右目の内側、5 右目の外側、6 右の上まぶた、7 右の下まぶた、8 小鼻の左、9 小鼻の右、10 鼻の下の付け根、11 口角の左、12 口角の右、13 上唇の上、14 唇の合わせ目、15 下唇の下、16 あごの先、17 口の高さの輪郭左、18 同じく右、19 目の高さの顔の左端（もみあげの内側）、20 同じく右端

目の8点がいちばん大事。ここがずれると、目のふちとまばたきが崩れる。

## motion

| 項目 | 意味 |
|---|---|
| `arm` | 腕の下ろし具合。大きいほど体に近い。32〜36 |
| `grip` | `true` で右手を握る（懐中電灯など） |
| `posture` | `slouch` 猫背、`straight` 背すじを伸ばす、`feet_together` 足をそろえる |
| `idle` | `hands_front` で体の前に手を重ねる |
| `special` | しぐさ。`point` 指し示す、`glasses` 眼鏡に触る、`headset` 左耳のインカムに触る |
| `walk` | `style` 歩き方：`steady` 落ち着いた、`brisk` きびきび、`light` 軽い、`easy` ゆったり、`calm` 小さめ。`step` 歩幅(0.7〜1、既定0.9)、`arms` 腕の振り(0〜1)、`lean` 前傾(度)、`splay` 腕を体から離す角度 |

できる動き：main は idle, walk, talk, surprise, special, bow(おじぎ)。seat は sit, nod, wake, alert。表情：blink, smile, tired, surprise, angry, talk。

## 選べる素材

- 肌：`middleage_asian_female`、`middleage_asian_male`、`middleage_caucasian_female`、`middleage_caucasian_male`、`old_asian_female`、`old_asian_male`、`old_caucasian_female`、`old_caucasian_male`、`young_asian_female`、`young_asian_male`、`young_caucasian_female`、`young_caucasian_female2`、`young_caucasian_male`、`young_caucasian_male2`
- 目：`blue`、`bluegreen`、`brown`、`darkbrown`、`blackbrown`、`brownlight`、`deepblue`、`green`、`grey`、`ice`、`lightblue`
- 髪：`afro01`、`bob01`、`bob02`、`braid01`、`culturalibre_hair_01`、`culturalibre_hair_02`、`culturalibre_hair_05`、`elvs_double_mh_braid`、`elvs_french_braid_variation`、`elvs_reverse_french_braid_bun`、`long01`、`ponytail01`、`rehmanpolanski_hair_bun_brown`、`short01`、`short02`、`short03`、`short04`、`toigo_blunt_bob`、`toigo_blunt_bob_with_bangs`、`toigo_curled_under_bob`、`toigo_curled_under_bob_with_bangs`、`toigo_inverted_bob`、`toigo_inverted_bob_with_bangs`
- 服：`aethelraed_flapper_dress`、`female_casualsuit01`、`female_casualsuit02`、`female_elegantsuit01`、`female_sportsuit01`、`male_casualsuit01`、`male_casualsuit02`、`male_casualsuit03`、`male_casualsuit04`、`male_casualsuit05`、`male_casualsuit06`、`male_elegantsuit01`、`male_worksuit01`、`mindfront_kimono`、`toigo_bodice_dress_with_lace_ruffle_skirt`、`toigo_cut_out_dress`、`toigo_dress_with_tiered_skirt`、`toigo_female_double-breasted_suit`、`toigo_female_suit`、`toigo_halter_dress_midi`、`toigo_halter_dress_with_fluted_skirt`、`toigo_male_double-breasted_suit`、`toigo_strapless_ruffle_top_dress`、`toigo_suit_with_dinner_jacket`、`toigo_suit_with_jacket_and_bowtie`、`wdg_mycenaean_tunic`、`female_sportsuit01_racer`
- 靴：`shoes01`、`shoes02`、`shoes03`、`shoes04`、`shoes05`、`shoes06`
- 眉：`eyebrow001`〜`eyebrow012`、まつ毛：`eyelashes01`〜`eyelashes04`

動作を確かめた服は `male_elegantsuit01`、`toigo_female_double-breasted_suit`、`toigo_female_suit`、`toigo_male_double-breasted_suit`。ほかは組み立て後の確認シートで見る。

