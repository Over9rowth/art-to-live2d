# Art-to-Live2D — Sign-Off & Visual QA Checklist

Copy this checklist into your scratch audit log during production. **Every single checkbox must pass before shipping or deploying.**

---

## Gate A — Phase 0: Canonical Front Master & Bespoke Persona Sign-Off
- [ ] **Pose, Proportion & Symmetry**: `0°` front camera, **slender `6.0–6.5` head-to-body ratio** (unless chibi), level shoulders/hips, relaxed `15°–25°` A-pose with clean arm-to-torso clearance.
- [ ] **Identity & Style Lock**: 100% match to input artwork's brush texture, lineart color, heterochromia/eye details, hair gradients, ear/tail motifs, asymmetric accessories, and footwear.
- [ ] **Contrast-Safe Matte**: Background has zero white-on-white conflict (used `#808080` neutral mid-grey whenever character wears white lace, ruffles, socks, or pale glowing hair).
- [ ] **Bespoke Persona Expression & Action Roster**: Designed a character-tailored 6-preset table matching *this* character's temperament and props (**0** forced cookie-cutter idol presets!) and received **explicit user approval** of both the Front Master and the preset plan before Phase 1.

---

## Gate B — Phase 1: Pre-Rig Decomposition, Arm Sprites & Composite Sanity
- [ ] **Zero Procedural/SVG Fake Parts**: Confirmed **0** `<svg>` / Canvas 2D vector curves were used for eyes, irises, lashes, brows, mouth, hands, hair, or accessories. (If image-gen hit `429`, halted immediately for user decision.)
- [ ] **Light & Dark Matte Composite (`sanity_composite_diff.png` `read_file` inspected)**:
  - [ ] Zero white halos, dark fringes, or **trapped `#808080` grey pockets** inside curls, ribbons, legs, or tail.
  - [ ] Zero purple/dark holes eaten out of white shoulder ruffles, white lace tiers, sclera, or teeth; **100% intact outer fingertips** and smooth non-staircase bare shoulders.
  - [ ] Zero horizontal/vertical cut lines under hairpins, across bare collarbones, or along lace skirt hems; **zero white pointed nub at chin tip**.
- [ ] **Clean Pose-Arm Sprite Gate (`arm_sprites_audit.png`, Mandatory when pose-arms exist)**:
  - [ ] Full rounded deltoid shoulders preserved on `torso_armless`; **0 stray hair tentacles** hanging off elbows or fingers (never extracted via full-hair `diff()`); **0 dark outline seam** along interior shoulder ball-joint cut.

---

## Gate C — Phase 5: 1:1 Magnified Side-by-Side, Action Torture & Camera QA

### 1. Magnified Neutral & 5-State Facial Plates (`read_file` mandatory inspection)
- [ ] **`compare_face_2x_side_by_side.png` (Face, Hairpins, Eyes & Collarbones @ 2×)**:
  - [ ] Eye brushwork, iris gradients, highlights, lashes, brows, nose, and mouth are indistinguishable in art style from the Canonical Front Master; zero periorbital white halos or dark cut lines.
- [ ] **`compare_body_1_5x_side_by_side.png` (Torso, Sleeves, Fingertips, Ribbons & Lace Skirt @ 1.5×)**:
  - [ ] Bodice details, chains, bows, outer fingertips, and lace skirt hems remain crisp, uncut, and free of trapped `#808080` grey pockets or jagged stairs.
- [ ] **`compare_eyes_mouth_5state.png` (Character's 5 Representative Eye & Mouth States @ 2×)**:
  - [ ] **0 eyeball/iris leak** beneath closed lids (`sclera` collapses `yTop → yBot` to `0` height; `lashes_lower` fades to `0`).
  - [ ] **0 eyelid-crease ghosts** stuck in `hair_bangs`, **100% continuous uncut `hair_side` strands (0 bitten hair notch AND 0 outer-canthus lash residue when closed; crisp `eye_outer_wing` when open)**, and persona-true lid/mouth styling.

### 2. Interactive Desktop (`1440×900`), Mobile (`390×844 @ 2x`), Action & Camera Matrix
- [ ] `01_desktop_neutral.png`: Full character framed with `>= 6%` margin clear of top/bottom UI; plain `<Name> Studio` title; dynamic `rig.json` preset pills (0 logos, 0 tech badges, 0 button dots).
- [ ] `02_desktop_expression.png` & **Camera Zoom/Drag Audit**: Bespoke expressions + AIUEO Stencil mouth; **wheel/pinch zooms toward cursor/pinch focal point (`+` button biases to face/upper chest, never belly-locked!)**, and **left-drag (desktop, all modes) + 1-finger drag when `zoom > 1.05` (mobile)** pan freely from ahoge to boots (`maxPan >= 0.65 * zoom`).
- [ ] **`02b_bespoke_actions_contact_sheet.png` (Mandatory when bespoke pose-arms exist)**: Verified active character gestures **including `AngleX = +14°` head turn on face-proximity hands** — **0 hair tentacles**, **0 twisted bell sleeves (`S→E→H` projection)**, **hands track turned face cleanly (`wHead` blending, 0 eye stabbing / 0 detachment)**, **0 four-arm ghosting**, and clean `动作联动` (`开 ↔ 关`) switch recovery.
- [ ] `03_desktop_pose_tilt.png`: Combined `AngleX ±18°, AngleY ±12°, BodyAngleZ ±10°` + upper-diagonal gaze shows matched neck-top/head horizontal parallax (0 slip), 0 eye shear, and **0 sanpaku bottom-white iris separation**.
- [ ] `04_desktop_wireframe_dark.png`: Dark mode + premultiplied wireframe overlay (`u_tint.rgb * u_tint.a`, 0 blown-out neon cyan blobs).
- [ ] `05_mobile_home.png` ~ `08_mobile_privacy_pip_active.png`: `100dvh` layout, `nowrap` mode pills, `<= 42dvh` translucent sheet with `0.045–0.065` ear-safe lift, `1×1` hidden idle `<video>`, and active Privacy Point-Cloud PiP + zero-lag `faceDetected` telemetry.

---

## Phase 6 — Self-Contained Archive & Live Deployment Verification
- [ ] `console.error === 0`, `pageerror === 0`, failed asset requests (`HTTP >= 400`) `=== 0`, external CDN requests `=== 0`.
- [ ] `.DS_Store` / `Thumbs.db` scrubbed; `<project>-static.zip` packaged from `dist/` (`base: './'`).
- [ ] `wrangler.jsonc` uses Cloudflare Workers Static Assets (`observability.enabled: true`); live smoke test returns `HTTP 200` on `/`, `/model/rig.json`, `/model/parts/face_base.png`, and `/mediapipe/face_landmarker.task`.
