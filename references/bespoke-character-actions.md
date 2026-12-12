# Bespoke Character Actions: 2.5D Attitude & Defect-Free Pose-Arm Engineering

Read and enforce this specification whenever building character actions (the recommended **Full Bespoke Edition** locked in Phase 0). If the user explicitly requested the **Pure Expression Lite Edition** (to save image-gen quota), skip raised-arm sub-sheets and use facial-only presets.

---

## 1. Persona-First Action Design (千人千面：严禁套用固定偶像模板)

**Never** force pre-canned idol gestures (`挥手 / 比耶 / 星星眼打Call / 捧脸鼓腮`) onto every character! A stoic swordsman, gothic mage, or mature strategist waving like a bubbly idol causes instant character collapse (OOC).

Design each preset's motion in **Phase 0** by choosing the mechanism that naturally fits **that specific emotion and character silhouette**:
1. **Mechanism A — Zero-Seam 2.5D Attitude & Prop Choreography (Preferred for Poised / Subtle Emotions)**:
   - Drives head yaw/pitch/roll attitude, counter-gaze eye saccades, breathing rhythm, and temperament-matched spring impulses on hair, cape, ears, tassels, or glasses gleam—requiring **zero** arm cut seams (ideal for `冷冽凝视`, `轻蔑挑眉`, `闭目养神`, `无奈叹气`, `暗影威压`).
2. **Mechanism B — Bespoke Raised-Arm / Hand Pose Swap (Used for Signature Character Gestures, typically `2–4` high-impact slots)**:
   - Tailored strictly to the character's lore & props:
     - *Cool / Martial / Regal*: single hand resting on sword hilt/hip, arms folded/hand to chest, two-finger salute/chin touch, brushing hair back;
     - *Scholar / Mysterious / Elegant*: pushing glasses bridge, fingertip on lips/chin, tipping hat brim, holding floating spell/card palm-up;
     - *Cheerful / Kemonomimi*: lively open-palm wave, cat-paw curl (`招财猫爪`), playful cheek poke or eye-corner peace sign;
     - *Gentle / Shy*: hands clasped together over heart, sleeve cuff gently covering laugh/yawn, bashful cheek touch.

---

## 2. The Four Iron Laws of Pose-Arm Isolation & Kinematics (四大动作穿帮根因全封死)

Every raised-arm build **MUST** enforce all 4 laws below to eliminate the 4 classic Live2D pose-swap failures:

### Law 1 — Ban Full-Hair `diff()` Arm Extraction (彻底根除“手肘粘连紫发触手”)
- **Fatal Bug**: Generating a full-character pose image with flowing hair and running `diff(poseSheet, armlessSheet)` scoops up background/side hair strands that shifted by a few pixels, gluing floating hair tentacles onto the moving elbow and fingers!
- **Mandatory Fix**:
  1. Generate raised-arm sub-sheets as **Hairless Mannequin Arm Isolation Sheets on solid `#808080` mid-grey**: prompt the model to keep the collar, bare shoulders, and bodice anchor locked to the Canonical Front Master while **omitting all long back hair, side locks, and stray hair strands around the arms**, rendering ONLY clean torso + raised arm(s) in 100% master brushwork.
  2. Apply **Skin + Sleeve Material Palette Filtering & Connected-Component Pruning**: reject hair-hue clusters and prune any thin tendril disconnected from the main sleeve-forearm-hand silhouette.
  3. **Pre-Rig Sprite Gate (`arm_sprites_audit.png`)**: Composite every extracted `arm_*.png` in isolation over `#FFFFFF` and `#14121D` and inspect via `read_file` **before rigging**. Even **1 stray hair wisp** stuck to an elbow or finger blocks Phase 2!

### Law 2 — Intact Rounded Deltoid Shoulders & Borderless Ball-Joint Cap (彻底根除“削肩假人黑圈”)
- **Fatal Bug**: Erasing bare shoulders off `torso_armless` creates an amputated stump and exposes a dark outline seam the moment an arm rotates!
- **Mandatory Fix**:
  1. **`torso_armless` Keeps Full Rounded Shoulders**: Retain 100% of both anatomical bare deltoid/shoulder balls on `torso_armless` (only removing the hanging arm below the upper-deltoid socket while reconstructing hidden waist/bodice/skirt/back-hair behind the resting sleeves so **zero 4-arm ghosting** occurs).
  2. **Circular Feather & Interior Lineart Erasure**: Terminate every `arm_*` sprite in a rounded ball-joint cap centered on `(shoulderPivotX, shoulderPivotY)` (`+18px` inward overlap), **erase/unmix any dark lineart stroke along the interior cut arc**, and apply a `4–6px` smooth radial alpha ramp so skin-over-skin or sleeve-over-shoulder rotates invisibly.

### Law 3 — Directed 3-Point Bone Projection `S → E → H`, NEVER Radial Distance (彻底根除“折臂宽袖拧麻花”)
- **Fatal Bug**: In a bent V-shaped raised arm, the hand $H$ is often *closer* to the shoulder $S$ than the elbow $E$ is! Computing forearm weight from radial distance `hypot(P - S)` twists hanging bell sleeves while leaving the wrist unrotated!
- **Mandatory Fix**:
  1. Record explicit 3-point landmarks `{ shoulder: S, elbow: E, hand: H }` per arm variant in `rig.json`.
  2. Project each vertex $P$ onto directed segments $\vec{SE}$ (upper arm) and $\vec{EH}$ (forearm + hand): assign forearm bend weight `foreW = smoothstep(0.05, 0.40, t_EH)` **only** to vertices whose closest skeletal projection lies on the $\vec{EH}$ branch (keeping hanging bell-sleeve drapery below $E$ anchored gently to the upper-arm/elbow joint).
  3. Keep continuous loop angles poised and natural (`±5°–9°` wrist/forearm motion, `±1.5°–3°` upper-arm breath)—never violent `±16°+` rubber shearing!

### Law 4 — `Body ↔ Head` Kinematic Space Blending for Face-Proximity Gestures (彻底根除“转头时手戳眼球/脱脸悬空”)
- **Fatal Bug**: Anchoring cheek-cupping, chin-resting, mouth-covering, or glasses-pushing hands 100% to `evalBodyPoint` makes the face (`liveHeadPivot`) slide away from the frozen hands whenever the cursor or webcam turns the head!
- **Mandatory Fix**:
  - Tag face-proximity arm variants with `headFollowWeight: 0.85–1.0` in `rig.json`.
  - Along the skeletal chain $S \to E \to H$ (`chainProgress ∈ [0, 1]`), blend each vertex smoothly from `Body` space at the shoulder (`w = 0`) to `Head` space (`transformHeadPoint(..., liveHeadPivot)`) at the hand (`w = headFollowWeight * smoothstep(0.20, 0.85, chainProgress)`):
    $$\mathbf{P}_{\text{out}} = \text{lerp}\big(\mathbf{P}_{\text{body}},\; \mathbf{P}_{\text{head}},\; w(\mathbf{P})\big)$$
  - Hands touching cheeks, chin, lips, or glasses now track head yaw/pitch/roll naturally while the elbow bridges smoothly back to the shoulder!

---

## 3. Temperament-Matched 3-Stage Envelope & Live `动作联动` Switch

1. **3-Stage Sustained Envelope** (matched to character temperament: crisp & high-damping for cool/stoic characters; bouncy `easeOutBack` for cheerful characters; slow sine sigh for gentle/mysterious characters):
   - `Stage 1 Entrance (0..0.30s)`: `100ms` `poseGroup` cross-fade + subtle shoulder anticipation + spring impulses;
   - `Stage 2 Held Attitude`: Maintains the preset's signature head/gaze/torso posture offset additively over live tracking;
   - `Stage 3 Living Micro-Loop`: Subtle continuous wrist/prop/breathing motion while the preset remains active.
2. **Live `动作联动` (`开 / 关`) Switch (Desktop & Mobile Expression Header)**:
   - **`开` (default)**: Activates bespoke facial expression + 2.5D attitude + pose-arm swap;
   - **`关`**: Cross-fades (`120ms`) cleanly back to `arm_L/R_rest` and zeroes body/head attitude offsets while keeping 100% of the bespoke facial expression & effect overlays active!
