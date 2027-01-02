// Post-build step (runs before generate-sw.mjs): Next's static export writes
// the per-segment RSC payload files inside nested `__next.*` folders, e.g.
//   calc/sp-count/__next.calc/$d$id/__PAGE__.txt
// while the client router prefetches them using a flattened dot form:
//   calc/sp-count/__next.calc.$d$id.__PAGE__.txt
// Simple static hosts (and Capacitor) do not rewrite one into the other, so
// the prefetch 404s. Copy every nested payload to its dot-form sibling; the
// originals stay in place for hosts that do resolve directory paths.

import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';

const outDir = join(process.cwd(), 'out');
if (!existsSync(outDir)) {
  console.error('[fix-rsc-paths] out/ not found — run next build first.');
  process.exit(1);
}

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

let copied = 0;
for (const full of walk(outDir)) {
  const rel = relative(outDir, full);
  const parts = rel.split(sep);
  const idx = parts.findIndex((p) => p.startsWith('__next.') && p !== '__next._tree.txt');
  if (idx === -1 || idx === parts.length - 1) continue;

  const routeDir = parts.slice(0, idx).join(sep);
  const flatName = parts.slice(idx).join('.');
  const target = join(outDir, routeDir, flatName);
  if (target === full || existsSync(target)) continue;

  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(full, target);
  copied += 1;
}

console.log(`[fix-rsc-paths] wrote ${copied} flattened RSC payload copies`);
