# Phase 5 & Phase 6: 1:1 Magnified Visual QA, Self-Contained Packaging & Cloudflare Deploy

Never judge a Live2D build from a zoomed-out `1440×900` overview screenshot alone. Subtle style drift, SVG/vector eye mismatches, white periorbital halos, black hairpin/collarbone cut lines, and chewed white lace ruffles only jump out under **1:1 magnified side-by-side comparison** against the approved Canonical Front Master.

---

## 1. Inert QA & Demo Bridge (`window.__studioDemo`)

Expose a lightweight, zero-overhead bridge on `window.__studioDemo` in `App.tsx` (completely inert during normal user sessions) so Playwright QA and demo video scripts can set deterministic states:

- `setNeutralQaFreeze(enabled: boolean, cleanBgHex?: string)`:
  - Freezes auto-blink at `eyeOpenL = 1, eyeOpenR = 1`, zeroes breathing/idle sway (`t = 0`, all pendulum velocities zeroed), sets neutral rest parameters (`AngleX = 0, AngleY = 0, AngleZ = 0, BodyAngleZ = 0`), resets `zoom = 1, panX = 0, panY = 0`, and optionally hides floating UI chrome (`data-qa-clean="true"`) over a solid flat background matching the master check color so pixel-accurate magnified crops can be captured!
- `getQaFacialStates()` & `setQaFacialState(stateId)`: returns and deterministically snaps into 5 representative facial states for *this* character (`['open', 'blink', '<custom_1>', '<custom_2>', 'half_or_open_mouth']`) while zeroing head/body motion so `compare_eyes_mouth_5state.png` audits the character's real bespoke lids, overlays, and open mouth at `2×` zoom.
- `setMockTracking(payload | null)`: drives deterministic mock face-tracking + landmark PiP preview for automated QA without requiring a physical webcam in headless CI.
- `setPose(partialParams)` & `setRenderView({ zoom, panX, panY })`: tests extreme combined angles and framing.

---

## 2. Cross-Platform Playwright WebGL Launch (Windows / macOS / Linux)

**Critical Windows Pitfall**: Hardcoding `--use-angle=metal` breaks or degrades on Windows because Metal is macOS-only! Always select the ANGLE backend dynamically by platform:

```js
const angleBackend =
  process.platform === 'darwin' ? 'metal' :
  process.platform === 'win32'  ? 'd3d11' : 'gl';

const browser = await chromium.launch({
  headless: true,
  args: [
    '--use-gl=angle',
    `--use-angle=${angleBackend}`,
    '--enable-webgl',
    '--ignore-gpu-blocklist',
  ],
});
```

---

## 3. Mandatory Gate C — 1:1 Magnified Side-by-Side Comparison (`Face 2×` & `Body 1.5×`)

Run [../scripts/generate_magnified_qa_diff.mjs](../scripts/generate_magnified_qa_diff.mjs) against the built `dist/` preview server and your approved Canonical Front Master (`master.png`). It automatically generates:

1. **`assets/qa/compare_face_2x_side_by_side.png`** (`[Canonical Master | Live WebGL2 Neutral Render]` cropped around head, ears/hairpins, bangs, eyes, nose, mouth, neck, collarbones, and shoulder frills at **2× magnification**).
2. **`assets/qa/compare_body_1_5x_side_by_side.png`** (`[Canonical Master | Live WebGL2 Neutral Render]` cropped around bodice, sleeves, ribbons, chains, lace skirt hem, fingertips, and upper thighs at **1.5× magnification**).
3. **`assets/qa/compare_eyes_mouth_5state.png`** (`2×` close-up 5-tile strip across the character's neutral open eyes, calm blink, two bespoke persona expressions, and half-lid + open mouth).

### Mandatory `read_file` Magnified Inspection Criteria (Any 1 Failure = HARD BLOCK)
Open all 3 magnified plates with `read_file` and verify every item in [../resources/qa-audit-checklist.md](../resources/qa-audit-checklist.md):
- **Zero Style Drift**: Eyes, irises, highlights, eyelashes, eyebrows, and mouth retain 100% of the master painting's brushwork and lineart color (zero thick black/grey vector sticker strokes).
- **Zero Periorbital & Blink Leak Artifacts**: No white halos around eyes, **no eyeball/iris leaking beneath closed lashes**, **no eyelid-crease ghosts stuck in `hair_bangs`**, **100% intact uncut `hair_side` wisps (zero bitten hair notches AND zero dark lash streaks on temples when closed, crisp `eye_outer_wing` when open)**, and **no white pointed neck-skin nub at the chin tip**.
- **Zero Accessory/Hairpin Cut Lines & Enclosed Grey Pockets**: No horizontal/vertical black slice lines under hairpins, bows, or ear bases; zero trapped `#808080` neutral-grey background pockets between curls, ribbons, legs, and tail.
- **Zero Skin/Collarbone Staircases or Clipped Fingertips**: Smooth shoulder-neck contour (zero rectangular step blocks on bare shoulders), 100% intact outer fingertips, zero vertical dark collarbone trenches.
- **Zero White-Lace Holes or Black-Hole Mouth**: White ruffles/lace hems have zero purple/dark holes; open mouth shows an appealing coral/peach-pink tongue interior (not crushed dark black).

---

## 4. Eight-Shot Desktop & Mobile Interactive QA Matrix

In addition to the 2 magnified comparison plates, capture and `read_file`-verify all 8 viewport screenshots with **`0 console.error`**, **`0 pageerror`**, **`0 HTTP >= 400`**, and **`0 external http(s):// requests`**:

1. `01_desktop_neutral.png` (`1440×900`): Full framing clear of top/bottom bars, ultra-clean chrome (zero logo/badges/dots).
2. `02_desktop_expression.png` (`1440×900`): Bespoke persona expression + open vowel (`A`/`O`) Stencil mouth check — **plus automated Playwright Zoom-to-Face & Drag-Pan verification** (wheel zoom over upper-face coordinates keeps face centered rather than zooming into belly; left-button drag pans freely to head/boots at `2.4×` zoom).
   - **Bespoke Action & Head-Turn Torture Plate (`02b_bespoke_actions_contact_sheet.png`, Mandatory when actions include pose-arms)**: Capture active bespoke action presets **including at least one face-proximity gesture with `AngleX = +14°` head turn** and `read_file`-verify: **0 hair tentacles stuck to elbows/fingers**, **0 severed shoulder outline seams**, **0 twisted bell sleeves**, **hands track the turned face cleanly (0 eyeball stabbing / 0 floating hand detachment)**, **0 four-arm ghosting**, and clean `动作联动` (`开 ↔ 关`) toggle recovery.
3. `03_desktop_pose_tilt.png` (`1440×900`): Combined `AngleX = 18°, AngleY = 12°, BodyAngleZ = 10°` — verify zero head-neck detachment and zero diagonal eye parallelogram shear.
4. `04_desktop_wireframe_dark.png` (`1440×900`): Dark theme + premultiplied wireframe mesh overlay (subtle clean grid lines, zero blown-out neon cyan blobs).
5. `05_mobile_home.png` (`390×844 @ 2x, isMobile: true, hasTouch: true`): Full character + floating mode pill + 5-tab dock.
6. `06_mobile_expr_sheet.png` (`390×844 @ 2x`): `表情` sheet (`<= 42dvh`, no dark dim) + conservative lift keeping ahoge/ears completely clear of top bar.
7. `07_mobile_dark_track_idle.png` (`390×844 @ 2x`): Dark theme + `面捕` sheet idle — verify **zero** empty PiP box overlapping character.
8. `08_mobile_privacy_pip_active.png` (`390×844 @ 2x`): Mock active tracking in Privacy Mode — verify compact top-right cyan landmark PiP + live `FPS` & `YAW / PITCH / ROLL` telemetry.

---

## 5. Self-Contained Build, Archive Hygiene & Cloudflare Deployment

### A. Zero-CDN Build Verification
- `vite.config.ts` must set `base: './'`.
- All paths in `public/model/rig.json` (`./model/parts/<id>.png`) and `faceTracker.ts` (`./mediapipe/...`) must be relative.
- Scan built `dist/index.html` and `dist/assets/*.js` / `*.css` to confirm zero external CDN/font URLs (`googleapis`, `gstatic`, `jsdelivr`, `unpkg`, `cdnjs`).

### B. Clean & Package `<project>-static.zip` (Cross-Platform)

**Windows PowerShell 5.1** (remember: no `&&`, use `;` and cmdlets):
```powershell
npm run build; if ($LASTEXITCODE -ne 0) { throw "Build failed" }
Get-ChildItem -Path dist -Recurse -Force -Include ".DS_Store","Thumbs.db" | Remove-Item -Force
if (Test-Path ".\live2d-studio-static.zip") { Remove-Item ".\live2d-studio-static.zip" -Force }
Compress-Archive -Path ".\dist\*" -DestinationPath ".\live2d-studio-static.zip" -Force
```

**macOS / Linux (POSIX)**:
```bash
npm run build
find dist \( -name '.DS_Store' -o -name 'Thumbs.db' \) -delete
rm -f live2d-studio-static.zip
(cd dist && zip -qr ../live2d-studio-static.zip .)
```

### C. Cloudflare Workers Static Assets (`wrangler.jsonc`)
Deploy using modern **Cloudflare Workers Static Assets** (not legacy Pages):

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "<project-worker-name>",
  "compatibility_date": "2026-12-10",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "single-page-application"
  },
  "observability": {
    "enabled": true,
    "traces": {
      "enabled": true
    }
  }
}
```

1. Check auth: `npx -y wrangler whoami`:
   - If authenticated locally, run `npx -y wrangler deploy --dry-run` → `npx -y wrangler deploy`.
   - **Cloudflare MCP Fallback (when local `wrangler` is unauthenticated but `cloudflare_cloudflare` MCP plugin is signed in)**: Do **not** block on interactive `wrangler login`! Use `cloudflare_cloudflare.execute` to call `POST /accounts/{account_id}/workers/scripts/{name}/assets-upload-session` with the `dist/` file hash manifest, upload asset buckets via local Node `fetch` (`multipart/form-data?base64=true` with the upload `jwt`), and finalize with `PUT /accounts/{account_id}/workers/scripts/{name}` binding the completion `jwt` (`not_found_handling: "single-page-application"`).
2. **Live HTTP 200 Smoke Test**:
   - **Windows PowerShell 5.1**:
     ```powershell
     $base = "https://<worker-url>"
     foreach ($rel in @("", "model/rig.json", "model/parts/face_base.png", "mediapipe/face_landmarker.task")) {
       $r = Invoke-WebRequest -Uri "$base/$rel" -Method Head -UseBasicParsing
       Write-Output "/$rel -> HTTP $($r.StatusCode)"
     }
     ```
   - **POSIX (`bash` / `zsh` — never name loop variable `path` in `zsh`!)**:
     ```bash
     for p in "" "model/rig.json" "model/parts/face_base.png" "mediapipe/face_landmarker.task"; do
       code=$(curl -s -o /dev/null -w "%{http_code}" "https://<worker-url>/${p}")
       echo "/${p} -> HTTP ${code}"
     done
     ```
