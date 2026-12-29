# 朱天航路 / SHUTEN KOURO | Unity 2.5D
2026-12-30 JST / candidate 382 (main checked 8ff258049ba9984f122f2672ec69cac08fbcd06f).
**状態: source preparation, no Unity Editor or WebGL build on this host.** Do not release before checks.
## Experience
A lacquered spirit ship travels upstream at night. Gold outlines, ivory wings, jade exhaust; moonlit water, vermilion gates, bamboo, blossoms, sacred rocks. Overhead perspective orthographic, actual Blender meshes. Contrasting color: crimson enemies, glowing amber hostile shots, jade friendly shots. Small white hit core.
## Control first
WebGL template uses 75% viewport game, lower 25% controller. Exact FC control JS/CSS copies from 380-reverse-invader at main SHA above; authoritative titans-ui path returned 404 on public remote. Adapter maps arrow/WASD, shift slow, Space bomb, Escape pause. Touch left pad, right bomb/slow, centre pause; blur/visibility clears inputs. UI start/retry/settings live outside canvas. In Editor native keyboard fallback. Settings scope tg.382.*. Reduced effects mode stops vibration and limits flash/shake.
## Game
180s fixed stage clock; six phases at 0,30,60,90,120,150. Boss at 150, clears enemy/bullets; 1.5s warning; boss only counts a kill before timeout. 5 HP, 3 bombs, 2s invulnerability, auto fire, small hit radius, speed low 45%. Enemy waves with predictable spacing, targeting warning via a visible charging ring, sparse patterns and no offscreen contact. Boss health 130, auto shots 6/s at 1 damage (22s nominal), aim matters, bomb 12 damage; tune via playtest. Boss with alternating broad fans and lanes, warning before fire. Pause halts simulation. Result, retry, volume and reduced effects. Object pools, fixed 60Hz with accumulated unscaled delta while playing. Audio effect only, no copyrighted melody or external assets.
## Asset contract
Blender .blend master + generator Python and FBX: Ship, Wisp, Kite, OniBoss, Torii, Lantern, Bamboo, Rock, Sakura. Use Resources/Models named exactly; export Y-up with vertex color/material, reimport FBX in Blender to verify geometry. Unity import and material axes must still be verified in Editor; no image substitute.
## Gate
C# compile, Play, six phases, early clear, defeat/retry, timeout, pause, web keyboard/touch, mobile browser and real iPhone, unchanged controller audit, build <=20MB and real startup. Source-only branch until passed, no fake index on main.
