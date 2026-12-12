#!/usr/bin/env node
/**
 * Art-to-Live2D — Mandatory 1:1 Magnified Side-by-Side Visual QA Generator
 *
 * Usage:
 *   node scripts/generate_magnified_qa_diff.mjs \
 *     --url http://127.0.0.1:4173 \
 *     --master assets/master_front.png \
 *     --out assets/qa
 *
 * Produces:
 *   - <out>/compare_face_2x_side_by_side.png   (Left: Canonical Master | Right: Live WebGL2 Render @ 2.0x)
 *   - <out>/compare_body_1_5x_side_by_side.png (Left: Canonical Master | Right: Live WebGL2 Render @ 1.5x)
 * And enforces:
 *   - 0 console.error, 0 pageerror, 0 HTTP >= 400, 0 external non-local CDN requests.
 */

import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';

function parseArgs(argv) {
  const args = {
    url: 'http://127.0.0.1:4173',
    master: 'assets/master_front.png',
    out: 'assets/qa',
  };
  for (let i = 2; i < argv.length; i += 2) {
    const k = argv[i]?.replace(/^--/, '');
    const v = argv[i + 1];
    if (k && v) args[k] = v;
  }
  return args;
}

function detectForegroundBounds(png, bgSampleTol = 18) {
  const r0 = png.data[0];
  const g0 = png.data[1];
  const b0 = png.data[2];
  const a0 = png.data[3];
  let minX = png.width;
  let minY = png.height;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < png.height; y++) {
    for (let x = 0; x < png.width; x++) {
      const idx = (y * png.width + x) * 4;
      const r = png.data[idx];
      const g = png.data[idx + 1];
      const b = png.data[idx + 2];
      const a = png.data[idx + 3];
      const isTransparent = a < 16;
      const matchesCornerBg =
        a0 >= 240 &&
        Math.abs(r - r0) <= bgSampleTol &&
        Math.abs(g - g0) <= bgSampleTol &&
        Math.abs(b - b0) <= bgSampleTol;
      if (!isTransparent && !matchesCornerBg) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) {
    return { x: 0, y: 0, w: png.width, h: png.height };
  }
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

function sampleBilinear(png, fx, fy, fallbackRgb = [244, 240, 250]) {
  const x0 = Math.max(0, Math.min(png.width - 1, Math.floor(fx)));
  const y0 = Math.max(0, Math.min(png.height - 1, Math.floor(fy)));
  const x1 = Math.min(png.width - 1, x0 + 1);
  const y1 = Math.min(png.height - 1, y0 + 1);
  const tx = Math.max(0, Math.min(1, fx - x0));
  const ty = Math.max(0, Math.min(1, fy - y0));

  function px(x, y) {
    const i = (y * png.width + x) * 4;
    const a = png.data[i + 3] / 255;
    return [
      png.data[i] * a + fallbackRgb[0] * (1 - a),
      png.data[i + 1] * a + fallbackRgb[1] * (1 - a),
      png.data[i + 2] * a + fallbackRgb[2] * (1 - a),
    ];
  }

  const c00 = px(x0, y0);
  const c10 = px(x1, y0);
  const c01 = px(x0, y1);
  const c11 = px(x1, y1);
  return [0, 1, 2].map((k) => {
    const top = c00[k] * (1 - tx) + c10[k] * tx;
    const bot = c01[k] * (1 - tx) + c11[k] * tx;
    return Math.round(top * (1 - ty) + bot * ty);
  });
}

function buildSideBySideCrop({ masterPng, masterBox, renderPng, renderBox, relCrop, scale, dividerPx = 6 }) {
  const outCropW = Math.round(masterBox.w * relCrop.w * scale);
  const outCropH = Math.round(masterBox.h * relCrop.h * scale);
  const out = new PNG({ width: outCropW * 2 + dividerPx, height: outCropH });

  for (let y = 0; y < outCropH; y++) {
    const v = relCrop.y + (y / outCropH) * relCrop.h;
    for (let x = 0; x < outCropW; x++) {
      const u = relCrop.x + (x / outCropW) * relCrop.w;
      const mRgb = sampleBilinear(masterPng, masterBox.x + u * masterBox.w, masterBox.y + v * masterBox.h);
      const rRgb = sampleBilinear(renderPng, renderBox.x + u * renderBox.w, renderBox.y + v * renderBox.h);

      const li = (y * out.width + x) * 4;
      out.data[li] = mRgb[0];
      out.data[li + 1] = mRgb[1];
      out.data[li + 2] = mRgb[2];
      out.data[li + 3] = 255;

      const rx = outCropW + dividerPx + x;
      const ri = (y * out.width + rx) * 4;
      out.data[ri] = rRgb[0];
      out.data[ri + 1] = rRgb[1];
      out.data[ri + 2] = rRgb[2];
      out.data[ri + 3] = 255;
    }
    for (let d = 0; d < dividerPx; d++) {
      const di = (y * out.width + outCropW + d) * 4;
      out.data[di] = 36;
      out.data[di + 1] = 32;
      out.data[di + 2] = 48;
      out.data[di + 3] = 255;
    }
  }
  return out;
}

async function main() {
  const args = parseArgs(process.argv);
  fs.mkdirSync(args.out, { recursive: true });
  if (!fs.existsSync(args.master)) {
    throw new Error(`Canonical Front Master not found at: ${args.master}`);
  }

  const angleBackend =
    process.platform === 'darwin' ? 'metal' :
    process.platform === 'win32' ? 'd3d11' : 'gl';

  const browser = await chromium.launch({
    headless: true,
    args: ['--use-gl=angle', `--use-angle=${angleBackend}`, '--enable-webgl', '--ignore-gpu-blocklist'],
  });

  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  const externalRequests = [];
  const allowedOrigin = new URL(args.url).origin;

  const page = await browser.newPage({ viewport: { width: 1600, height: 1800 }, deviceScaleFactor: 1 });
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(String(err)));
  page.on('request', (req) => {
    const u = req.url();
    if ((u.startsWith('http://') || u.startsWith('https://')) && !u.startsWith(allowedOrigin)) {
      externalRequests.push(u);
    }
  });
  page.on('response', (res) => {
    if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
  });

  await page.goto(args.url, { waitUntil: 'networkidle' });
  await page.waitForSelector('canvas', { state: 'visible', timeout: 15000 });
  await page.evaluate(() => {
    window.__studioDemo?.setNeutralQaFreeze?.(true);
  });
  await page.waitForTimeout(350);

  const canvasDataUrl = await page.evaluate(() => {
    const c = document.querySelector('canvas');
    return c ? c.toDataURL('image/png') : null;
  });

  // 3rd Plate: 5-State Eye & Mouth Close-Up Strip (queries character's bespoke states dynamically)
  const fiveStates = await page.evaluate(() => {
    if (typeof window.__studioDemo?.getQaFacialStates === 'function') {
      const list = window.__studioDemo.getQaFacialStates();
      if (Array.isArray(list) && list.length >= 3) return list.slice(0, 5);
    }
    return ['open', 'blink', 'smile', 'wink', 'sleepy_mouth'];
  });
  const stateCaptures = [];
  const hasFacialHook = await page.evaluate(() => typeof window.__studioDemo?.setQaFacialState === 'function');
  if (hasFacialHook) {
    for (const st of fiveStates) {
      await page.evaluate((s) => window.__studioDemo.setQaFacialState(s), st);
      await page.waitForTimeout(120);
      const url = await page.evaluate(() => document.querySelector('canvas')?.toDataURL('image/png') ?? null);
      if (url) stateCaptures.push(PNG.sync.read(Buffer.from(url.split(',')[1], 'base64')));
    }
  }
  await browser.close();

  if (!canvasDataUrl) throw new Error('Failed to capture WebGL2 <canvas> dataURL (ensure preserveDrawingBuffer: true).');

  const masterPng = PNG.sync.read(fs.readFileSync(args.master));
  const renderPng = PNG.sync.read(Buffer.from(canvasDataUrl.split(',')[1], 'base64'));
  const masterBox = detectForegroundBounds(masterPng);
  const renderBox = detectForegroundBounds(renderPng);

  // 1) Face, Hairpins, Eyes, Neck & Collarbone Frills @ 2.0x
  const facePlate = buildSideBySideCrop({
    masterPng,
    masterBox,
    renderPng,
    renderBox,
    relCrop: { x: 0.16, y: 0.0, w: 0.68, h: 0.36 },
    scale: 2.0,
  });
  const faceOut = path.join(args.out, 'compare_face_2x_side_by_side.png');
  fs.writeFileSync(faceOut, PNG.sync.write(facePlate));

  // 2) Bodice, Sleeves, Ribbons, White Lace Skirt & Upper Thighs @ 1.5x
  const bodyPlate = buildSideBySideCrop({
    masterPng,
    masterBox,
    renderPng,
    renderBox,
    relCrop: { x: 0.06, y: 0.24, w: 0.88, h: 0.50 },
    scale: 1.5,
  });
  const bodyOut = path.join(args.out, 'compare_body_1_5x_side_by_side.png');
  fs.writeFileSync(bodyOut, PNG.sync.write(bodyPlate));

  // 3) 5-State Eyes & Mouth Close-Up Strip @ 2.0x (when hook is present)
  let fiveStateOut = null;
  if (stateCaptures.length === fiveStates.length) {
    const rel = { x: 0.26, y: 0.08, w: 0.48, h: 0.18 };
    const tileW = Math.round(masterBox.w * rel.w * 2.0);
    const tileH = Math.round(masterBox.h * rel.h * 2.0);
    const gap = 4;
    const strip = new PNG({ width: tileW * stateCaptures.length + gap * (stateCaptures.length - 1), height: tileH });
    stateCaptures.forEach((capPng, idx) => {
      const ox = idx * (tileW + gap);
      for (let y = 0; y < tileH; y++) {
        const v = rel.y + (y / tileH) * rel.h;
        for (let x = 0; x < tileW; x++) {
          const u = rel.x + (x / tileW) * rel.w;
          const rgb = sampleBilinear(capPng, renderBox.x + u * renderBox.w, renderBox.y + v * renderBox.h);
          const di = (y * strip.width + ox + x) * 4;
          strip.data[di] = rgb[0];
          strip.data[di + 1] = rgb[1];
          strip.data[di + 2] = rgb[2];
          strip.data[di + 3] = 255;
        }
      }
    });
    fiveStateOut = path.join(args.out, 'compare_eyes_mouth_5state.png');
    fs.writeFileSync(fiveStateOut, PNG.sync.write(strip));
  }

  console.log(`Saved magnified QA plates:\n  - ${faceOut}\n  - ${bodyOut}${fiveStateOut ? `\n  - ${fiveStateOut}` : ''}`);

  if (consoleErrors.length || pageErrors.length || failedRequests.length || externalRequests.length) {
    console.error('HARD QA GATE FAILED:', { consoleErrors, pageErrors, failedRequests, externalRequests });
    process.exit(1);
  }
  console.log('Telemetry checks PASSED (0 console/page errors, 0 failed assets, 0 external CDN calls).');
  console.log('NEXT STEP: Inspect BOTH comparison plates via read_file before approving release!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
