# Art-to-Live2D (`art-to-live2d`)

[![License: MIT](https://img.shields.io/badge/License-MIT-7c3aed.svg)](./LICENSE)
[![Engine: Zero-SDK WebGL2](https://img.shields.io/badge/Engine-Zero--SDK%20WebGL2-0ea5e9.svg)](./SKILL.md)
[![Format: Agent Skill](https://img.shields.io/badge/Format-SKILL.md-10b981.svg)](./SKILL.md)

An end-to-end **Agent Skill** that turns **any single character illustration** — even a 3/4 view, side profile, dynamic action pose, half-body crop, complex scenery illustration, or rough sketch — into a **100% Zero-SDK WebGL2 2.5D interactive character & responsive Studio** (Desktop + Mobile), complete with rich painterly facial expressions, local offline face tracking, 1:1 magnified Playwright visual QA, and self-contained static deployment.

> **一句话简介**：从任意单张角色立绘（哪怕是侧脸、3/4 视角、半身图或复杂背景）出发，先完成标准对称正面 A-pose 定稿确认，再以**零闭源 SDK 依赖**构建原画级无割裂拆层、纯原生 WebGL2 贝塞尔曲面网格变形与硬件蒙版、100% 本地离线面捕（含隐私点云模式）、极简桌面/移动端双端 Studio，以及 1:1 放大镜级自动化视觉验收。

---

## Core Architectural Highlights

### 1. Gate A — Any Angle → Canonical Front Master & User Sign-Off (`Phase 0`)
- Audits camera yaw/pitch/roll, limb separation, framing scope, and background contrast before touching a single layer.
- Automatically normalizes non-front or half-body inputs into a symmetrical `0°` front A-pose master (`6.0–6.5` slender anime head-to-body ratio by default) on a **lace-safe `#808080` neutral mid-grey matte** (preventing white-on-white background matting from chewing holes into white lace/frills).
- **Hard Stop Sign-Off**: Never enters decomposition until the user explicitly approves the canonical front master sheet.

### 2. Gate B — Zero-Style-Drift Pixel Decomposition & Zero-SVG Ban (`Phase 1`)
- **Strict Zero-SVG Ban**: Strictly forbids synthesizing `<svg>` or procedural Canvas 2D vector curves to fake eyes, irises, lashes, brows, or mouths. Any image-generation quota (`429`) or failure triggers an immediate Hard Stop for user decision.
- **Adaptive Complexity Tiers (`Tier A / B / C`)**: Routes clean cel-shaded characters (`35–47` layers) separately from ornate painterly illustrations (`22–32` anti-seam layers + continuous weighted FFD).
- **Field-Proven Micro-Matting Rules**:
  - **True 3-Layer Non-Hollow Outer-Wing Separation**: `face_base` ← `sheet_clean_face`; **100% uncut** `hair_side_R/L` ← `sheet_calm_closed` (preserving every cheek-framing wisp with zero blink cutouts); `eye_R/L_outer_wing` ← color-unmixed `diff(Master, sheet_calm_closed)`.
  - **3-State Authentic Lid Textures**: Separate painterly `eye_closed` (calm downward blink), `eye_closed_smile` (`^ ^` happy arc), and `eye_sleepy` (`0.30..0.64` half-drooped lid), plus `sat < 42` lower-lash filtering and coral-pink tongue mouth interiors.
  - **Enclosed `#808080` Pocket Purge & Color Unmixing**: Removes trapped neutral-grey background pockets (`area >= 14px`) inside curls, ribbons, legs, and tails while protecting white lace and outer fingertips.

### 3. Zero-SDK WebGL2 2.5D Engine & Local Privacy Face Tracking (`Phase 2–4`)
- **Pure TypeScript + WebGL2**: 4×4 Cubic Bézier Surface FFD, 1D Cubic Bézier strip deformers, unified premultiplied alpha pipeline (including wireframe tint `u_tint.rgb * u_tint.a`), and 5-channel Hardware Stencil masking.
- **Battle-Tested Anatomy & Gaze Math**: Unified `Body → Neck → Head` FK with matched neck-top horizontal yaw parallax, top-down `yTop → yBot` zero-eyeball-leak Stencil blink, unit-circle asymmetric iris safe envelope (eliminating upper-diagonal sanpaku bottom-white separation), eye-dominated vertical cursor tracking (`EyeGazeY ±0.85, AngleY ±2.4°`), anime `透眉` (~68%) / `透眼` (~28%) passes, and 10 coupled spring-pendulum chains.
- **100% Offline MediaPipe Tracking & Figma-Grade Canvas Camera**: Local WASM + `face_landmarker.task` (`0` external CDN calls), One-Euro adaptive filtering, **Privacy Point-Cloud Mode** (`隐私点云模式`), clean **MD3 + Apple HIG** desktop & mobile (`100dvh`, `42dvh` non-blocking sheet) UI, and **focal-point Zoom-to-Cursor / Pinch** + zoom-scaled 1:1 drag-panning (never stuck zooming into the character's waist/belly).

### 4. Gate C — Mandatory 1:1 Magnified Visual QA (`Phase 5–6`)
- Automated cross-platform Playwright WebGL verification (`d3d11` on Windows, `metal` on macOS, `gl` on Linux) via [`scripts/generate_magnified_qa_diff.mjs`](./scripts/generate_magnified_qa_diff.mjs):
  - `compare_face_2x_side_by_side.png` (`2×` Face, Hairpins, Eyes & Collarbones vs. Canonical Master)
  - `compare_body_1_5x_side_by_side.png` (`1.5×` Bodice, Sleeves, Fingertips & Lace Skirt vs. Canonical Master)
  - `compare_eyes_mouth_5state.png` (`2×` 5-State Strip: `Open | Calm Blink | Happy Smile | Wink | Sleepy + Open Mouth`)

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
│   ├── phase0-canonical-front-master.md             # Input audit, 6.0-6.5 ratio, #808080 matte & Gate A sign-off
│   ├── phase1-adaptive-decomposition-matting.md     # Gate B, Tier A/B/C routing, 3-layer outer-wing split & matting
│   ├── phase2-webgl2-rig-physics-anime.md           # Bézier FFD, 5-ch Stencil, FK, blink/gaze math & spring physics
│   ├── phase3-4-local-tracking-minimal-studio.md    # Local MediaPipe, One-Euro, Privacy Mode & MD3+HIG dual chrome
│   └── phase5-6-magnified-qa-packaging-deploy.md    # Magnified Playwright QA, static zip & Cloudflare Workers deploy
├── scripts/
│   └── generate_magnified_qa_diff.mjs               # Cross-platform 2x/1.5x/5-state Playwright WebGL QA generator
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
