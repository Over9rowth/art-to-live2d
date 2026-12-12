# Phase 2: Zero-SDK WebGL2 Rigging, Premultiplied Alpha, Stencil & Anime Physics

Implement a pure TypeScript + WebGL2 2.5D deformation engine with zero proprietary 2D rigging SDK dependencies, rock-solid anatomical continuity, and authentic anime rendering conventions.

---

## 1. Core Deformation Math (`src/engine/bezierWarp.ts`)

1. **4×4 Cubic Bézier Surface FFD**:
   - Evaluate tensor-product Bernstein polynomials $\sum_{i=0}^3 \sum_{j=0}^3 B_i^3(u)\,B_j^3(v)\,P_{ij}$ over a 16-control-point lattice (`u, v ∈ [0, 1]`).
   - Drives organic cheek puff (`ParamCheek`), jaw opening/narrowing, chest breathing volume, and multi-wave S-curls on `back_hair` / `skirt`.
2. **1D Cubic Bézier Path Deformer**:
   - Deforms strip meshes (`lashes_upper`, `brow_L/R`, `mouth_lip_open`) smoothly along 4 control points parameterized by vertical offset (`Y`), tilt (`Angle`), and curvature (`Form`).
3. **Coupled `MultiPendulumChain` ODE**:
   - Damped spring-pendulum chain stepped with clamped `dt = clamp(dtRaw, 0.001, 0.05)` so background tab resumes never explode physics.
   - Each child link inherits parent linear/angular acceleration with tunable `{ length, reaction, damping, stiffness, maxAngle }`.

---

## 2. WebGL2 Premultiplied Alpha Law (Textures, Blends & Wireframe)

Mismatched alpha conventions cause dark seam fringes around hair/skin and blinding neon blobs in wireframe mode. Enforce **one unified premultiplied pipeline**:

1. **Context Creation**:
   ```ts
   const gl = canvas.getContext('webgl2', {
     alpha: true,
     antialias: true,
     stencil: true,
     premultipliedAlpha: true,
     preserveDrawingBuffer: true, // required for reliable snapshot & Playwright QA capture
   });
   ```
2. **Texture Upload & Blending**:
   - Upload PNGs with `gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)` and set `gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)`.
   - In standard texture shader (`u_mode == 0`), multiply both `texColor.rgb` and `texColor.a` by `u_opacity`: `fragColor = texColor * u_opacity;`.
3. **Wireframe & Solid-Tint Shader Trap (`u_mode == 2`)**:
   - Because `gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)` adds `fragColor.rgb` directly without multiplying by `fragColor.a`, outputting raw `vec4(u_tint.rgb, 0.22)` adds `100%` of `u_tint.rgb` on every overlapping triangle and blows dense face meshes out into glowing neon patches!
   - **Mandatory Fix**: Always premultiply in the fragment shader:
     ```glsl
     if (u_mode == 2) {
       fragColor = vec4(u_tint.rgb * u_tint.a, u_tint.a); // e.g. u_tint.a = 0.20
       return;
     }
     ```

---

## 3. Five-Channel Hardware Stencil Buffer Masking (`src/engine/webglRenderer.ts`)

Clear stencil (`gl.clearStencil(0); gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);`) every frame and isolate masks cleanly:

| Stencil `ref` | Mask Writer (`alpha > 0.08`) | Clipped Followers (`gl.EQUAL`) | Visual Purpose |
|---:|---|---|---|
| `1` | `eye_L_sclera` | `eye_L_iris`, `eye_L_highlight_*`, `eye_L_effect_*` | Keeps iris, highlights & eye effects inside left eye opening |
| `2` | `eye_R_sclera` | `eye_R_iris`, `eye_R_highlight_*`, `eye_R_effect_*` | Keeps iris, highlights & eye effects inside right eye opening |
| `3` | `mouth_cavity` | `mouth_tongue`, `mouth_teeth` | Clips tongue & upper teeth cleanly inside open mouth |
| `4` | `body_inner` | `neck_shadow` | Prevents dynamic jaw cast shadow from spilling onto air/hair |
| `5` | `face_base` | `hair_bangs` shadow pass (`u_mode == 3`) | Clips soft forehead bangs shadow strictly onto facial skin |

Always disable `gl.STENCIL_TEST` and restore `gl.colorMask(true, true, true, true)` immediately after each masked group finishes.

---

## 4. Battle-Tested Anatomical & Framing Guarantees

### A. Unified `Body → Neck → Head` Forward Kinematics (Zero Head-Neck Detachment)
- Give `body_inner` high vertical resolution (`16×36` or `20×40`) so the neck zone contains `8–10` smooth row subdivisions.
- Define a single shared deformation function `evalBodyPoint(x, y, params)` used by **both** `body_inner` vertices and the neck base origin.
- Apply a 3-tier smooth neck bend `applyNeckDeform(pt, params)` across `[neckBaseY .. headPivotY]`, interpolating `0% → 45% → 100%` of `AngleX / AngleY / AngleZ`, and **keep the horizontal yaw parallax coefficient at `headPivotY` tightly matched to `transformHeadPoint`** (e.g. `0.62` vs. `0.66`, avoiding a 2× jump that slips the head laterally off the neck top at extreme diagonal turns).
- Compute `liveHeadPivot = applyNeckDeform(evalBodyPoint(headPivot, params), params)` every frame and anchor **every** head, face, eye, ear, hair, and headgear vertex to `liveHeadPivot`.

### B. Zero Diagonal Eye Shearing on Combined `AngleX + AngleY`
- **Strictly forbid** linear vertical shear terms (`y += (x - pivotX) * AngleX * AngleY * k`, i.e., `tiltShearY`) on eye meshes—they warp eyes into uncanny slanted parallelograms on diagonal gazes.
- Transform the eye plane strictly via `AngleZ` roll + symmetric 2.5D horizontal foreshortening (`cos(yaw)` X-scale around `liveHeadPivot`) + gentle vertical perspective offset, paired with synchronized `-4.2px` upward smile curve on `lashes_lower` and `sclera` bottom vertices.
- Clamp automated demo/showcase angles to natural human comfort bounds (`|AngleX| <= 20°`, `|AngleY| <= 14°`, `|AngleZ| <= 12°`).

### C. Zero-Eyeball-Leak Blink Math, 3-State Lid Cross-Fade & Outer-Wing Coupling
- **Strictly forbid** closing `eye_sclera` by scaling vertically around its center to a non-zero minimum height (e.g. `minScale = 0.08`), which leaks half an iris/eyeball underneath the closed lash line!
- Pin the lower lid curve `yBot` and collapse the upper lid curve strictly top-down onto `yBot`: `yTop = lerp(yBot, yTopRest, eyeOpen)` so `eye_sclera` reaches **`0` height at `eyeOpen == 0`**, letting Hardware Stencil (`ref = 1, 2`) clip `100%` of iris & highlights.
- Fade `eye_lashes_lower` opacity smoothly to **`0`** (`alpha *= openAlpha`) as `eyeOpen → 0`, and blend cleanly across the 3 persona-matched lid states: `eye_half` (`0.30 <= eyeOpen <= 0.64`), `eye_closed` (calm neutral auto-blink at `eyeOpen < 0.22`), or `eye_closed_alt` (secondary expressive closed curve).
- **3-State `eye_R/L_outer_wing` Coupling (over uncut `sheet_calm_closed` `hair_side_R/L`)**:
  - **Open (`eyeOpen >= 0.70`)**: `100%` original scale and `opacity = 1.0` (restores full open-eyed winged lash over continuous `hair_side_R/L`);
  - **Half-Closed (`0.24 < eyeOpen < 0.70`)**: smoothly shrink (`scaleY: 0.32..1.0`, `scaleX: 0.74..1.0`) and follow upper-lid downward travel;
  - **Closed (`eyeOpen <= 0.24`)**: fade smoothly to `opacity = 0`—leaving **100% continuous uncut cheek-framing side hair** with **zero** dark lash residue and **zero** bitten hair notch!

### D. Elliptical Iris Safe Zone & Natural Cursor-Follow Kinematics (`cursor` Mode)
- **Unit-Circle Elliptical Iris Clamp (Anti-"Sanpaku" Bottom-White Gap)**: Normalize `(EyeGazeX, EyeGazeY)` inside the unit disk (`hypot(gx, gy) <= 1.0`) so diagonal corners never overshoot `1.0` radius! On canonical `864×1152` scale, clamp iris translation asymmetrically to **`dx ∈ [-3.4px, +3.4px]`**, **upward `dy >= -2.0px`**, and **downward `dy <= +2.4px`** (with restrained `eyeJelly` bounce) so extreme upper-diagonal gaze never separates the iris bottom from the lower lid ("下三白"分离).
- **Graceful Tunable Cursor Head/Body Follow**: Scale cursor head/body response by a user-adjustable `cursorFollowGain` (`0%–150%`, default `100%`), using a gentle, organic baseline at `100%`: **`AngleX ±10.5°`, `AngleY ±2.4°` (eye-gaze dominated vertically: `EyeGazeY = ny * 0.85`, NEVER `±11°` headbanging!), `AngleZ ±3.8°`, `BodyAngleX ±3.2°`, `BodyAngleZ ±2.6°`**.

### E. Safe Default Viewport Framing & UI Chrome Margins
- Compute the character's full world bounding box (`minX, maxX, minY` at ahoge/ear tip, `maxY` at boot soles).
- At default `zoom = 1.0, panX = 0, panY = 0`, fit the full character height inside the **safe unobstructed canvas band** between the floating top bar (`topSafePx >= 84`) and bottom zoom pill / mobile dock (`bottomSafePx >= 92` desktop, `>= 148` mobile) with an additional **`6%–8%` vertical breathing margin** so neither ahoge nor shoes ever touch floating UI chrome.

---

## 5. Authentic Anime Rendering Passes (二次元视觉协调)

1. **Dynamic Bangs Forehead Shadow (`u_mode == 3`)**: Right after writing `face_base` (`Stencil ref = 5`) and before drawing eyes/brows, render `hair_bangs` shifted slightly downward (`+5..8px`) and laterally by `AngleX * 0.25` in soft cool-plum/indigo shadow tint (`alpha ≈ 0.14–0.18`), Stencil-clipped to `face_base`.
2. **透眉 (Translucent Brows Over Bangs)**: After rendering `hair_bangs`, render a second pass of `brow_L` and `brow_R` at **`u_opacity = 0.65–0.70`** so emotional brow shapes stay expressive through thick bangs.
3. **透眼 (Translucent Upper Lashes Over Bangs)**: Render a subtle second pass of `eye_L_lashes_upper` and `eye_R_lashes_upper` over `hair_bangs` at **`u_opacity = 0.25–0.30`**.

---

## 6. Coupled Spring-Pendulum 10-Chain Tuning Baseline (`src/engine/physics.ts`)

Run 10 coupled pendulum chains plus randomized auto-blink (`2.2–5.0s` interval, smooth cubic close/open) and chest breathing (`sin(t * 2.1)`):
1. `hairFrontChain`: 1-link bangs sway (`stiffness: 65, damping: 6.2`)
2. `hairSideChain`: 2-link mid + tip cascade (`reaction: 1.15, damping: 4.5`)
3. `hairBackChain`: 2-link heavy S-wave (`length: 1.35, stiffness: 36, damping: 4.8`)
4. `ahogeChain`: springy low-damping whip (`stiffness: 78, damping: 3.5, reaction: 1.45`)
5. `earOrHeadgearChain`: crisp ear/pin spring (`stiffness: 88, damping: 5.4`)
6. `eyeJellyXChain` & 7. `eyeJellyYChain`: liquid iris/highlight micro-bounce driven by saccade velocity + head acceleration
8. `lashWiggleChain`: high-frequency (`stiffness: 120`) outer-wing flutter on blink recovery
9. `skirtChain`: heavy cloth inertia (`length: 1.45, stiffness: 32, damping: 4.6`)
10. `ribbonAndSleeveChain`: 2-link secondary silk/chain follow-through (`damping: 3.2`)

---

## 7. Persona-Tailored Expression & Action Choreography (`rig.json -> presets[]`)

- **Data-Driven Persona Presets**: Store the character's approved Phase 0 preset definitions inside `rig.json` (`id`, `label`, `facialTarget`, `effectOverlays`, `attitudeOffset`, `loopProfile`, `armVariantL/R`, `impulses`) — **never** hardcode generic cute-idol presets in engine code!
- **Temperament-Matched Motion & Pose-Arm Laws**: Read [bespoke-character-actions.md](./bespoke-character-actions.md) and enforce:
  1. Temperament-appropriate damping, speed, and posture offsets (poised & high-damping for cool/stoic characters; bouncy for cheerful characters; gentle sine loops for shy/mysterious characters), layered additively over live cursor/webcam tracking;
  2. **Directed 3-Point Bone Projection (`S → E → H`)** for forearm/wrist bends (never radial distance `hypot(P - S)`);
  3. **`Body ↔ Head` Kinematic Space Blending (`wHead`)** for any hand touching or framing the face/chin/mouth/glasses so hands track head turns cleanly;
  4. Runtime **`动作联动` (`开 / 关`)** support so users can switch live between full bespoke expression+action performance and pure facial-only mode.
