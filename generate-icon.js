const sharp = require('sharp');

const SIZE = 1024;
const HALF = SIZE / 2;

// Create SVG icon - Option 3 style: bordered cream with gold accents, emojis replaced with shapes
const svg = `
<svg width="${SIZE}" height="${SIZE}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#fffdf5"/>
      <stop offset="100%" style="stop-color:#f7ecd5"/>
    </linearGradient>
    <linearGradient id="goldBar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#d4a843"/>
      <stop offset="50%" style="stop-color:#f0d078"/>
      <stop offset="100%" style="stop-color:#d4a843"/>
    </linearGradient>
    <linearGradient id="goldText" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#b8860b"/>
      <stop offset="100%" style="stop-color:#8b6914"/>
    </linearGradient>
    <linearGradient id="diamond" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#a8e4ff"/>
      <stop offset="100%" style="stop-color:#5ba8d0"/>
    </linearGradient>
    <linearGradient id="goldCircle" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#f0d078"/>
      <stop offset="100%" style="stop-color:#b8860b"/>
    </linearGradient>
    <linearGradient id="ring" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#d4a843"/>
      <stop offset="100%" style="stop-color:#a67c20"/>
    </linearGradient>
    <filter id="shadow">
      <feDropShadow dx="0" dy="4" stdDeviation="8" flood-opacity="0.15"/>
    </filter>
    <filter id="glow">
      <feDropShadow dx="0" dy="2" stdDeviation="6" flood-color="#d4a843" flood-opacity="0.4"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="${SIZE}" height="${SIZE}" rx="220" ry="220" fill="url(#bg)"/>

  <!-- Border -->
  <rect x="8" y="8" width="${SIZE - 16}" height="${SIZE - 16}" rx="216" ry="216" fill="none" stroke="#d4a843" stroke-width="6"/>

  <!-- Top gold bar -->
  <rect x="0" y="0" width="${SIZE}" height="16" rx="220" fill="url(#goldBar)"/>

  <!-- Bottom gold bar -->
  <rect x="0" y="${SIZE - 16}" width="${SIZE}" height="16" rx="220" fill="url(#goldBar)"/>

  <!-- Gold coin/medal (left) -->
  <circle cx="260" cy="280" r="85" fill="url(#goldCircle)" filter="url(#shadow)"/>
  <circle cx="260" cy="280" r="70" fill="none" stroke="#a67c20" stroke-width="3"/>
  <circle cx="260" cy="280" r="58" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
  <text x="260" y="295" text-anchor="middle" font-family="Georgia, serif" font-size="72" font-weight="bold" fill="#8b6914">₹</text>

  <!-- Diamond shape (center) -->
  <g transform="translate(${HALF}, 250)" filter="url(#shadow)">
    <!-- Top part -->
    <polygon points="0,-70 55,-15 -55,-15" fill="#a8e4ff"/>
    <!-- Bottom part -->
    <polygon points="-55,-15 55,-15 0,55" fill="#7cc8e8"/>
    <!-- Shine -->
    <line x1="-20" y1="-15" x2="0" y2="55" stroke="rgba(255,255,255,0.5)" stroke-width="3"/>
    <line x1="15" y1="-15" x2="0" y2="55" stroke="rgba(255,255,255,0.25)" stroke-width="2"/>
  </g>

  <!-- Ring shape (right) -->
  <g transform="translate(764, 280)" filter="url(#shadow)">
    <circle cx="0" cy="0" r="75" fill="none" stroke="url(#ring)" stroke-width="18"/>
    <circle cx="0" cy="0" r="75" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="6"/>
    <!-- Small gem on ring -->
    <circle cx="0" cy="-75" r="18" fill="#a8e4ff"/>
    <circle cx="0" cy="-75" r="12" fill="#c8f0ff"/>
  </g>

  <!-- Divider line -->
  <line x1="300" y1="420" x2="724" y2="420" stroke="#d4a843" stroke-width="3" opacity="0.6"/>

  <!-- Main text: "Jewellery" -->
  <text x="${HALF}" y="560" text-anchor="middle" font-family="Georgia, serif" font-size="120" font-weight="800" fill="url(#goldText)" filter="url(#glow)">Jewellery</text>

  <!-- Sub text: "PRICE" -->
  <text x="${HALF}" y="670" text-anchor="middle" font-family="Georgia, serif" font-size="80" font-weight="700" fill="#b8860b" letter-spacing="20">PRICE</text>

  <!-- Bottom text -->
  <text x="${HALF}" y="780" text-anchor="middle" font-family="Arial, sans-serif" font-size="42" fill="#a89880" letter-spacing="8">CALCULATOR</text>

  <!-- Decorative dots -->
  <circle cx="380" cy="830" r="6" fill="#d4a843" opacity="0.4"/>
  <circle cx="${HALF}" cy="830" r="6" fill="#d4a843" opacity="0.6"/>
  <circle cx="644" cy="830" r="6" fill="#d4a843" opacity="0.4"/>

</svg>
`;

async function generateIcons() {
  const svgBuffer = Buffer.from(svg);

  // 1024x1024 icon (Expo main icon)
  await sharp(svgBuffer)
    .resize(1024, 1024)
    .png()
    .toFile('assets/icon.png');
  console.log('Created assets/icon.png (1024x1024)');

  // Adaptive icon foreground (same for now)
  await sharp(svgBuffer)
    .resize(1024, 1024)
    .png()
    .toFile('assets/adaptive-icon.png');
  console.log('Created assets/adaptive-icon.png (1024x1024)');

  // 512x512 for Play Store
  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile('assets/playstore-icon.png');
  console.log('Created assets/playstore-icon.png (512x512)');

  // Splash icon
  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile('assets/splash-icon.png');
  console.log('Created assets/splash-icon.png (512x512)');

  console.log('\nAll icons generated!');
}

generateIcons().catch(console.error);
