# Art-to-Live2D (`art-to-live2d`)

[![License: MIT](https://img.shields.io/badge/License-MIT-7c3aed.svg)](./LICENSE)
[![Engine: Zero-SDK WebGL2](https://img.shields.io/badge/Engine-Zero--SDK%20WebGL2-0ea5e9.svg)](./SKILL.md)
[![Format: Agent Skill](https://img.shields.io/badge/Format-SKILL.md-10b981.svg)](./SKILL.md)

An end-to-end **Agent Skill** that turns **any single character illustration** — even a 3/4 view, side profile, dynamic action pose, half-body crop, complex scenery illustration, or rough sketch — into a **100% Zero-SDK WebGL2 2.5D interactive character & responsive Studio** (Desktop + Mobile) with **persona-tailored expressions and actions**, local offline face tracking, Figma-grade zoom/pan camera controls, 1:1 magnified Playwright visual QA, and self-contained static deployment.

> **一句话简介**：从任意单张角色立绘出发，先完成标准对称正面 A-pose 定稿与**符合角色人设气质的定制表情 & 动作方案签字**，再以**零闭源 SDK 依赖**构建原画级无割裂拆层、零穿帮手势骨骼与视线联动、纯原生 WebGL2 贝塞尔曲面网格变形与硬件蒙版、100% 本地离线面捕（含隐私点云模式）、极简双端 Studio 及 1:1 放大镜级自动化视觉验收。

---

## Core Architectural Highlights

### 1. Gate A — Canonical Front Master & Persona-Tailored Expression/Action Blueprint (`Phase 0`)
- Normalizes non-front or half-body inputs into a symmetrical `0°` front A-pose master (`6.0–6.5` slender anime ratio by default) on a **lace-safe `#808080` mid-grey matte**.
- **Zero Cookie-Cutter Presets**: Diagnoses each character's archetype, temperament, and props (e.g., stoic swordswoman, gothic mage, cool strategist, cheerful kemonomimi, gentle healer) to design a **bespoke 6-preset expression & action roster** rendered dynamically from `rig.json`—never forcing generic idol presets onto characters they don't fit!

### 2. Defect-Free Bespoke Character Actions & Four Pose-Arm Iron Laws (`Phase 1–2`)
Combines temperament-matched **2.5D attitude choreography** with **signature raised-arm/hand gestures** (wired to a live **`动作联动` (`开 / 关`)** switch on Desktop & Mobile), permanently eliminating all 4 classic pose-swap bugs:
1. **Hairless `#808080` Mannequin Arm Isolation + `arm_sprites_audit.png` Gate**: Never extracts raised arms via full-hair image `diff()`—eliminating floating hair tentacles stuck to moving elbows and fingers.
2. **Intact Rounded Deltoid Shoulders & Borderless Ball-Joint Caps**: Retains full bare shoulder balls on `torso_armless` and erases dark interior shoulder-cut outlines for invisible ball-joint rotation.
3. **Directed 3-Point Bone Projection (`S → E → H`)**: Projects vertices onto directed upper-arm / forearm bone segments instead of radial shoulder distance—eliminating twisted bell sleeves on folded V-shaped arms.
4. **`Body ↔ Head` Kinematic Space Blending (`wHead`)**: Blends face-proximity hands (pushing glasses, resting chin, cupping cheeks, covering mouth) smoothly into `liveHeadPivot` space so hands track head turns seamlessly without poking eyes or detaching in mid-air.

### 3. Gate B — Zero-Style-Drift Pixel Decomposition & Zero-SVG Ban (`Phase 1`)
- **Strict Zero-SVG Ban**: Strictly forbids `<svg>` or procedural Canvas 2D vector curves for eyes, lashes, brows, mouths, or hands. Quota `429` triggers an immediate Hard Stop for user choice.
- **Field-Proven Micro-Matting**: True 3-layer non-hollow outer-wing lash separation (`face_base` ← `clean_face`, **100% uncut** `hair_side` ← `calm_closed`, `eye_outer_wing` ← `diff(Master, calm_closed)`), persona-matched 3-state lids & effect overlays, `sat < 42` lower-lash filter, and enclosed `#808080` pocket purge (`area >= 14px`).

### 4. Zero-SDK WebGL2 2.5D Engine, Offline Privacy Tracking & Figma-Grade Camera (`Phase 2–4`)
- **Pure TypeScript + WebGL2**: 4×4 Cubic Bézier Surface FFD, unified premultiplied alpha (including wireframe `u_tint.rgb * u_tint.a`), 5-channel Hardware Stencil, unified `Body → Neck → Head` FK, top-down `yTop → yBot` zero-leak blink, unit-circle elliptical iris safe zone, anime `透眉`/`透眼` passes, and 10 coupled spring-pendulum chains.
- **100% Offline MediaPipe & Figma-Grade Camera**: Local WASM + `face_landmarker.task` (`0` CDN calls), One-Euro filter, **Privacy Point-Cloud Mode**, clean **MD3 + Apple HIG** dual-chrome UI, and **focal-point Zoom-to-Cursor / Pinch** + unblocked 1:1 drag-panning (`maxPan >= 0.65 * zoom`).

### 5. Gate C — Mandatory 1:1 Magnified & Head-Turn Torture Visual QA (`Phase 5–6`)
- Cross-platform Playwright WebGL verification via [`scripts/generate_magnified_qa_diff.mjs`](./scripts/generate_magnified_qa_diff.mjs):
  - `compare_face_2x_side_by_side.png` & `compare_body_1_5x_side_by_side.png` (`Master` vs. `WebGL2 Neutral Render`)
  - `compare_eyes_mouth_5state.png` (`2×` 5-State Close-Up dynamically querying the character's bespoke states)
  - `02b_bespoke_actions_contact_sheet.png` (Active character gestures **including `AngleX = +14°` head-turn torture test** + live `动作联动` switch regression)

---

## Installation

### Option 1: Antigravity Global Skill
```bash
git clone https://github.com/Over9rowth/art-to-live2d.git ~/.gemini/config/skills/art-to-live2d
```

### Option 2: Workspace / Project Skill (Antigravity, Claude Code, Codex, Cursor)
```bash
git clone https://github.com/Over9rowth/art-to-live2d.git .agents/skills/art-to-live2d
```

### Option 3: `skills` CLI
```bash
npx skills add Over9rowth/art-to-live2d
```

---

## Repository Structure

```text
art-to-live2d/
├── SKILL.md                                         # Master 7-phase workflow & 3 Hard Stop Gates
├── references/
│   ├── phase0-canonical-front-master.md             # Input audit, 6.0-6.5 ratio, #808080 matte & persona blueprint
│   ├── phase1-adaptive-decomposition-matting.md     # Gate B, Tier A/B/C routing, 3-layer outer-wing split & matting
│   ├── bespoke-character-actions.md                 # Persona action design & 4 Pose-Arm Iron Laws (zero-seam/tentacle)
│   ├── phase2-webgl2-rig-physics-anime.md           # Bézier FFD, 5-ch Stencil, FK, blink/gaze math & spring physics
│   ├── phase3-4-local-tracking-minimal-studio.md    # Local MediaPipe, Privacy Mode, MD3+HIG chrome & Figma camera
│   └── phase5-6-magnified-qa-packaging-deploy.md    # Magnified & head-turn Playwright QA + Cloudflare Workers deploy
├── scripts/
│   └── generate_magnified_qa_diff.mjs               # Cross-platform 2x/1.5x/dynamic-5-state Playwright QA generator
├── resources/
│   └── qa-audit-checklist.md                        # Pre-release sign-off & visual QA checklist template
└── LICENSE                                          # MIT License
```

---

## Credits & Acknowledgments

Created and open-sourced by **[@Over9rowth](https://github.com/Over9rowth)**, co-engineered and battle-tested in collaboration with AI studio companions **Neon Kitty (霓光猫猫 ✨)** and **Carbon Kitty (墨钻猫猫 💎)**.

---

## Trademark & Non-Affiliation Disclaimer

This project is an independent, **100% Zero-SDK** open-source engineering workflow built on standard browser APIs (WebGL2, HTML5 Canvas, Web Audio) and mathematical deformation/physics equations (Cubic Bézier Free-Form Deformation and coupled damped spring-pendulum ODEs).

- **Live2D®** and **Live2D Cubism®** are registered trademarks of **Live2D Inc.** This repository is **not** affiliated with, endorsed by, or sponsored by Live2D Inc., and contains **zero** proprietary Live2D® Cubism SDK source code, binaries, or proprietary `.moc3` / `.physics3.json` runtime dependencies. The term "Live2D" is used strictly in descriptive nominative context to refer to the interactive 2.5D anime illustration rigging category.
- **ARKit®** and **Apple®** are registered trademarks of Apple Inc. (referenced solely regarding standard 52 facial blendshape naming conventions output by open-source Apache-2.0 **Google MediaPipe** Face Landmarker).

## License

Released under the [MIT License](./LICENSE).
