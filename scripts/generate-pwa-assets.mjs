// Dev utility: regenerates the PWA icons and Open Graph image from inline
// SVG using sharp. Run manually after changing the logo/branding:
//   node scripts/generate-pwa-assets.mjs
// The generated PNGs are committed under public/, so this is NOT part of
// `npm run build`.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const publicDir = join(process.cwd(), 'public');
const iconsDir = join(publicDir, 'icons');
mkdirSync(iconsDir, { recursive: true });

// Amber spool mark, adapted from public/favicon.svg (32x32 coordinate space).
const SPOOL = `
  <g>
    <path d="M9 9 h14 v2.5 H9 z" fill="url(#grad)" />
    <path d="M9 20.5 h14 v2.5 H9 z" fill="url(#grad)" />
    <rect x="14.5" y="11" width="3" height="10" fill="url(#grad)" opacity="0.4" />
    <path d="M10 12.5 C 13 11, 19 14, 22 12.5" stroke="url(#grad)" stroke-width="1.5" stroke-linecap="round" fill="none" />
    <path d="M10 14.5 C 13 13, 19 16, 22 14.5" stroke="url(#grad)" stroke-width="1.5" stroke-linecap="round" fill="none" />
    <path d="M10 16.5 C 13 15, 19 18, 22 16.5" stroke="url(#grad)" stroke-width="1.5" stroke-linecap="round" fill="none" />
    <path d="M10 18.5 C 13 17, 19 20, 22 18.5" stroke="url(#grad)" stroke-width="1.5" stroke-linecap="round" fill="none" />
    <line x1="7" y1="23" x2="25" y2="5" stroke="#f59e0b" stroke-width="1.2" stroke-dasharray="2 2" opacity="0.8" />
    <line x1="7" y1="5" x2="25" y2="23" stroke="#f59e0b" stroke-width="1.2" stroke-dasharray="2 2" opacity="0.8" />
  </g>`;

function iconSvg({ rounded = true, logoScale = 11.5 } = {}) {
  const size = 512;
  const logo = logoScale * 32;
  const offset = (size - logo) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fbbf24" />
      <stop offset="100%" stop-color="#d97706" />
    </linearGradient>
    <radialGradient id="bg" cx="50%" cy="35%" r="80%">
      <stop offset="0%" stop-color="#293548" />
      <stop offset="100%" stop-color="#151b26" />
    </radialGradient>
  </defs>
  <rect width="${size}" height="${size}" ${rounded ? 'rx="112"' : ''} fill="url(#bg)" />
  <g transform="translate(${offset} ${offset}) scale(${logoScale})">${SPOOL}</g>
</svg>`;
}

function ogSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fbbf24" />
      <stop offset="100%" stop-color="#d97706" />
    </linearGradient>
    <radialGradient id="bg" cx="18%" cy="30%" r="90%">
      <stop offset="0%" stop-color="#253246" />
      <stop offset="100%" stop-color="#0f1117" />
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)" />
  <rect x="0" y="0" width="18" height="630" fill="url(#grad)" />
  <g transform="translate(96 195) scale(7.5)">${SPOOL}</g>
  <text x="400" y="270" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="104" font-weight="700" fill="#ffffff">TexCalc</text>
  <text x="404" y="342" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="40" font-weight="600" fill="#fbbf24">71 Textile Engineering Calculators</text>
  <text x="404" y="406" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="24" fill="#cbd5e1">Spinning • Weaving • Knitting • Dyeing • Garments • Quality</text>
  <rect x="404" y="456" width="356" height="56" rx="28" fill="#f59e0b1f" stroke="#f59e0b66" />
  <text x="430" y="493" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="25" font-weight="600" fill="#fbbf24">Offline PWA • Bangla &amp; English</text>
  <text x="96" y="574" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="25" fill="#94a3b8">tex-calc.vercel.app</text>
</svg>`;
}

const outputs = [
  ['icons/icon-192.png', iconSvg(), 192],
  ['icons/icon-512.png', iconSvg(), 512],
  ['icons/icon-maskable-512.png', iconSvg({ rounded: false, logoScale: 10 }), 512],
  ['icons/apple-touch-icon.png', iconSvg({ rounded: false, logoScale: 11 }), 180],
  ['og-image.png', ogSvg(), 1200],
];

for (const [rel, svg, width] of outputs) {
  const outPath = join(publicDir, rel);
  const png = await sharp(Buffer.from(svg), { density: 300 })
    .resize({ width })
    .png({ compressionLevel: 9 })
    .toBuffer();
  writeFileSync(outPath, png);
  console.log(`[pwa-assets] wrote public/${rel} (${png.length} bytes)`);
}
