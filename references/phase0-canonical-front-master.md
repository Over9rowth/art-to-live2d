# Phase 0: Input Triage, Canonical Front Master Generation & User Sign-Off

Never jump straight from a raw user upload into layer slicing. Live2D 2.5D deformation mathematically assumes a **symmetrical, front-facing neutral rest pose (`Yaw = 0°, Pitch = 0°, Roll = 0°`)** on a **clean, non-conflicting background**.

---

## 1. Step 1 — 6-Point Rigging Readiness Audit

Inspect the user's uploaded image via `read_file` and score each dimension:

| # | Check | Pass Criteria for Direct Rigging | Action if Failed |
|---:|---|---|---|
| 1 | **Camera & Head Pose** | Symmetrical front view (`\|Yaw\| < 3°`, `\|Pitch\| < 3°`, `\|Roll\| < 2°`) | Trigger Canonical Front Redraw |
| 2 | **Body & Limb Pose** | Standing upright symmetrical A-pose (`15°–25°` arm clearance; hands not crossing face/chest/hair) | Trigger Canonical Front Redraw (or Limb Unfusing Pass) |
| 3 | **Framing Scope** | Full body (head accessory tip → shoe soles) unless user explicitly requested half-body/bust | Confirm scope with user; redraw full-body or locked bust master |
| 4 | **Neutral Base Expression** | Both eyes wide open looking straight ahead, calm mouth (not winking, screaming, or extreme squint) | Reconstruct symmetrical open eyes & neutral mouth on master |
| 5 | **Background Contrast** | Solid flat background whose color has **high ΔE separation** from all outer/inner character contours | Normalize background (see Contrast-Safe Background Matrix below) |
| 6 | **Image Resolution & Clarity** | Clean edges, width `>= 864px`, no scenery clutter, watermarks, or heavy rim-light washout | Generate clean high-res (`864×1152` or `1536×2048`) master |

- **If ANY of Checks 1–4 or 6 fails** (e.g., 3/4 angle, side profile, dynamic action pose, half-body crop, complex illustration background, or rough sketch): you **MUST** execute **Step 2 & Step 3** to generate a Canonical Front Master and obtain user sign-off.
- **Even if Checks 1–4 pass** (user uploaded a front standing sheet): you **MUST** verify Check 5 (especially **white background vs. white clothing/lace**) and confirm the normalized rigging baseline with the user before starting Phase 1.

---

## 2. Step 2 — 10-Point Character Identity Lock (人设特征 100% 锁死清单)

Before calling `image-generator` to convert a non-front image into a canonical front sheet, write down an explicit **10-Point Identity Lock** from the input artwork so zero design details drift during view synthesis:

1. **Art Style & Brush DNA**: Exact lineart color/weight (e.g., soft warm plum-brown painterly strokes vs. crisp dark charcoal cel-lines) and shading technique (luminous thick-paint gradient vs. 2-tone cel shading). **Never flatten a thick-painted illustration into generic cel-anime, and never over-render a clean cel design.**
2. **Eyes & Heterochromia**: Left vs. right iris hue (carefully distinguish *character's left* vs. *viewer's left*!), pupil motif (star, diamond, slit, soft gradient), highlight placement, upper/lower eyelash color and density.
3. **Brows, Nose & Lips**: Brow thickness/arch/color, nose dot/shadow style, lip tint, fang/open-smile vs. closed-smile character vibe.
4. **Hair Topology & Gradients**: Root-to-tip multi-stop color gradient, inner-hair color, bangs parting pattern, ahoge curl direction, side-lock length, twin-buns/twintails/back-hair wave volume.
5. **Ears, Tail & Non-Human Traits**: Kemonomimi inner fluff shape, ear pierce/ribbons, tail fluff gradient and resting side.
6. **Asymmetric Headwear & Jewelry**: Hairpins (e.g., 4-pointed star pin + dangling pendants), bows, chokers, neck gems—lock exact left/right placement.
7. **Upper Torso & Sleeves**: Off-shoulder ruffles, bodice pleats/corset lacing, detached sleeves, shoulder bows, translucent ribbons.
8. **Skirt, Chains & Lower Body**: Multi-tier pleated/lace skirt hems, waist bows, gold chains, thigh garter/straps (exact leg!).
9. **Body Proportions, Legwear & Footwear**: Default to **slender `6.0–6.5` head-to-body anime proportions** when expanding a half-body/thigh-cropped image (avoid AI's default short-legged `~5`-head pitfall unless the character is explicitly chibi/SD!); lock socks/stockings lace trim, cross-ribbons, and platform shoes/boots hardware.
10. **Inferred Hidden Details & Facial Vibe**: List any feature occluded by a 3/4 or cropped view (leg length, footwear, far-side sleeve) plus cute closed-eye/open-mouth aesthetics (soft downward gentle blink vs. `^ ^` happy arc, coral-pink tongue + optional mini-fang) for user confirmation.

---

## 3. Contrast-Safe Background Matrix (防「白底吞白蕾丝」铁律)

**Root Cause Lesson**: A `#FFFFFF` background behind white lace ruffles, white stockings, white inner ear fluff, or pale glowing hair tips causes flood-fill/threshold matting to chew purple/dark holes right through the clothing.

Choose the canonical master's solid flat background strictly from this table:

| Character Palette Characteristics | Forbidden Backgrounds | Required Canonical Background |
|---|---|---|
| Contains **white, ivory, cream, silver, pale pastel lace/frills/fur/socks** | `#FFFFFF` (white), `#F5F5F5` (near-white), neon `#00FF00` (causes green spill on white lace) | **Neutral Mid-Grey `#808080`** (or cool slate `#6E7485` if outfit has mid-grey metal) |
| Dark gothic / black-purple outfit with **zero** white outer contours or pale translucent edges | Black `#000000`, dark navy | Soft light neutral `#E6E8EE` or `#FFFFFF` |
| Warm red/gold/purple outfit with **zero** green/cyan elements and crisp opaque cel edges | `#FFFFFF` if pale highlights touch edge | `#808080` neutral mid-grey or controlled despill matte `#22B14C` |

---

## 4. Step 3 — Canonical Front Master Generation Prompt Rules

When invoking `image-generator` (passing the user's original upload as the reference image):
- **Aspect Ratio**: `3:4` portrait (`864×1152` or `1536×2048`).
- **Pose & Proportion Directive**:
  - Full-body front-facing orthodontic symmetry (`0°` camera yaw/pitch/roll), head centered horizontally, feet planted symmetrically.
  - **Slender `6.0–6.5` head-to-body ratio** (long, graceful thighs and calves—never compressed `~5`-head short legs unless the input is chibi), framed with comfortable margin from ahoge tip to shoe soles.
  - Relaxed **A-pose**: arms angled `18°–25°` away from the waist/skirt so a clean background strip separates inner sleeves/wrists from torso and skirt hem (where hair volume permits).
  - Calm, appealing neutral open-eyed expression looking straight into the lens; gentle natural mouth.
- **Style & Identity Directive**: Preserve 100% of the reference image's exact brush texture, lineart color, shading richness, heterochromia, asymmetrical accessories, and outfit micro-details from the 10-Point Identity Lock.
- **Background Directive**: Solid, completely flat uniform `#808080` neutral mid-grey background with **zero** cast shadows, **zero** floor gradients, **zero** floating background sparkles/particles outside the character silhouette.
- **Quota / Error Check**: If `image-generator` fails or hits `429 RESOURCE_EXHAUSTED`, obey **Phase 1 Iron Gate B** immediately—halt and ask the user; never fake or skip!

---

## 5. Step 4 — Mandatory User Sign-Off Gate (未敲定标准正面定稿严禁进入 Phase 1)

Once the Canonical Front Master is prepared (or once an already-front input is background-audited):

1. Inspect the candidate master yourself via `read_file` against all 10 Identity Lock items. If asymmetric accessories flipped sides, eye colors swapped, or brush style degraded, regenerate once before showing the user.
2. Present the candidate Canonical Front Master clearly to the user alongside:
   - What was preserved/normalized (pose symmetry, A-pose arm clearance, `#808080` lace-safe matte);
   - Any previously unseen details inferred from a 3/4, side, or half-body original (**explicitly ask the user to verify leg length / head-to-body proportion and reconstructed hosiery/footwear style**);
   - *(Optional Micro-Gate for Tier B Ornate Characters)*: Briefly confirm the planned 4 closed/half-closed eye styles (`日常温柔下弯闭眼 / 开心 ^ ^ 笑眼 / 单眼 Wink / 慵懒半眯眼`) and cute open-mouth style (`浅珊瑚粉舌面 + 可选小虎牙`) to avoid facial rework.
3. Ask the user directly:
   > **请确认这张标准正面立绘定稿（包括头身腿长比例与补全细节）是否符合预期？确认无误后我将锁定该画风与像素基准，正式进入分层拆件与 WebGL2 2.5D 绑定流程；如果有任何细节需要微调，请告诉我先改到满意为止。**
4. **HARD STOP**: End your turn and wait for the user's explicit confirmation. Do **not** run `process_rig.mjs`, slice layers, or scaffold WebGL rigging until the user signs off!
