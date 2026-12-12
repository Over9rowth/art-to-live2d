# Phase 1: Quota Hard Stop Gate, Complexity Tiering & Zero-Seam Layer Decomposition

Phase 1 is where 90% of visual disasters happen if an agent blindly applies fixed polygon cuts or silently substitutes procedural vector parts when image generation hits quota limits. Follow every rule below without exception.

---

## 1. Iron Gate B — Image-Gen Quota / Failure Hard Stop & Zero-SVG Ban

### A. Immediate Hard Stop on `429` / Generation Failure
Whenever `image-generator` (or an external image API) returns `429 RESOURCE_EXHAUSTED`, times out, is blocked, or produces off-style layers that fail pixel alignment after 2 attempts:
1. **STOP IMMEDIATELY.** Do not write fallback procedural drawing code.
2. Report the exact error and remaining ungenerated component sheets to the user, and offer **3 explicit options**:
   - **Option 1 — Wait & Resume**: Pause until built-in image quota refreshes, then continue full AI pixel-locked component isolation.
   - **Option 2 — Temporary External Image API Key**: User provides an external image-gen key (e.g. Google AI Studio `GEMINI_API_KEY` for `gemini-3-pro-image-preview`) executed **only** via an ephemeral environment variable / scratch script outside the repository (never hardcode or commit keys; remind user to revoke after completion).
   - **Option 3 — Authorize Tier-C Original-Texture Rigging**: User explicitly approves a zero-redraw conservative build using 100% original master pixels + soft-feathered facial micro-sampling + high-density continuous multi-zone FFD skinning.

### B. Absolute Ban on SVG / Procedural Fake Facial Features (严禁手写 SVG 假五官)
- **NEVER** generate `<svg>`, Canvas 2D bezier paths, or procedural ellipses/arcs to draw sclera, irises, pupils, highlights, eyelashes, eyebrows, closed eyelids, mouths, teeth, tongues, hair strands, or accessories.
- Vector strokes (`#000` / `#333`) pasted onto painterly or cel-shaded anime art create catastrophic style dissonance ("贴纸毁容感").
- Every visible pixel of eyes, lashes, brows, and lips **must** originate from either:
  1. **Pixel-locked AI sub-sheet isolation** matching the exact Canonical Front Master brush/lineart/lighting DNA, OR
  2. **Direct high-res pixel extraction from the Canonical Front Master** with local gradient-matched texture synthesis (`PatchMatch` / directional boundary diffusion) for occluded under-skin margins.

---

## 2. Structural Complexity Tiering (自适应拆层分级架构)

Do **not** force a rigid 47-polygon cut onto every illustration. Inspect the approved Canonical Front Master and select **Tier A**, **Tier B**, or **Tier C**:

### Tier A — Clean Cel-Shaded / Distinct Silhouettes (35–47 Parts)
Use when lineart is crisp, colors are clean cel blocks, and hair/jacket/skirt/limbs have unambiguous boundaries (`zIndex 0..46`):
- **Rear (`0..3`)**: `back_hair` (`16×14`), rear `ribbon_R/L` (`6×12`), `arm_R`, `arm_L` (`10×14`).
- **Torso & Lower Body (`4..10`)**: `body_inner` (`16×36`, neck extended `+24px` into jaw), `neck_shadow` (`6×4`, Stencil-clipped), `skirt_pleated` (`16×14`), `jacket_torso` (`14×12`), dangling `strap_R/L` / pouches (`6×14`).
- **Head & Ears (`11..16`)**: `cat_ear_R/L` or headgear (`6×6`), `ear_R/L` (`4×4`, negative X parallax), clean earless/featureless `face_base` (`14×14`), `nose` (`2×2`, `+1.24` X parallax).
- **11-Layer Jelly, Outer-Wing & 3-State Persona-Matched Eyes (`17..40`)**: `eye_R/L_sclera` (`8×4` Stencil), `iris` (`6×6` — **never** subtract `upperLashBand` when extracting `iris`, or a `1–2px` jagged white gap appears at the top rim!), `highlight_sub` & `highlight_main` (`4×4`), **persona-tailored eye/face effect overlays** (`effect_blush`, `effect_starry`, `effect_gloom_shadow`, `effect_eye_glow`, etc.—include **only** what fits the character's approved Phase 0 roster!), `lashes_lower` (`6×2` — enforce low-saturation filter `sat < 42` so colorful lower-iris reflection pixels never stick onto the lower lid!), `lashes_upper` (`8×4`, 1D Bézier + `透眼`), **`eye_R/L_outer_wing` (`4×4`, pure outer-canthus winged lash tips layered over uncut `hair_side`)**, `crease` (`6×2`), plus **3 distinct brush- & persona-matched lid states** isolated from the AI facial sub-sheet:
  1. `eye_R/L_closed`: calm neutral closed lids matching the character's lash style (for natural auto-blink);
  2. `eye_R/L_closed_alt`: character's secondary expressive closed curve (e.g. gentle happy arc for cheerful personas, poised/smug arc or sharp wince for stoic/cool personas—**never** force cartoon `^ ^` arcs onto characters they don't fit!);
  3. `eye_R/L_half`: authentic half-lidded state (cool narrowed glare, melancholic lowered lid, or sleepy droop smoothly blended across `0.30 <= eyeOpen <= 0.64`).
- **5-Layer Persona-Matched Mouth & Brows (`39..46`)**: `mouth_cavity` (`8×6` Stencil — **never** crush into a dark black throat hole; use a natural warm rose / coral-pink tongue matching the character's lip palette, warm corner shadow wings, and include fangs/mini-fangs **only** if part of the character's design), `mouth_tongue`, `mouth_teeth`, `mouth_lip_open` / `mouth_alt` / `mouth_closed`, `brow_R/L` (`8×2`, 1D Bézier + `透眉`).
- **Front Hair (`43..46`)**: `hair_side_R/L` (`10×14`), `hair_bangs` (`14×12` + forehead shadow pass), `ahoge` (`6×6`).

### Tier B — Ornate / Painterly / High-Overlap Illustration (22–32 Parts + Continuous Weighted FFD)
**Mandatory** when the character exhibits **2 or more** high-overlap traits:
- Multi-tiered **white/pastel lace ruffles** or frills over pale skin;
- Voluminous **intertwined curly waves** wrapping behind and in front of shoulders/sleeves;
- Fine **stray hair strands** crossing bare collarbones and chest;
- **Semi-transparent ribbons/veils/chains** spanning across torso, sleeves, and skirt.

**Five Anti-Seam Rules for Tier B**:
1. **Zero Cuts Across Bare Skin**: Never place a polygon cut line vertically or horizontally across bare collarbones, shoulders, chest, or thighs. Keep `body_inner` skin + bodice continuous; only split at real anatomical occlusion edges (jawline, choker collar, off-shoulder cuff rim, skirt hem).
2. **Hairpin & Headgear Silhouette Rule**: Never cut a rectangular/trapezoidal box around a hairpin (which causes a horizontal black line across the hair below when tilted). Isolate the exact hairpin alpha silhouette and reconstruct seamless vertical hair strands underneath (`+20px` margin), OR bind flush pins directly to the underlying `hair_bangs` / `hair_side` FFD surface.
3. **Collarbone Stray Hair Strands**: Either isolate complete translucent hair locks via AI alpha sheet with clean inpainted collarbone skin beneath, OR keep ultra-fine chest-hugging wisps fused onto the upper-torso mesh with gentle breathing deformation—never slice binary trenches into the collarbone.
4. **White Lace Skirt-to-Thigh Boundary**: Never threshold-crop a lace hem out of the legs in place. Reconstruct bare upper thighs (`+28px` upward under the skirt) on `body_inner`, and extract the complete white lace hem with soft sub-pixel alpha feathering—or use a unified `20×40` lower-body ArtMesh where upper thigh vertices follow hip FK (`weight = 0`) and outer/lower lace vertices blend smoothly (`smoothstep`) into `skirtChain` sway.
5. **Feathered Overlap Margins**: Wherever Part A overlaps Part B without a natural dark outline, feather Part A's hidden inner seam over `3–5px` (`smoothstep`) while extending Part B's inpainted under-texture `>= 20px` behind Part A.
6. **Anti-Crease `hair_bangs` Filter & True 3-Layer Non-Hollow Outer-Wing Separation (`下层绝不挖空`)**:
   - Filter `hair_bangs` below brow height (`y >= browY`) by hair hue/saturation so skin-toned double-eyelid creases and upper eye-socket shadows never leak into the bangs layer when diffing against `sheet_clean_face`.
   - **Never** carve `1 - outerWingMask` out of `hair_side_R/L` (which leaves a bitten notch in the side hair when the eye closes and `eye_outer_wing` fades out!), and **never** extract `hair_side_R/L` from featureless `sheet_clean_face` (which loses cheek-framing wisps). Enforce **True 3-Layer Complete Separation**:
     1. **`face_base`**: extracted from featureless `sheet_clean_face`;
     2. **`hair_side_R/L` (100% Uncut)**: extracted **directly from the pixel-locked calm closed-eye sheet `sheet_calm_closed`**—preserving 100% continuous cheek-framing side-hair strands with zero open-eyed lash wings and **zero cutout holes** when blinking!
     3. **`eye_R_outer_wing` / `eye_L_outer_wing`**: extracted inside the outer-canthus ROI strictly via **`diff(Master, sheet_calm_closed)`** (color-unmixed against `sheet_calm_closed` so `outer_wing` over `hair_side` matches `Master` seamlessly when open and vanishes cleanly when closed).
7. **Smooth Shoulder Envelope, Fingertip Protection & Zero-Nub Chin**:
   - **Never** use piecewise rectangular step bounds on `body_inner` (`if (y < y0) x in [...] else x in [...]` cuts horizontal staircase blocks into bare shoulders and slices off extended outer fingertips!). Use a continuous smooth slope/parabola along the neck-to-shoulder envelope, strip lateral bare-shoulder skin from rear-head crown underlayers, and grant **100% foreground protection to hand/finger skin pixels** against outer hair-trim masks.
   - On `face_base`, converge chin mask width smoothly all the way to **`0`** at the chin tip with a `2px` bottom soft alpha fadeout—**never** clamp minimum width (`Math.max(4, ...)` grabs pale neck skin below the chin line and creates a white pointed nub).

### Tier C — User-Authorized Original-Texture Conservative Mode (16–24 Parts)
Used **only** when image-gen is unavailable and the user chooses Option 3 at Gate B:
- Keep main body + ornate dress/hair silhouette on high-density continuous meshes (`24×40`) driven by smooth regional weight maps (`headFK`, `torsoBreath`, `hairSidePendulum`, `skirtPendulum`, `sleevePendulum`) so **zero hard seam cuts** are introduced across curls or lace.
- Extract `iris_L/R`, `highlight_L/R`, `lashes_upper_L/R`, `brow_L/R`, and `mouth` directly from the master's high-res facial pixels using soft-feathered masks, and fill the tiny (`4–10px`) background eye/brow/mouth slots using **local directional skin/sclera patch synthesis** matched to exact local color & gradient (never flat single-RGB rectangles!).

### Bespoke Pose-Arm Layer Extraction (When Character Actions Use Raised-Arm Variants)
Whenever the approved Phase 0 action plan includes signature raised-arm/hand gestures (`2–4` character-tailored poses), read [bespoke-character-actions.md](./bespoke-character-actions.md) **before generating any pose sheets**! Keep full rounded deltoid shoulders on `torso_armless`, generate **hairless `#808080` mannequin arm sheets** (never `diff()` full-hair character images!), erase dark interior shoulder-cut outlines, and verify isolated sprites in `arm_sprites_audit.png` via `read_file`.

---

## 3. Four-Stage Alpha Matting & Color Unmixing Pipeline (`scripts/process_rig.mjs`)

1. **Border-Seeded Flood-Fill + Enclosed `#808080` Pocket Purge + Interior Protection**:
   - Flood-fill background from outer canvas borders (`x=0, x=W-1, y=0, y=H-1`), guarded by an **Interior Protection Mask** covering facial features, sclera, teeth, inner ear fluff, bodice, white shoulder ruffles, white lace skirt tiers, fingertips, and white stockings/boots.
   - **Purge Enclosed Neutral-Grey Pockets**: Border flood-fill cannot reach background pockets trapped inside hair curls, ribbons, sleeves, legs, and tail! Run a second pass removing interior connected components (`area >= 14px`) matching strict neutral `#808080` low-chroma grey (excluding the face oval & metallic specular highlights), followed by `1px` rim color unmixing around every cleared pocket.
2. **Soft Ramp Alpha & Background Color Unmixing (Eliminates White Halos & Black Cut Lines)**:
   - Compute continuous edge coverage $\alpha \in [0, 1]$ across the `1.5–2.5px` antialiased border band against known background color $C_{\text{bg}}$ (e.g., `#808080`).
   - Unmix true foreground RGB $C_{\text{fg}}$ from observed pixel $C_{\text{obs}}$ for all $0.03 < \alpha < 0.99$:
     $$C_{\text{fg}} = \text{clamp}\left(\frac{C_{\text{obs}} - (1 - \alpha)\,C_{\text{bg}}}{\max(\alpha,\,0.08)},\; 0,\; 255\right)$$
   - Store clean straight-alpha PNGs (`pad = 8px` transparent border around tight bounding box to prevent WebGL `GL_LINEAR` edge clamping bleed).
3. **Pixel-Locked Alignment**:
   - Register every AI-generated sub-sheet onto the canonical master coordinate grid (`864×1152` or `1536×2048`) via rigid scale/translation cross-correlation on unchanged anchor regions before cropping individual parts.
4. **Mandatory Pre-Rig Sanity Composite (`sanity_composite_diff.png`)**:
   - Before touching WebGL code, run a Node `pngjs` verification pass that composites all `public/model/parts/*.png` in ascending `zIndex` order using exact premultiplied alpha blending:
     $$C_{\text{out}} = C_{\text{src}}\,\alpha_{\text{src}} + C_{\text{dst}}\,(1 - \alpha_{\text{src}})$$
   - Output `sanity_composite_diff.png` showing `[Canonical Master | Rest Composite on Light #F4F0FA | Rest Composite on Dark #14121D | 4× Amplified Pixel Diff]`.
   - Inspect `sanity_composite_diff.png` via `read_file`. If any black seam, purple hole in white frills, eye halo, or style mismatch appears, **fix Phase 1 extraction first**!
