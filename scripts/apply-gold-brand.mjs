import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Recolors ONLY the bold architectural "D" monogram pixels in the transparent logo/favicon
 * with a subtle brushed champagne gold gradient (#DFC078 -> #B88E3F -> #96702A),
 * while preserving the Santa hat's crimson red, white fur, dark hat outline, and wordmark ink.
 */
function goldGradientAt(nx, ny) {
  // Subtle diagonal metallic champagne sweep (light top-left to rich warm gold bottom-right)
  const t = Math.max(0, Math.min(1, nx * 0.45 + ny * 0.65));
  // Key stops: #E1C27A (0.0) -> #C69E4E (0.45) -> #9E782E (0.85) -> #C29A4B (1.0)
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

async function applyGoldToMonogram(inputPath, outputPath, options = {}) {
  const { maxXRatio = 1.0, wordmarkWhite = false } = options;

  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const out = Buffer.from(data);

  // Locate bounding box of the Santa hat (red pixels) so we protect its dark outline above/around the fur!
  const isRedPixel = (o) => {
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const a = data[o + 3];
    return a > 60 && r > 125 && r - g > 45 && r - b > 45;
  };

  // Build mask of "hat zone" (any pixel within ~14px of red OR white fur trim inside top-left hat area)
  // Actually even simpler and cleaner: flood-fill dark connected component of the "D" letter starting from its bottom-left corner!
  // Wait: the Santa hat outline touches the top of the D, so let's find the Y-threshold of the white fur brim!
  // Any dark pixel in the left emblem zone (x < width * maxXRatio) whose Y is below the Santa hat red/fur OR
  // whose nearest neighbor within 5px is NOT red and NOT white-fur interior!
  // Restrict white-fur detection strictly to the upper-left Santa hat zone so edge pixels on the "D" are never falsely flagged
  const hatMaxY = Math.floor(height * 0.44);
  const hatMaxX = Math.floor(width * (maxXRatio < 0.9 ? 0.26 : 0.68));
  const isWhiteFur = new Uint8Array(width * height);
  for (let y = 0; y < hatMaxY; y++) {
    for (let x = 0; x < hatMaxX; x++) {
      const idx = y * width + x;
      const o = idx * channels;
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      const a = data[o + 3];
      if (a > 200 && r > 225 && g > 225 && b > 225) {
        isWhiteFur[idx] = 1;
      }
    }
  }

  // Dilate red + whiteFur by exact hat-outline thickness (~1.8% of height)
  const protectRadius = Math.max(2, Math.round(height * 0.018));
  const isHatProtected = new Uint8Array(width * height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < Math.floor(width * maxXRatio); x++) {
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

  // Compute D monogram bounding box for clean gradient coordinates
  const emblemLimitX = Math.floor(width * maxXRatio);
  let dMinX = emblemLimitX, dMaxX = 0, dMinY = height, dMaxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < emblemLimitX; x++) {
      const idx = y * width + x;
      const o = idx * channels;
      const a = data[o + 3];
      const lum = (data[o] + data[o + 1] + data[o + 2]) / 3;
      if (a > 40 && lum < 120 && !isHatProtected[idx] && !isRedPixel(o)) {
        if (x < dMinX) dMinX = x;
        if (x > dMaxX) dMaxX = x;
        if (y < dMinY) dMinY = y;
        if (y > dMaxY) dMaxY = y;
      }
    }
  }

  const dW = Math.max(1, dMaxX - dMinX);
  const dH = Math.max(1, dMaxY - dMinY);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const o = idx * channels;
      const a = data[o + 3];
      if (a === 0) continue;

      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      const lum = (r + g + b) / 3;

      if (x < emblemLimitX) {
        // Inside D monogram zone (not protected hat outline / red / white fur)
        if (!isHatProtected[idx] && !isRedPixel(o) && lum < 150) {
          const nx = (x - dMinX) / dW;
          const ny = (y - dMinY) / dH;
          const [gr, gg, gb] = goldGradientAt(nx, ny);
          // Blend gently for anti-aliased gray pixels
          const darkness = Math.max(0, Math.min(1, 1 - lum / 150));
          out[o] = Math.round(r * (1 - darkness) + gr * darkness);
          out[o + 1] = Math.round(g * (1 - darkness) + gg * darkness);
          out[o + 2] = Math.round(b * (1 - darkness) + gb * darkness);
        } else if (wordmarkWhite && isHatProtected[idx] && !isRedPixel(o) && !isWhiteFur[idx] && lum < 100) {
          // On dark-surface logo, soften pure black hat stroke to deep charcoal/white-safe tone? Keep dark outline crisp or subtle
          out[o] = 28;
          out[o + 1] = 28;
          out[o + 2] = 30;
        }
      } else if (wordmarkWhite && !isRedPixel(o) && lum < 170) {
        // Make wordmark ("DUDA CALÇADOS") crisp pure white for dark surfaces
        out[o] = 255;
        out[o + 1] = 255;
        out[o + 2] = 255;
      }
    }
  }

  await sharp(out, { raw: { width, height, channels } })
    .png({ compressionLevel: 9 })
    .toFile(outputPath);

  console.log('Generated gold asset:', outputPath);
}

async function main() {
  const root = process.cwd();
  const logoSrc = path.join(root, 'public/images/logo-duda.png');
  const logoBackup = path.join(root, 'public/images/logo-duda-black.png');

  if (!fs.existsSync(logoBackup) && fs.existsSync(logoSrc)) {
    fs.copyFileSync(logoSrc, logoBackup);
  }

  // Logo lockup: "D" emblem occupies left ~37% of the trimmed horizontal image
  await applyGoldToMonogram(logoBackup, path.join(root, 'public/images/logo-duda.png'), {
    maxXRatio: 0.37,
    wordmarkWhite: false,
  });

  await applyGoldToMonogram(logoBackup, path.join(root, 'public/images/logo-duda-white.png'), {
    maxXRatio: 0.37,
    wordmarkWhite: true,
  });

  // Favicon: whole image is the "D" monogram + Santa hat
  const favSrc = path.join(root, 'public/favicon.png');
  const favBackup = path.join(root, 'public/images/favicon-black-backup.png');
  if (!fs.existsSync(favBackup) && fs.existsSync(favSrc)) {
    fs.copyFileSync(favSrc, favBackup);
  }

  await applyGoldToMonogram(favBackup, path.join(root, 'public/favicon.png'), {
    maxXRatio: 1.0,
  });

  await sharp(path.join(root, 'public/favicon.png'))
    .resize(32, 32, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(root, 'public/favicon-32x32.png'));

  const fav140 = await sharp(path.join(root, 'public/favicon.png'))
    .resize(140, 140, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .toBuffer();

  await sharp({
    create: {
      width: 180,
      height: 180,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    },
  })
    .composite([{ input: fav140, gravity: 'center' }])
    .png()
    .toFile(path.join(root, 'public/apple-touch-icon.png'));

  console.log('Updated favicons with champagne gold D.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
