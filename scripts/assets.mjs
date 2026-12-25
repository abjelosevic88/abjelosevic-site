// Generates the static share image and PNG icons into public/.
// Run with `pnpm assets` after changing the portrait, name or title.
import sharp from 'sharp';
import { mkdir, readFile } from 'node:fs/promises';

const [first, last] = ['Aleksandar', 'Bjelošević'];
const title = 'Senior Software Engineer · Technology Lead';
const line = 'LLM systems · Go · React · self-hosted';
const domain = 'abjelosevic.com';

await mkdir('public', { recursive: true });

// --- Open Graph image, 1200x630, in the site's terminal look -----------------
const portrait = await sharp('src/assets/avatar.jpg')
  .resize(326, 326, { fit: 'cover' })
  .grayscale()
  .linear(1.1, -10)
  .png()
  .toBuffer();

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M32 0H0V32" fill="none" stroke="#1e2c1e" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="#0a0e0a"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <rect x="1" y="1" width="1198" height="628" fill="none" stroke="#2f452f" stroke-width="2"/>
  <g font-family="DejaVu Sans Mono, Liberation Mono, Menlo, monospace">
    <text x="80" y="140" font-size="22" fill="#4ade80">$ whoami</text>
    <text x="80" y="225" font-size="56" font-weight="bold" fill="#d7e4d0">${esc(first)}</text>
    <text x="80" y="290" font-size="56" font-weight="bold" fill="#d7e4d0">${esc(last)}<tspan fill="#4ade80">_</tspan></text>
    <text x="80" y="352" font-size="24" font-weight="bold" fill="#86efac">${esc(title)}</text>
    <text x="80" y="400" font-size="21" fill="#8fa58a">${esc(line)}</text>
    <text x="80" y="545" font-size="22" fill="#7a9074">${domain}</text>
  </g>
  <rect x="790" y="150" width="330" height="330" fill="#4ade80"/>
</svg>`;

await sharp(Buffer.from(svg))
  .composite([{ input: portrait, left: 792, top: 152 }])
  .png({ compressionLevel: 9 })
  .toFile('public/og.png');

// --- Open Graph image for /kvm-stack/ (1200x630) -----------------------------
const kvmSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <pattern id="grid2" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M32 0H0V32" fill="none" stroke="#1e2c1e" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1200" height="630" fill="#0a0e0a"/>
  <rect width="1200" height="630" fill="url(#grid2)"/>
  <rect x="1" y="1" width="1198" height="628" fill="none" stroke="#2f452f" stroke-width="2"/>
  <g font-family="DejaVu Sans Mono, Liberation Mono, Menlo, monospace">
    <text x="80" y="116" font-size="22" fill="#4ade80">$ cat /kvm-stack · architecture write-up</text>
    <text x="80" y="196" font-size="48" font-weight="bold" fill="#d7e4d0">One Raspberry Pi,</text>
    <text x="80" y="254" font-size="48" font-weight="bold" fill="#d7e4d0">Three Remote Interfaces<tspan fill="#4ade80">_</tspan></text>
    <text x="80" y="314" font-size="22" fill="#86efac">Zero-Copy V4L2 KVM · Terminal-over-HDMI · Pocket AI Bridge</text>

    <rect x="80" y="366" width="242" height="96" fill="#0e140e" stroke="#2f452f" stroke-width="1.5"/>
    <text x="102" y="408" font-size="30" font-weight="bold" fill="#4ade80">1080p50</text>
    <text x="102" y="440" font-size="16" fill="#8fa58a">V4L2 DMABUF + WebRTC</text>

    <rect x="342" y="366" width="242" height="96" fill="#0e140e" stroke="#2f452f" stroke-width="1.5"/>
    <text x="364" y="408" font-size="30" font-weight="bold" fill="#4ade80">~16 ms</text>
    <text x="364" y="440" font-size="16" fill="#8fa58a">Terminal OCR (0 err)</text>

    <rect x="604" y="366" width="242" height="96" fill="#0e140e" stroke="#2f452f" stroke-width="1.5"/>
    <text x="626" y="408" font-size="30" font-weight="bold" fill="#4ade80">~17% CPU</text>
    <text x="626" y="440" font-size="16" fill="#8fa58a">0% when tab hidden</text>

    <rect x="866" y="366" width="254" height="96" fill="#0e140e" stroke="#2f452f" stroke-width="1.5"/>
    <text x="888" y="408" font-size="30" font-weight="bold" fill="#facc15">0 software</text>
    <text x="888" y="440" font-size="16" fill="#8fa58a">installed on target</text>

    <text x="80" y="555" font-size="22" fill="#7a9074">${domain}/kvm-stack</text>
    <text x="1120" y="555" font-size="20" text-anchor="end" fill="#8fa58a">${esc(first)} ${esc(last)}</text>
  </g>
</svg>`;

await sharp(Buffer.from(kvmSvg))
  .png({ compressionLevel: 9 })
  .toFile('public/og-kvm-stack.png');

// --- PNG icons from the SVG favicon ------------------------------------------
const favicon = await readFile('public/favicon.svg');
for (const [file, size] of [
  ['favicon-32.png', 32],
  ['apple-touch-icon.png', 180],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
]) {
  await sharp(favicon, { density: 384 }).resize(size, size).png().toFile(`public/${file}`);
}

console.log('wrote public/og.png, public/og-kvm-stack.png, and icons');
