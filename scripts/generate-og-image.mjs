import sharp from 'sharp';
import path from 'node:path';

async function main() {
  const root = process.cwd();
  const W = 1200;
  const H = 630;

  // 1. Prepare crisp resized logo-duda-white.png (gold D + white UDA CALÇADOS)
  const logoBuf = await sharp(path.join(root, 'public/images/logo-duda-white.png'))
    .resize({ height: 96, fit: 'inside', kernel: 'lanczos3' })
    .png()
    .toBuffer();

  // 2. Prepare 2x2 showcase grid of 4 signature Nike & Adidas sneakers (246x246 each)
  const tileSize = 246;
  const tilePaths = [
    'public/images/nike-dunk-azul.jpg',
    'public/images/adidas-campus-verde.png',
    'public/images/nike-airmax-90.jpg',
    'public/images/adidas-forum-creme.png',
  ];

  const tiles = await Promise.all(
    tilePaths.map((rel) =>
      sharp(path.join(root, rel))
        .resize(tileSize, tileSize, { fit: 'cover', kernel: 'lanczos3' })
        .png()
        .toBuffer()
    )
  );

  // 3. Crisp SVG typographic & architectural overlay (Nike + Champagne Gold grammar)
  const svgOverlay = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <!-- Top champagne gold signature bar -->
      <rect x="0" y="0" width="${W}" height="8" fill="#C6A15B" />

      <!-- Eyebrow -->
      <text x="64" y="218" fill="#D4B06A" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="18" font-weight="600" letter-spacing="2.2">
        FEIRÃO DE RIO DAS OSTRAS · RJ
      </text>

      <!-- Main Headline -->
      <text x="64" y="294" fill="#FFFFFF" font-family="Impact, Arial Black, Segoe UI, sans-serif" font-size="68" font-weight="700" letter-spacing="1">
        QUALIDADE E
      </text>
      <text x="64" y="366" fill="#FFFFFF" font-family="Impact, Arial Black, Segoe UI, sans-serif" font-size="68" font-weight="700" letter-spacing="1">
        PREÇO BAIXO
      </text>

      <!-- Promo Accent Pill -->
      <rect x="64" y="400" width="336" height="46" rx="23" fill="#D30005" />
      <text x="232" y="430" text-anchor="middle" fill="#FFFFFF" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="21" font-weight="700" letter-spacing="0.5">
        1 POR R$ 60  •  2 POR R$ 100
      </text>

      <!-- Subtitle -->
      <text x="64" y="492" fill="#D4D4D8" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="22" font-weight="500">
        Tênis Nike &amp; Adidas · Peça direto no WhatsApp
      </text>

      <!-- Bottom White Pill CTA + Signature -->
      <rect x="64" y="524" width="248" height="50" rx="25" fill="#FFFFFF" />
      <text x="188" y="556" text-anchor="middle" fill="#111111" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="20" font-weight="700">
        Ver Catálogo Online
      </text>

      <text x="336" y="556" fill="#9E9EA0" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="16" font-weight="500">
        @duda.calcadosro
      </text>

      <!-- Subtle gold vertical divider before 2x2 sneaker grid -->
      <rect x="646" y="64" width="2" height="502" fill="#2A2A2C" />
    </svg>
  `);

  const gridLeft = 674;
  const gridTop = 64;
  const gap = 10;

  const outPath = path.join(root, 'public/og-image.jpg');

  await sharp({
    create: {
      width: W,
      height: H,
      channels: 4,
      background: { r: 17, g: 17, b: 17, alpha: 1 }, // #111111 Nike Ink
    },
  })
    .composite([
      { input: svgOverlay, left: 0, top: 0 },
      { input: logoBuf, left: 60, top: 64 },
      { input: tiles[0], left: gridLeft, top: gridTop },
      { input: tiles[1], left: gridLeft + tileSize + gap, top: gridTop },
      { input: tiles[2], left: gridLeft, top: gridTop + tileSize + gap },
      { input: tiles[3], left: gridLeft + tileSize + gap, top: gridTop + tileSize + gap },
    ])
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(outPath);

  const meta = await sharp(outPath).metadata();
  const fs = await import('node:fs');
  const sizeKB = Math.round(fs.statSync(outPath).size / 1024);
  console.log(`Generated ${outPath}: ${meta.width}x${meta.height}, ${sizeKB} KB`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
