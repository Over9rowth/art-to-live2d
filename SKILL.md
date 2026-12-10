---
name: art-to-live2d
description: >-
  End-to-end commercial Web Live2D-style 2.5D character & Studio production workflow
  from any character image (front-facing, 3/4 view, side profile, dynamic pose,
  half-body, complex background, or rough sketch). Enforces canonical front master
  generation with user sign-off, zero-style-drift adaptive layer decomposition
  (strictly banning SVG/procedural fake facial features), zero-SDK WebGL2 Bézier FFD
  + Stencil + coupled spring-pendulum physics rigging, 100% local MediaPipe ARKit 52
  face tracking with Privacy Mode, minimal MD3 + Apple HIG desktop/mobile Studio UI,
  mandatory 1:1 magnified side-by-side Playwright visual QA, and Cloudflare Workers
  Static Assets deployment. Use whenever the user wants to create, convert, rig,
  visually audit, package, or deploy an interactive web 2.5D / Live2D character avatar.
---

# Art-to-Live2D — Any Character Illustration to Commercial Web 2.5D Studio

Turn **any** single character artwork into a commercial-grade, zero-SDK WebGL2 2.5D interactive character and responsive Studio (Desktop + Mobile), shipped as a 100% self-contained static bundle with zero external CDN dependencies and zero art-style degradation.

## Three Non-Negotiable Iron Gates (Hard Stops)

1. **Gate A — Canonical Front Master User Sign-Off (Phase 0)**:
   - Never slice or rig a non-front, cropped, winking, limb-fused, or background-conflicting image directly.
   - Normalize any input into a symmetrical front standing A-pose master (`6.0–6.5` slender head-to-body ratio unless chibi) on a contrast-safe matte (`#808080` behind white lace/frills), present `[Original Input | Proposed Front Master]`, and **STOP until the user explicitly approves the master!**
2. **Gate B — Image-Gen Quota / Failure Hard Stop & Zero-SVG Ban (Phase 1)**:
   - If `image-generator` (or an authorized external image model) hits `429 RESOURCE_EXHAUSTED`, fails, or drifts off-style, **STOP immediately and ask the user how to proceed** (wait for quota / external API key / authorize Tier-C conservative original-texture skinning).
   - **STRICTLY FORBIDDEN**: Never generate `<svg>`, Canvas 2D vector curves, or procedural shapes to fake eyes, irises, lashes, brows, mouths, hair, or accessories.
3. **Gate C — 1:1 Magnified Face (2×), Body (1.5×) & 5-State Facial QA Gate (Phase 5)**:
   - Generate and visually inspect (`read_file`) **`compare_face_2x_side_by_side.png`**, **`compare_body_1_5x_side_by_side.png`**, and **`compare_eyes_mouth_5state.png`** (`睁眼 | 温柔闭眼 | 开心笑眼 | Wink | 慵懒半眯眼+张口`). Any style drift, white halo, black cut line, blink leak, or chewed white lace blocks delivery.

---

## 7-Phase Execution Pipeline

Execute Phases `0 → 6` strictly in order. Read each phase's linked reference document before starting that phase.

### Phase 0: Input Triage, Canonical Front Master & User Sign-Off
1. Run the **6-Point Rigging Readiness Audit** and **10-Point Character Identity Lock**.
2. Generate or normalize the symmetrical front A-pose master (`3:4`, **6.0–6.5 head-to-body slender proportions** unless chibi, `#808080` mid-grey matte whenever white lace/frills exist).
3. Present the master for sign-off (highlighting leg proportions & reconstructed footwear if expanded from half-body). **Wait for explicit user confirmation before entering Phase 1.**
- Audit rubric, identity lock, background matrix & sign-off prompt: [references/phase0-canonical-front-master.md](./references/phase0-canonical-front-master.md)

### Phase 1: Complexity Tiering & Pixel-Locked Layer Decomposition
1. Classify the master into **Tier A** (cel-shaded, 35–47 parts), **Tier B** (ornate/painterly lace & curls, 22–32 parts + continuous FFD), or **Tier C** (user-authorized zero-redraw original-texture skinning fallback).
2. Extract 3-state closed/half-closed eyes (`closed`, `closed_smile`, `sleepy`) + **3-layer non-hollow outer-canthus lash separation** (`face_base` ← `clean_face`, uncut `hair_side` ← `calm_closed`, `eye_outer_wing` ← `diff(Master, calm_closed)`), prevent eyelid-crease ghosts in `hair_bangs`, purge enclosed `#808080` pockets, and de-fringe alpha edges.
3. Composite all resting parts to `sanity_composite_diff.png` over light & dark mattes and verify via `read_file` before writing WebGL code.
- Tier rules, quota Hard Stop & matting math: [references/phase1-adaptive-decomposition-matting.md](./references/phase1-adaptive-decomposition-matting.md)

### Phase 2: Zero-SDK WebGL2 Rigging, Stencil, Spring Physics & Anime Conventions
1. Build pure TypeScript + WebGL2 deformation (`bezierWarp.ts`), unified premultiplied alpha (`gl.ONE, gl.ONE_MINUS_SRC_ALPHA`, including wireframe `u_tint.rgb * u_tint.a`), and 5-channel Hardware Stencil masking.
2. Enforce unified **`Body → Neck → Head` Forward Kinematics** (matched neck-top yaw parallax), zero eye `tiltShearY`, **zero-eyeball-leak top-down `sclera` collapse (`yTop → yBot`)**, **unit-circle elliptical iris safe envelope** (anti-sanpaku), **eye-dominated vertical cursor look-at (`EyeGazeY ±0.85`, `AngleY ±2.4°`)**, anime passes (`透眉` ~68%, `透眼` ~28%, forehead bangs shadow), 10 coupled spring-pendulum chains, and smooth facial expression transitions.
- Deformation math, shaders, FK & spring-pendulum specs: [references/phase2-webgl2-rig-physics-anime.md](./references/phase2-webgl2-rig-physics-anime.md)

### Phase 3: 100% Local MediaPipe ARKit 52 Face Tracking & Privacy Mode
1. Bundle `@mediapipe/tasks-vision` WASM + `face_landmarker.task` locally under `public/mediapipe/` (zero external CDN calls).
2. Apply per-channel **One-Euro Adaptive Filtering**, neutral calibration, optional Web Audio lip-sync, **Privacy Point-Cloud Mode**, and zero-lag `faceDetected` boolean edge sync.

### Phase 4: Minimal MD3 + Apple HIG Studio Chrome (Desktop + Mobile)
1. Apply **MD3** tokens + **Apple HIG** frosted glass (Light & Dark). Plain `<Character> Studio` title only—zero logos, zero tech badges, zero colored button dots.
2. Build responsive Desktop (`>= 1024px`) floating docks (`光标头身跟随幅度 0%–150%` slider in `物理` tab) and Mobile (`< 1024px`) `MobileStudioChrome.tsx` (`100dvh`, `42dvh` non-blocking sheet, `0.045–0.065` tall-ear safe lift, `nowrap` mode pills, idle `1×1` hidden `<video>`).
3. Enforce **Figma-Grade Canvas Camera Controls**: wheel & 2-finger pinch **must zoom toward the cursor / pinch focal point** (never blind belly-center zoom; `+` button biases toward face/upper chest from rest), left-mouse drag **always** pans 1:1 in all modes (`setPointerCapture`, `.studio-chrome { pointer-events: none }`), mobile 1-finger drag automatically pans whenever `zoom > 1.05`, and pan bounds scale dynamically with `zoom` (`maxPan >= 0.65 * zoom`) so head and boots remain reachable at high zoom.
- Tracking architecture, UI tokens & mobile ergonomics: [references/phase3-4-local-tracking-minimal-studio.md](./references/phase3-4-local-tracking-minimal-studio.md)

### Phase 5: 1:1 Magnified Side-by-Side & 5-State Facial Visual QA
1. Launch Playwright Chromium with OS-matched ANGLE WebGL (`d3d11` Windows / `metal` macOS / `gl` Linux) and run [scripts/generate_magnified_qa_diff.mjs](./scripts/generate_magnified_qa_diff.mjs).
2. Inspect **`compare_face_2x_side_by_side.png`**, **`compare_body_1_5x_side_by_side.png`**, **`compare_eyes_mouth_5state.png`**, and the 8 desktop/mobile interactive shots via `read_file` against [resources/qa-audit-checklist.md](./resources/qa-audit-checklist.md).

### Phase 6: Self-Contained Archive & Cloudflare Workers Static Assets Deploy
1. Scrub `.DS_Store` / `Thumbs.db`, verify zero external CDN URLs in `dist/`, package `<project>-static.zip`, and deploy via `wrangler.jsonc` (or Cloudflare MCP `assets-upload-session` direct upload if local `wrangler` is unauthenticated), followed by live `HTTP 200` asset smoke tests.
- Playwright QA matrix, cross-platform commands & Cloudflare config: [references/phase5-6-magnified-qa-packaging-deploy.md](./references/phase5-6-magnified-qa-packaging-deploy.md)

---

## Summary Quality Gates

| Gate | Pass Requirement |
|---|---|
| **Master Sign-Off** | Front A-pose (`6.0–6.5` ratio) on contrast-safe matte explicitly confirmed by user before Phase 1 |
| **Art Style Fidelity** | 100% faithful painterly/cel textures; **0 SVG/procedural facial parts**; quota `429` halts immediately |
| **1:1 Magnified QA** | `compare_face_2x`, `compare_body_1_5x` & `compare_eyes_mouth_5state` inspected via `read_file` |
| **2.5D Anatomy & Gaze** | Unified `Body→Neck→Head` FK; 0 eye shear; `yTop→yBot` 0-leak blink; elliptical iris safe zone; `透眉`/`透眼` |
| **Zero-CDN & Camera UX** | `base: './'`, local `public/mediapipe/*`, 0 external calls; **zoom-to-cursor** (never belly-locked) + unblocked 1:1 drag-pan at all zooms |

---

## Trademark & Non-Affiliation Notice

This skill defines an original, **100% Zero-SDK** WebGL2 2.5D Bézier Free-Form Deformation (FFD), Hardware Stencil masking, and coupled spring-pendulum physics workflow. It is an independent open-source project and is **not** affiliated with, endorsed by, or sponsored by Live2D Inc., nor does it bundle, wrap, or depend on any proprietary Live2D® Cubism SDK code or file formats. `Live2D` is a registered trademark of Live2D Inc. and is referenced strictly in descriptive nominative context for interactive 2.5D anime character rigging workflows.
