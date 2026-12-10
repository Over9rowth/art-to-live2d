# Art-to-Live2D — Sign-Off & Visual QA Checklist

Copy this checklist into your scratch audit log during production. **Every single checkbox must pass before shipping or deploying.**

---

## Gate A — Phase 0: Canonical Front Master & User Sign-Off
- [ ] **Pose, Proportion & Symmetry**: `0°` front camera, **slender `6.0–6.5` head-to-body ratio** (unless chibi), level shoulders/hips, relaxed `15°–25°` A-pose with clean arm-to-torso clearance.
- [ ] **Identity & Style Lock**: 100% match to input artwork's brush texture, lineart color, heterochromia/eye details, hair gradients, ear/tail motifs, asymmetric accessories, and footwear.
- [ ] **Contrast-Safe Matte**: Background has zero white-on-white conflict (used `#808080` neutral mid-grey whenever character wears white lace, ruffles, socks, or pale glowing hair).
- [ ] **User Explicit Approval**: Presented Canonical Front Master to the user (confirming `6.0–6.5` leg proportions & reconstructed details) and received explicit confirmation before Phase 1.

---

## Gate B — Phase 1: Pre-Rig Decomposition & Composite Sanity (`sanity_composite_diff.png`)
- [ ] **Zero Procedural/SVG Fake Parts**: Confirmed **0** `<svg>` / Canvas 2D vector curves were used for eyes, irises, lashes, brows, mouth, hair, or accessories. (If image-gen hit `429`, halted immediately for user decision.)
- [ ] **Tier Architecture Documented**: Selected Tier A (`35–47` parts), Tier B (`22–32` ornate anti-seam parts + continuous FFD), or user-authorized Tier C (`16–24` original-texture FFD).
- [ ] **Light & Dark Matte Composite (`read_file` inspected)**:
  - [ ] Zero white halos, dark fringes, or **trapped `#808080` grey pockets** inside curls, ribbons, legs, or tail.
  - [ ] Zero purple/dark holes eaten out of white shoulder ruffles, white lace tiers, sclera, or teeth; **100% intact outer fingertips** and smooth non-staircase bare shoulders.
  - [ ] Zero horizontal/vertical cut lines under hairpins, across bare collarbones, or along lace skirt hems; **zero white pointed nub at chin tip**.

---

## Gate C — Phase 5: 1:1 Magnified Side-by-Side & Multi-Viewport Visual QA

### 1. Magnified Neutral Plates (`read_file` mandatory inspection)
- [ ] **`compare_face_2x_side_by_side.png` (Face, Hairpins, Eyes & Collarbones @ 2×)**:
  - [ ] Eye brushwork, iris gradients, highlights, lashes, brows, nose, and mouth are indistinguishable in art style from the Canonical Front Master.
  - [ ] Zero white periorbital blotches, zero residual old eyelashes, zero flat-colored rectangular skin patches.
  - [ ] Zero dark cut line beneath hairpins/headgear or across bare collarbones/neck.
  - [ ] Off-shoulder white ruffles/lace have zero bitten transparent/purple holes.
- [ ] **`compare_body_1_5x_side_by_side.png` (Torso, Sleeves, Fingertips, Ribbons & Lace Skirt @ 1.5×)**:
  - [ ] Bodice details, chains, bows, outer fingertips, and translucent ribbons remain crisp, uncut, and continuous; zero trapped `#808080` grey pockets.
  - [ ] Skirt hem over bare thighs has zero jagged dark-grey outline stairs and zero missing lace chunks.
- [ ] **`compare_eyes_mouth_5state.png` (5-State 2× Close-Up: `睁眼 | 温柔闭眼 | 开心笑眼 | Wink | 慵懒半眯眼+张口`)**:
  - [ ] **0 eyeball/iris leak** beneath closed lids (`sclera` collapses `yTop → yBot` to `0` height; `lashes_lower` fades to `0`).
  - [ ] **0 eyelid-crease ghosts** stuck in `hair_bangs`, **100% continuous uncut `hair_side` strands (0 bitten hair notch AND 0 outer-canthus lash residue when closed; crisp `eye_outer_wing` when open)**, and **0 white pointed nub** at chin tip.
  - [ ] Smooth `eye_sleepy` half-closed texture (`0.30..0.64`) and appealing coral/peach-pink tongue open mouth (not dark black throat).

### 2. Eight-Shot Desktop (`1440×900`) & Mobile (`390×844 @ 2x`) Interactive Matrix
- [ ] `01_desktop_neutral.png`: Full character framed with `>= 6%` margin clear of top/bottom UI; plain `<Name> Studio` title (0 logos, 0 tech badges, 0 button dots).
- [ ] `02_desktop_expression.png` & **Camera Zoom/Drag Audit**: Facial expressions + AIUEO open mouth (`mouth_cavity` Stencil cleanly clips tongue/teeth); **wheel/pinch zooms toward cursor/pinch focal point ( `+` button biases to face/upper chest, never locked to belly!)**, and **left-drag (desktop, all modes) + 1-finger drag when `zoom > 1.05` (mobile)** pan the character freely from ahoge to boots (`maxPan >= 0.65 * zoom`).
- [ ] `03_desktop_pose_tilt.png`: Combined `AngleX ±18°, AngleY ±12°, BodyAngleZ ±10°` + upper-diagonal gaze shows smooth 3-tier neck bend with matched neck-top/head horizontal parallax (0 head-neck slip), 0 diagonal eye shear, and **0 sanpaku bottom-white iris separation or colorful lower-iris residue stuck on `lashes_lower`**.
- [ ] `04_desktop_wireframe_dark.png`: Dark mode + premultiplied wireframe overlay (`u_tint.rgb * u_tint.a`, 0 blown-out neon cyan blobs).
- [ ] `05_mobile_home.png`: `100dvh` layout, floating mode pill above 5-tab MD3 dock, clean safe-area top bar.
- [ ] `06_mobile_expr_sheet.png`: Translucent `<= 42dvh` bottom sheet (0 dark backdrop), conservative auto-lift keeps ahoge/ears completely clear of top bar.
- [ ] `07_mobile_dark_track_idle.png`: Idle `<video>` collapsed to `1×1 opacity: 0` (0 empty `"未开启"` box overlapping character).
- [ ] `08_mobile_privacy_pip_active.png`: Active Privacy Point-Cloud PiP in top-right + live `FPS` and `YAW / PITCH / ROLL` telemetry synced without boolean edge lag.

---

## Phase 6 — Self-Contained Archive & Live Deployment Verification
- [ ] `console.error === 0`, `pageerror === 0`, failed asset requests (`HTTP >= 400`) `=== 0`, external CDN requests `=== 0`.
- [ ] `.DS_Store` / `Thumbs.db` scrubbed; `<project>-static.zip` packaged from `dist/` (`base: './'`).
- [ ] `wrangler.jsonc` uses Cloudflare Workers Static Assets (`observability.enabled: true`); live smoke test returns `HTTP 200` on `/`, `/model/rig.json`, `/model/parts/face_base.png`, and `/mediapipe/face_landmarker.task`.
