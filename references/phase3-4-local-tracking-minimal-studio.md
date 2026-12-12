# Phase 3 & Phase 4: Local ARKit 52 Tracking, Privacy Mode & Minimal Dual-Chrome Studio

Combine 100% offline/local MediaPipe face tracking with an ultra-clean **Material Design 3 + Apple HIG** responsive Studio and Figma-grade canvas camera controls across Desktop (`>= 1024px`) and Mobile (`< 1024px`).

---

## 1. Phase 3 — 100% Local MediaPipe ARKit 52 & Privacy Point-Cloud Mode

### A. Zero-CDN Local Asset Bundling (`public/mediapipe/`)
- Copy `@mediapipe/tasks-vision` WASM runtime files (`vision_wasm_internal.js`, `vision_wasm_internal.wasm`, `vision_wasm_nosimd_internal.js`, `vision_wasm_nosimd_internal.wasm`) and `face_landmarker.task` directly into `public/mediapipe/`.
- Initialize with strictly relative local paths so the Studio works offline, on any subpath, and behind strict firewalls:
  ```ts
  const vision = await FilesetResolver.forVisionTasks('./mediapipe');
  const landmarker = await FaceLandmarker.createFromOptions(vision, {
    baseOptions: { modelAssetPath: './mediapipe/face_landmarker.task', delegate: 'GPU' },
    outputFaceBlendshapes: true,
    outputFacialTransformationMatrixes: true,
    runningMode: 'VIDEO',
    numFaces: 1,
  });
  ```

### B. One-Euro Adaptive Filtering, Calibration & Audio Lip-Sync
1. **Per-Channel One-Euro Filter**: Filter all 52 ARKit blendshapes and head Euler angles (`AngleX`, `AngleY`, `AngleZ`, `EyeGazeX/Y`, `EyeOpenL/R`, `BrowY/Form`, `MouthOpen/Form`, `CheekPuff`) with an adaptive One-Euro filter (`minCutoff`, `beta`, `dCutoff`) modulated by the UI smoothing slider (`0%–100%`). Still poses stay rock-steady; rapid head turns and winks snap without lag.
2. **One-Tap Neutral Calibration**: Store `calibrationOffset` (`yaw0, pitch0, roll0`) when the user clicks `校准` so off-center webcam angles zero cleanly to front gaze.
3. **Optional Web Audio Lip-Sync**: Provide a user-toggled microphone formant/RMS analyzer driving `MouthOpen` + `A/I/U/E/O` vowel weights independently or blended with webcam mouth tracking.

### C. Privacy Point-Cloud Mode (`隐私点云模式`)
- Default or one-tap toggleable `privacyMode`: sets the raw webcam `<video>` to `opacity: 0` and renders crisp emerald/cyan facial landmark contours (face silhouette, eyebrows, eyelids, iris rings, inner/outer lips) onto a dark radial-gradient slate canvas (`#162238 → #0a101c`).
- Prevents accidental camera face exposure during screen-sharing, streaming, or QA recording while giving clear real-time pose feedback.

### D. Critical Boolean Telemetry Sync Rule (Anti-Stuck-Badge Fix)
- High-frequency numeric telemetry (`yaw, pitch, roll, fps`) may be throttled in the `requestAnimationFrame` loop (`~15 Hz`, `uiSyncAccum >= 0.066s`) to avoid React re-render churn.
- **NEVER throttle boolean state transitions!** Whenever `latest.faceDetected !== prevFaceDetected` or `latest.active !== prevActive`, invoke `setTelemetry({ ...latest })` **immediately on that exact frame**, or the UI status pill can stay stuck on `"未检测到人脸"` while tracking is already running.

---

## 2. Phase 4 — Minimalist MD3 + Apple HIG Dual-Chrome Studio UI

### A. Design Tokens & Strict Anti-Clutter Rules
- Blend **MD3** semantic tonal surfaces (`--md-sys-color-surface*`, `--md-sys-color-primary*`) with **Apple HIG** frosted glass (`backdrop-filter: blur(24px) saturate(180%)`) across full **Light & Dark** themes.
- Use a pure system UI + CJK font stack (`-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`) — **zero Google Fonts `<link>` tags**.
- Include an inline `data:` URI `<link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22/>" />` in `index.html` so Playwright QA and browsers never trigger a `favicon.ico` `404` failed request.
- **Strict Chrome Minimalism (严禁花哨累赘装饰)**:
  1. **Plain Title Only**: Top-left title displays clean typography `<角色名> Studio` only — **do not** add decorative app-icon squares, sparkles, or mascot badges beside the title.
  2. **Zero Tech-Brag Subtitles/Pills**: **Do not** clutter the header or cards with marketing tags like `商用级 · 47 拆件`, `WebGL2 · Zero SDK`, `高级口型同步`, or `5 层蒙版口腔`.
  3. **Zero Hardcoded Labels & Zero Colored Dots in Buttons**: Render expression/action preset pills dynamically from the character's `rig.json` manifest (matching the bespoke persona roster approved in Phase 0—never hardcode generic labels like `默认甜笑 / 俏皮眨眼 / 星芒惊喜`!), and keep buttons clean typographic pills without decorative colored dots.

### B. Desktop Layout (`>= 1024px`)
- **Top Floating Bar**: `<角色名> Studio` on left; segmented mode switcher (`光标跟随 | 演示 | 面捕 | 手动`) centered; 4 crisp icon actions (`线框 | 背景 | 快照 | 主题`) on right.
- **Left Floating Column**: Character-tailored expression/action presets (`2-col` grid driven dynamically by `rig.json`, plus a clean **`动作联动` (`开 / 关`)** switch in the card header whenever bespoke actions are built—`关` returns arms to `rest` and runs pure facial expressions) + `A / I / U / E / O` vowel pills + Local Face Tracking card (`开启摄像头`, `隐私点云`, `声控口型`, smoothing slider).
- **Right Floating Inspector**: Tabbed `参数 | 图层 | 物理` inspector with category chips (`头部 / 眼眉 / 口颊 / 身体`), live parameter sliders (double-click any slider to reset its default), per-layer visibility toggles, and physics controls (**including both physics pendulum intensity and a `光标头身跟随幅度 (0%–150%)` slider**).
- **Bottom Floating Capsule**: Zoom `- / % / +`, one-tap reset view, and live `FPS` readout.

### C. Mobile Layout (`< 1024px` — `src/components/MobileStudioChrome.tsx`)
1. **Viewport & Touch Baseline**:
   - `<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />`
   - `height: 100dvh`, `overscroll-behavior: none`, `-webkit-tap-highlight-color: transparent`, `touch-action: none` on the WebGL canvas, and enlarged `30px`-tall touch sliders (`20px` thumb) under `@media (pointer: coarse)`.
2. **Safe-Area Top Bar & Floating Mode Pill**:
   - Top bar (`padding-top: env(safe-area-inset-top)`): title + compact `FPS` badge on left; 4 circular icon buttons on right.
   - Compact `跟随 | 演示 | 面捕 | 手动` pill + reset-view button floating above the bottom dock whenever no sheet is open (**enforce `white-space: nowrap; flex-shrink: 0;` on every pill button** so 2-character Chinese labels never wrap vertically on narrow screens).
3. **5-Tab MD3 Bottom Dock & Non-Blocking `42dvh` Sheet**:
   - 5 dock tabs: `表情 | 面捕 | 参数 | 图层 | 物理` (show active green indicator dot on `面捕` when tracking is live).
   - Bottom sheet: frosted glass, `max-height: 42dvh`, **zero dark backdrop overlay** (character stays unobstructed and touch-interactive above), drag handle supporting **swipe-down to dismiss** (include the `动作联动` toggle in the `表情` sheet header whenever bespoke actions are built).
4. **Conservative Auto-Framing Lift (`sheetAutoOffsetRef`)**:
   - Smoothly lift `panY` when a mobile sheet opens (`targetPanYOffset = 0.045–0.065` for characters with tall cat ears/ahoge, up to `0.08` max for standard hair; `targetZoomAdd = 0`) — keeping tall headgear generously clear of the top glass bar.
5. **Persistent Mounted `<video>` & Idle-Hidden PiP Rule**:
   - Keep `<video>` + landmark `<canvas>` mounted at all times inside `MobileStudioChrome` so switching tabs never drops the `MediaStream`.
   - Gate visibility strictly on `const showPiP = telemetry.active;`: when idle, collapse wrapper to `width: 1px; height: 1px; opacity: 0; pointer-events: none;` (zero empty `"未开启"` box covering the character!). When active, expand to a sleek top-right PiP (`116×72px` on tracking tab, `96×60px` on other tabs).

---

## 3. Figma-Grade Canvas Camera Controls (防“只能往肚子放大 + 拖不动角色”死坑)

Two classic camera bugs ruin real-world Studio usability: (1) updating `view.zoom` alone while anchoring `u_modelOrigin` at `(minY + maxY) * 0.5` forces every zoom straight into the character's **belly/stomach**, pushing her face off-screen; and (2) blocking 1-finger/mouse drag in default `跟随` mode or clamping `panY` to `[-0.5, 0.5]` traps users unable to pan up to her face or down to her shoes! Enforce all 5 rules below:

1. **Focal-Point-Preserving Zoom (`onWheel` & 2-Finger Pinch)**:
   - Keep the exact model point under focal point `(fx, fy)` (`clientX - rect.left`, `clientY - rect.top` for mouse wheel; midpoint `(midX, midY)` for 2-finger pinch) stationary across `ratio = nextZoom / prevZoom`:
     ```ts
     const maxPanX = Math.max(0.65, 0.60 * nextZoom);
     const maxPanY = Math.max(0.65, 0.68 * nextZoom);
     const cxOld = vw * 0.5 + view.panX * vw;
     const cyOld = baseCenterY - view.panY * vh;
     const cxNew = fx - (fx - cxOld) * ratio;
     const cyNew = fy - (fy - cyOld) * ratio;
     view.zoom = nextZoom;
     view.panX = clamp((cxNew - vw * 0.5) / vw, -maxPanX, maxPanX);
     view.panY = clamp((baseCenterY - cyNew) / vh, -maxPanY, maxPanY);
     ```
   - **UI `+ / -` Zoom Buttons**: When zooming in via `+` from default framing (`|panX| < 0.02 && |panY| < 0.02`), set focal Y `fy` to the **face / upper-chest projection (`topSafe + usableH * 0.26`)** instead of the `0.50` belly midpoint!
2. **CSS Overlay Pass-Through & Grab Cursor**:
   - Any `.studio-chrome` / `.mobile-chrome` overlay wrapper **must** declare `pointer-events: none;` (with `pointer-events: auto;` only on interactive bars/cards/pills) so `<canvas>` receives 100% of drags and wheel events. Style `<canvas>` with `cursor: grab` (`cursor: grabbing` while dragging).
3. **Desktop Mouse Drag Always Pans (All Modes, Including `光标跟随`)**:
   - Mouse hover (`buttons === 0`) updates `cursorTargetRef` look-at in `光标跟随` mode.
   - Pressing & dragging Left or Middle Mouse Button (`pointerdown` + `e.currentTarget.setPointerCapture(e.pointerId)`) **ALWAYS pans `(panX, panY)` 1:1 with pointer delta in EVERY mode** (pausing `cursorTargetRef` gaze updates until `pointerup` / `pointercancel`).
4. **Mobile Smart 1-Finger Pan When Zoomed (`zoom > 1.05`)**:
   - At `100%` full-body framing (`zoom <= 1.05`), 1-finger drag in `跟随` mode steers gaze; **the moment `zoom > 1.05` (or in any non-`跟随` mode), 1-finger drag automatically pans `(panX, panY)` 1:1** so touch users can freely inspect face, hair, and footwear!
   - 2-finger pinch + drag always focal-zooms and pans simultaneously; double-tap (`< 280ms`, `< 24px` drift) resets `zoom = 1, panX = 0, panY = 0`.
   - Guard desktop `pointermove` with `if (e.pointerType === 'touch') return;` so synthetic touch pointer events never conflict with multi-touch handlers.
5. **Dynamic Zoom-Scaled Pan Bounds**:
   - Never hardcode `clamp(panY, -0.5, 0.5)`! Scale `maxPanX = Math.max(0.65, 0.60 * zoom)` and `maxPanY = Math.max(0.65, 0.68 * zoom)` so the entire figure from ahoge tip to boot soles remains effortlessly reachable even at `2.6×–3.0×` zoom.
