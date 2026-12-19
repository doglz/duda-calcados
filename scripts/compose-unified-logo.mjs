import sharp from 'sharp';
import path from 'node:path';

/**
 * Brushed champagne gold metallic gradient for the giant Drop-Cap "D" monogram.
 */
function goldGradientAt(nx, ny) {
  const t = Math.max(0, Math.min(1, nx * 0.45 + ny * 0.65));
  let r, g, b;
  if (t < 0.45) {
    const k = t / 0.45;
    r = 225 + (198 - 225) * k;
    g = 194 + (158 - 194) * k;
    b = 122 + (78 - 122) * k;
  } else if (t < 0.85) {
    const k = (t - 0.45) / 0.4;
    r = 198 + (158 - 198) * k;
    g = 158 + (120 - 158) * k;
    b = 78 + (46 - 78) * k;
  } else {
    const k = (t - 0.85) / 0.15;
    r = 158 + (194 - 158) * k;
    g = 120 + (154 - 120) * k;
    b = 46 + (75 - 46) * k;
  }
  return [Math.round(r), Math.round(g), Math.round(b)];
}

/**
 * Recolors the giant "D" on the left of logo-duda-black.png into smooth champagne gold,
 * optionally turning the right-side text ("UDA" and "CALÇADOS") pure white for dark surfaces.
 */
async function recolorBaseLogo(inputPath, wordmarkWhite) {
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const out = Buffer.from(data);

  const isRedPixel = (o) => {
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const a = data[o + 3];
    return a > 60 && r > 125 && r - g > 45 && r - b > 45;
  };

  // Restrict white fur detection strictly to the upper-left Santa hat zone
  const hatMaxY = Math.floor(height * 0.44);
  const hatMaxX = Math.floor(width * 0.26);
  const isWhiteFur = new Uint8Array(width * height);
  for (let y = 0; y < hatMaxY; y++) {
    for (let x = 0; x < hatMaxX; x++) {
      const idx = y * width + x;
      const o = idx * channels;
      if (data[o + 3] > 200 && data[o] > 225 && data[o + 1] > 225 && data[o + 2] > 225) {
        isWhiteFur[idx] = 1;
      }
    }
  }

  const protectRadius = Math.max(2, Math.round(height * 0.018));
  const isHatProtected = new Uint8Array(width * height);
  const emblemLimitX = Math.floor(width * 0.37);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < emblemLimitX; x++) {
      const idx = y * width + x;
      const o = idx * channels;
      if (isRedPixel(o) || isWhiteFur[idx]) {
        const y0 = Math.max(0, y - protectRadius);
        const y1 = Math.min(height - 1, y + protectRadius);
        const x0 = Math.max(0, x - protectRadius);
        const x1 = Math.min(width - 1, x + protectRadius);
        for (let py = y0; py <= y1; py++) {
          for (let px = x0; px <= x1; px++) {
            isHatProtected[py * width + px] = 1;
          }
        }
      }
    }
  }

  // Giant D body bounding box: x 93..325, y 93..342
  const dMinX = 93, dW = 232, dMinY = 93, dH = 249;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const o = idx * channels;
      if (data[o + 3] === 0) continue;

      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      const lum = (r + g + b) / 3;

      if (x < emblemLimitX) {
        if (!isHatProtected[idx] && !isRedPixel(o) && lum < 150) {
          const nx = (x - dMinX) / dW;
          const ny = (y - dMinY) / dH;
          const [gr, gg, gb] = goldGradientAt(nx, ny);
          const darkness = Math.max(0, Math.min(1, 1 - lum / 150));
          out[o] = Math.round(r * (1 - darkness) + gr * darkness);
          out[o + 1] = Math.round(g * (1 - darkness) + gg * darkness);
          out[o + 2] = Math.round(b * (1 - darkness) + gb * darkness);
        }
      } else if (wordmarkWhite && !isRedPixel(o) && lum < 170) {
        out[o] = 255;
        out[o + 1] = 255;
        out[o + 2] = 255;
      }
    }
  }

  return sharp(out, { raw: { width, height, channels } }).png().toBuffer();
}

/**
 * Drop-cap composition:
 * Giant brushed-gold "D" (with Santa hat) spans BOTH rows on the left.
 * Immediately to its right:
 *   Top row:    "UDA" aligned flush with the top of the giant D
 *   Bottom row: "CALÇADOS" aligned flush with the bottom baseline of the giant D
 */
async function buildDropCapLogo(srcBlackPath, destPath, wordmarkWhite = false) {
  const recoloredBuf = await recolorBaseLogo(srcBlackPath, wordmarkWhite);

  // 1. Giant Gold D + Santa hat (full native resolution, zero downscale loss!)
  // Body spans x: 93..325, y: 93..342 (capH = 249)
  const dCropW = 327;
  const dCropH = 345;
  const dBuf = await sharp(recoloredBuf)
    .extract({ left: 0, top: 0, width: dCropW, height: dCropH })
    .png()
    .toBuffer();

  // 2. "UDA" (from x 514..892, y 115..241; actual letters y 117..239 -> capH = 122)
  // Scale to 144px tall so it feels bold and proportional beside the 249px Drop-Cap D
  const udaCropLeft = 514;
  const udaCropTop = 115;
  const udaCropW = 378;
  const udaCropH = 128;
  const udaTargetCapH = 144;
  const udaScale = udaTargetCapH / 122;
  const udaResW = Math.round(udaCropW * udaScale);
  const udaResH = Math.round(udaCropH * udaScale);

  const udaBuf = await sharp(recoloredBuf)
    .extract({ left: udaCropLeft, top: udaCropTop, width: udaCropW, height: udaCropH })
    .resize(udaResW, udaResH, { kernel: 'lanczos3' })
    .png()
    .toBuffer();

  // Position UDA directly next to the giant D, flush with D's top (y = 93)
  const kerningGap = 14;
  const rightColX = 325 + kerningGap; // 339
  const udaTopY = 93 - Math.round(2 * udaScale); // exact cap-top alignment at y = 93

  // 3. "CALÇADOS" (from x 380..892, y 264..340; letter body y 266..328 -> capH ~62, cedilla extends ~10px)
  // Scale to match the exact width of UDA (udaResW) and align its letter baseline with the giant D's bottom (y = 342)
  const calcCropLeft = 380;
  const calcCropTop = 264;
  const calcCropW = 512;
  const calcCropH = 78;
  const calcTargetW = udaResW;
  const calcTargetH = Math.round((calcCropH / calcCropW) * calcTargetW);

  const calcBuf = await sharp(recoloredBuf)
    .extract({ left: calcCropLeft, top: calcCropTop, width: calcCropW, height: calcCropH })
    .resize(calcTargetW, calcTargetH, { kernel: 'lanczos3' })
    .png()
    .toBuffer();

  // In calcCropH (78px), the uppercase baseline (bottom of C, A, L, A, D, O, S — excluding cedilla tail) sits at ~80% of calcTargetH
  const calcBaselineOffset = Math.round(calcTargetH * 0.8);
  const calcPosY = 342 - calcBaselineOffset;

  const canvasW = rightColX + udaResW + 24;
  const canvasH = Math.max(dCropH, calcPosY + calcTargetH) + 24;

  await sharp({
    create: {
      width: canvasW,
      height: canvasH,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      { input: dBuf, left: 0, top: 0 },
      { input: udaBuf, left: rightColX, top: udaTopY },
      { input: calcBuf, left: rightColX, top: calcPosY },
    ])
    .trim()
    .extend({
      top: 16,
      bottom: 16,
      left: 16,
      right: 16,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png({ compressionLevel: 9 })
    .toFile(destPath);

  console.log('Composed Drop-Cap logo:', destPath);
}

async function main() {
  const root = process.cwd();
  const srcBlack = path.join(root, 'public/images/logo-duda-black.png');

  await buildDropCapLogo(srcBlack, path.join(root, 'public/images/logo-duda.png'), false);
  await buildDropCapLogo(srcBlack, path.join(root, 'public/images/logo-duda-white.png'), true);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
