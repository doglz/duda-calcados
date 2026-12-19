import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Flood-fills connected near-white background pixels starting from all 4 image borders,
 * preserving interior white shapes (like the Santa hat's fur trim and pom-pom) intact!
 * Applies gentle edge anti-aliasing so the transparent PNG looks crisp on any surface.
 */
async function removeOuterWhiteBackground(inputPath, outputPath, options = {}) {
  const {
    whiteThreshold = 240,
    softEdgeLow = 212,
    padding = 24,
    resizeSquare = null,
    invertDarkToWhite = false,
  } = options;

  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const visited = new Uint8Array(width * height);
  const isBg = new Uint8Array(width * height);

  const isNearWhite = (idx) => {
    const o = idx * channels;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
    return r >= whiteThreshold && g >= whiteThreshold && b >= whiteThreshold && maxDiff <= 18;
  };

  // BFS queue from all 4 borders
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const enqueue = (x, y) => {
    const idx = y * width + x;
    if (visited[idx]) return;
    if (isNearWhite(idx)) {
      visited[idx] = 1;
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    enqueue(x, 0);
    enqueue(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) enqueue(x - 1, y);
    if (x < width - 1) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y < height - 1) enqueue(x, y + 1);
  }

  // Also check enclosed counter holes inside letters like "D", "A", "O", "C" ONLY if they are pure white AND have zero red pixels neighboring them?
  // Safer: find connected near-white regions whose bordering pixels are strictly dark/neutral (no red), i.e., letter counters like inside "D" and "O" and "A"!
  const holeVisited = new Uint8Array(width * height);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const startIdx = y * width + x;
      if (isBg[startIdx] || holeVisited[startIdx] || !isNearWhite(startIdx)) continue;

      // Flood fill this interior white component and inspect its boundary colors
      const comp = [];
      let qh = 0;
      const compQueue = [startIdx];
      holeVisited[startIdx] = 1;
      let touchesRed = false;

      while (qh < compQueue.length) {
        const ci = compQueue[qh++];
        comp.push(ci);
        const cx = ci % width;
        const cy = (ci - cx) / width;

        const neighbors = [
          cx > 0 ? ci - 1 : -1,
          cx < width - 1 ? ci + 1 : -1,
          cy > 0 ? ci - width : -1,
          cy < height - 1 ? ci + width : -1,
        ];

        for (const ni of neighbors) {
          if (ni < 0) continue;
          if (isNearWhite(ni)) {
            if (!isBg[ni] && !holeVisited[ni]) {
              holeVisited[ni] = 1;
              compQueue.push(ni);
            }
          } else {
            // Inspect boundary color: if it's reddish (Santa hat!), keep the white region (it's the fur brim or pom-pom!)
            const o = ni * channels;
            const r = data[o];
            const g = data[o + 1];
            const b = data[o + 2];
            if (r > 120 && r - g > 45 && r - b > 45) {
              touchesRed = true;
            }
          }
        }
      }

      // If this interior white pocket does NOT touch red (e.g., hole inside D, A, O), make it transparent too!
      // Wait: the pom-pom might be outlined in dark black separating it from red slightly; check a wider 10px radius for red!
      if (!touchesRed && comp.length > 0) {
        let minX = width, maxX = 0, minY = height, maxY = 0;
        for (const ci of comp) {
          const cx = ci % width;
          const cy = (ci - cx) / width;
          if (cx < minX) minX = cx;
          if (cx > maxX) maxX = cx;
          if (cy < minY) minY = cy;
          if (cy > maxY) maxY = cy;
        }
        const pad = 12;
        outer: for (let ry = Math.max(0, minY - pad); ry <= Math.min(height - 1, maxY + pad); ry++) {
          for (let rx = Math.max(0, minX - pad); rx <= Math.min(width - 1, maxX + pad); rx++) {
            const o = (ry * width + rx) * channels;
            if (data[o] > 140 && data[o] - data[o + 1] > 60 && data[o] - data[o + 2] > 60) {
              // If the white pocket is in the top half near red, it's Santa hat fur/pom-pom — keep opaque!
              if (minY < height * 0.55) {
                touchesRed = true;
                break outer;
              }
            }
          }
        }
      }

      if (!touchesRed) {
        for (const ci of comp) {
          isBg[ci] = 1;
        }
      }
    }
  }

  // Apply transparency and 1px soft feathering at background boundaries
  const out = Buffer.from(data);
  for (let i = 0; i < width * height; i++) {
    const o = i * channels;
    if (isBg[i]) {
      out[o + 3] = 0;
      continue;
    }

    // Check if adjacent to background for anti-aliased edge smoothing
    const x = i % width;
    const y = (i - x) / width;
    const adjBg =
      (x > 0 && isBg[i - 1]) ||
      (x < width - 1 && isBg[i + 1]) ||
      (y > 0 && isBg[i - width]) ||
      (y < height - 1 && isBg[i + width]);

    if (adjBg) {
      const r = out[o];
      const g = out[o + 1];
      const b = out[o + 2];
      const lum = (r + g + b) / 3;
      const sat = Math.max(r, g, b) - Math.min(r, g, b);
      if (lum > softEdgeLow && sat < 24) {
        const factor = Math.max(0, Math.min(1, (whiteThreshold - lum) / (whiteThreshold - softEdgeLow)));
        out[o + 3] = Math.round(out[o + 3] * factor);
      }
    }

    if (invertDarkToWhite && out[o + 3] > 0) {
      const r = out[o];
      const g = out[o + 1];
      const b = out[o + 2];
      const isRed = r > 120 && r - g > 40 && r - b > 40;
      if (!isRed) {
        // Flip dark charcoal/black strokes to crisp pure white for dark banners/footers
        const lum = (r + g + b) / 3;
        if (lum < 140) {
          out[o] = 255;
          out[o + 1] = 255;
          out[o + 2] = 255;
        }
      }
    }
  }

  let pipeline = sharp(out, { raw: { width, height, channels } }).trim();

  if (resizeSquare) {
    pipeline = pipeline.resize(resizeSquare - padding * 2, resizeSquare - padding * 2, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    }).extend({
      top: padding,
      bottom: padding,
      left: padding,
      right: padding,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    });
  } else if (padding > 0) {
    pipeline = pipeline.extend({
      top: padding,
      bottom: padding,
      left: padding,
      right: padding,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    });
  }

  await pipeline.png({ compressionLevel: 9 }).toFile(outputPath);
  console.log('Processed:', outputPath);
}

async function main() {
  const root = process.cwd();
  const logoRaw = path.join(root, 'public/images/logo-duda-raw.jpg');
  const favRaw = path.join(root, 'public/images/favicon-raw.jpg');

  if (fs.existsSync(logoRaw)) {
    await removeOuterWhiteBackground(logoRaw, path.join(root, 'public/images/logo-duda.png'), {
      padding: 16,
    });
    await removeOuterWhiteBackground(logoRaw, path.join(root, 'public/images/logo-duda-white.png'), {
      padding: 16,
      invertDarkToWhite: true,
    });
  } else {
    console.warn('Missing:', logoRaw);
  }

  if (fs.existsSync(favRaw)) {
    await removeOuterWhiteBackground(favRaw, path.join(root, 'public/favicon.png'), {
      padding: 4,
      resizeSquare: 64,
    });
    await removeOuterWhiteBackground(favRaw, path.join(root, 'public/favicon-32x32.png'), {
      padding: 2,
      resizeSquare: 32,
    });
    // Apple touch icon with clean white square background
    const favTransparent = await sharp(path.join(root, 'public/favicon.png'))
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
      .composite([{ input: favTransparent, gravity: 'center' }])
      .png()
      .toFile(path.join(root, 'public/apple-touch-icon.png'));

    console.log('Processed: public/apple-touch-icon.png');
  } else {
    console.warn('Missing:', favRaw);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
