---
name: art-to-live2d
description: >-
  End-to-end commercial Web Live2D-style 2.5D character & Studio production workflow
  from any character image (front-facing, 3/4 view, side profile, dynamic pose,
  half-body, complex background, or rough sketch). Enforces canonical front master
  generation and bespoke persona-tailored expression & action design with user
  sign-off, zero-style-drift adaptive layer decomposition (strictly banning
  SVG/procedural fake parts), defect-free pose-arm kinematics (hairless arm
  isolation, intact deltoid ball-joints, S->E->H bone projection, and Body<->Head
  space blending), zero-SDK WebGL2 Bézier FFD + Stencil + coupled spring-pendulum
  physics, 100% local MediaPipe ARKit 52 face tracking with Privacy Mode, minimal
  MD3 + Apple HIG desktop/mobile Studio UI with Figma-grade zoom/pan camera,
  mandatory 1:1 magnified Playwright visual QA, and Cloudflare Workers deployment.
---

# Art-to-Live2D — Persona-Driven Commercial Web 2.5D Avatar & Studio Workflow

Turn **any** single character artwork into a commercial-grade, zero-SDK WebGL2 2.5D interactive character and responsive Studio (Desktop + Mobile) with **expressions and actions tailored specifically to the character's persona**—shipped as a 100% self-contained static bundle with zero external CDN dependencies and zero art-style degradation.

## Three Non-Negotiable Iron Gates (Hard Stops)

1. **Gate A — Canonical Front Master & Bespoke Expression/Action Roster Sign-Off (Phase 0)**:
   - Normalize any non-front, cropped, winking, limb-fused, or background-conflicting input into a symmetrical front A-pose master (`6.0–6.5` slender head-to-body ratio unless chibi) on a contrast-safe matte (`#808080` behind white lace/frills).
   - **Ban Cookie-Cutter Presets**: Diagnose the character's temperament, lore, and props to propose a **bespoke 6-preset expression & action roster** (never force generic cute-idol presets onto cool, stoic, male, or gothic characters!). Present `[Front Master + Bespoke Expression/Action Table]` and **STOP until the user approves both!**
2. **Gate B — Image-Gen Quota Hard Stop, Zero-SVG Ban & Clean Arm-Sprite Gate (Phase 1)**:
   - If `image-generator` hits `429 RESOURCE_EXHAUSTED`, fails, or drifts off-style, **STOP immediately and ask the user how to proceed** (wait for quota / external API key / authorize Tier-C conservative original-texture skinning).
   - **STRICTLY FORBIDDEN**: Never generate `<svg>`, Canvas 2D vector curves, or procedural shapes to fake eyes, irises, lashes, brows, mouths, hands, or accessories. Never extract pose arms via full-hair image `diff()` (inspect isolated `arm_sprites_audit.png` via `read_file` to guarantee **0 attached hair tentacles**).
3. **Gate C — 1:1 Magnified Face (2×), Body (1.5×), 5-State Facial & Head-Turn Action QA Gate (Phase 5)**:
   - Generate and visually inspect (`read_file`) **`compare_face_2x_side_by_side.png`**, **`compare_body_1_5x_side_by_side.png`**, **`compare_eyes_mouth_5state.png`**, and (when pose-arms are built) **`02b_bespoke_actions_contact_sheet.png`** (including an `AngleX = +14°` head-turn torture check on face-proximity hands!).

---

## 7-Phase Execution Pipeline

Execute Phases `0 → 6` strictly in order. Read each phase's linked reference document before starting that phase.

### Phase 0: Input Triage, Canonical Front Master & Bespoke Persona Sign-Off
1. Run the **6-Point Rigging Readiness Audit** and **10-Point Character Identity Lock**.
2. Generate or normalize the symmetrical front A-pose master (`3:4`, **6.0–6.5 slender proportions** unless chibi, `#808080` mid-grey matte whenever white lace/frills exist).
3. Diagnose the character's persona & props, design a **tailored 6-preset expression & action plan** (combining 2.5D attitude choreography + signature pose-arm swaps where fitting, or Pure Expression Lite if requested), and wait for **explicit user sign-off**.
- Audit rubric, persona design guide & sign-off template: [references/phase0-canonical-front-master.md](./references/phase0-canonical-front-master.md)

### Phase 1: Complexity Tiering, Persona Overlays & Clean Pose-Arm Isolation
1. Classify into **Tier A** (cel-shaded, 35–47 parts), **Tier B** (ornate/painterly lace & curls, 22–32 parts + continuous FFD), or **Tier C** (user-authorized zero-redraw original-texture fallback).
2. Extract persona-matched 3-state lids (`closed`, `closed_alt`, `half`), **3-layer non-hollow outer-canthus lash separation** (`face_base` ← `clean_face`, uncut `hair_side` ← `calm_closed`, `eye_outer_wing` ← `diff(Master, calm_closed)`), bespoke effect overlays (`blush` / `gloom_shadow` / `eye_glow` / `starry` as needed), enclosed `#808080` pocket purge, and edge color unmixing.
3. For bespoke pose-arm actions: read [references/bespoke-character-actions.md](./references/bespoke-character-actions.md) **before generating sheets**! Keep full rounded deltoid shoulders on `torso_armless`, isolate arms from **hairless `#808080` mannequin sheets** (0 stray hair tentacles), erase interior shoulder-cut outlines, and verify both `sanity_composite_diff.png` and `arm_sprites_audit.png` via `read_file`.
- Tier rules, quota Hard Stop & matting math: [references/phase1-adaptive-decomposition-matting.md](./references/phase1-adaptive-decomposition-matting.md)
- Persona action design & 4 Pose-Arm Iron Laws: [references/bespoke-character-actions.md](./references/bespoke-character-actions.md)

### Phase 2: Zero-SDK WebGL2 Rigging, Stencil, Spring Physics & Bespoke Choreography
1. Build pure TypeScript + WebGL2 deformation (`bezierWarp.ts`), unified premultiplied alpha (`gl.ONE, gl.ONE_MINUS_SRC_ALPHA`, wireframe `u_tint.rgb * u_tint.a`), and 5-channel Hardware Stencil masking.
2. Enforce unified **`Body → Neck → Head` FK** (matched neck-top yaw parallax), zero eye `tiltShearY`, **top-down `sclera` collapse (`yTop → yBot`)**, **unit-circle elliptical iris safe envelope**, **eye-dominated vertical cursor look-at (`EyeGazeY ±0.85`, `AngleY ±2.4°`)**, anime `透眉`/`透眼`/forehead shadow passes, and 10 coupled spring-pendulum chains.
3. Rig bespoke actions with **directed 3-point bone projection (`S → E → H`)**, **`Body ↔ Head` kinematic blending (`wHead`)** for hands near the face, temperament-matched 3-stage sustained choreography, and a live **`动作联动` (`开 / 关`)** runtime toggle.
- Deformation math, shaders, FK & spring-pendulum specs: [references/phase2-webgl2-rig-physics-anime.md](./references/phase2-webgl2-rig-physics-anime.md)

### Phase 3: 100% Local MediaPipe ARKit 52 Face Tracking & Privacy Mode
1. Bundle `@mediapipe/tasks-vision` WASM + `face_landmarker.task` locally under `public/mediapipe/` (zero external CDN calls), with One-Euro filtering, neutral calibration, optional mic lip-sync, **Privacy Point-Cloud Mode**, and zero-lag `faceDetected` boolean edge sync.

### Phase 4: Data-Driven Minimal Studio UI & Figma-Grade Canvas Camera
1. Render preset buttons dynamically from `rig.json` (zero hardcoded labels; zero logos/tech badges/button dots) + live `动作联动` (`开/关`) toggle when actions are included.
2. Enforce **Figma-Grade Canvas Camera Controls**: focal-point Zoom-to-Cursor / Pinch (face-biased `+` button, never belly-locked), `.studio-chrome { pointer-events: none }`, desktop left-drag 1:1 pan in all modes, mobile `zoom > 1.05` automatic 1-finger pan, and dynamic `maxPan >= 0.65 * zoom`.
- Tracking architecture, UI tokens & camera equations: [references/phase3-4-local-tracking-minimal-studio.md](./references/phase3-4-local-tracking-minimal-studio.md)

### Phase 5 & Phase 6: 1:1 Magnified Visual QA, Archive & Cloudflare Deploy
1. Run cross-platform Playwright WebGL ([scripts/generate_magnified_qa_diff.mjs](./scripts/generate_magnified_qa_diff.mjs)) and inspect all magnified plates + bespoke action head-turn checks + zoom/drag checks via `read_file` against [resources/qa-audit-checklist.md](./resources/qa-audit-checklist.md).
2. Scrub OS junk, verify 0 external URLs, package `<project>-static.zip`, and deploy via Cloudflare Workers Static Assets (`wrangler.jsonc` or Cloudflare MCP direct upload) with live `HTTP 200` smoke tests.
- Playwright QA matrix & Cloudflare config: [references/phase5-6-magnified-qa-packaging-deploy.md](./references/phase5-6-magnified-qa-packaging-deploy.md)

---

## Trademark & Non-Affiliation Notice

This skill defines an original, **100% Zero-SDK** WebGL2 2.5D Bézier Free-Form Deformation (FFD), Hardware Stencil masking, and coupled spring-pendulum physics workflow. It is an independent open-source project and is **not** affiliated with, endorsed by, or sponsored by Live2D Inc., nor does it bundle, wrap, or depend on any proprietary Live2D® Cubism SDK code or file formats. `Live2D` is a registered trademark of Live2D Inc. and is referenced strictly in descriptive nominative context for interactive 2.5D anime character rigging workflows.
