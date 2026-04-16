const sharp = require('sharp');

const W = 1080;
const H = 1920;

function createScreenshot(title, subtitle, features, accentColor, num) {
  const svg = `
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg${num}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#faf6f0"/>
      <stop offset="100%" style="stop-color:#f0e4d0"/>
    </linearGradient>
    <linearGradient id="accent${num}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${accentColor}"/>
      <stop offset="100%" style="stop-color:#8b6914"/>
    </linearGradient>
    <filter id="cardShadow${num}">
      <feDropShadow dx="0" dy="8" stdDeviation="20" flood-opacity="0.1"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="${W}" height="${H}" fill="url(#bg${num})"/>

  <!-- Top accent bar -->
  <rect x="0" y="0" width="${W}" height="8" fill="url(#accent${num})"/>

  <!-- Title -->
  <text x="${W/2}" y="200" text-anchor="middle" font-family="Georgia, serif" font-size="72" font-weight="800" fill="#8b6914">${title}</text>

  <!-- Subtitle -->
  <text x="${W/2}" y="280" text-anchor="middle" font-family="Arial, sans-serif" font-size="36" fill="#a89880">${subtitle}</text>

  <!-- Phone mockup frame -->
  <rect x="140" y="360" width="800" height="1300" rx="40" ry="40" fill="#2c1810" filter="url(#cardShadow${num})"/>
  <rect x="155" y="375" width="770" height="1270" rx="32" ry="32" fill="#faf6f0"/>

  <!-- App header in phone -->
  <text x="${W/2}" y="460" text-anchor="middle" font-size="28" fill="#a89880">💎</text>
  <text x="${W/2}" y="500" text-anchor="middle" font-family="Georgia, serif" font-size="32" font-weight="700" fill="#8b6914">Jewellery Calculator</text>

  <!-- Tab buttons -->
  <rect x="195" y="530" width="355" height="50" rx="12" fill="${num <= 2 ? accentColor : '#ffffff'}" stroke="${accentColor}" stroke-width="2"/>
  <text x="372" y="562" text-anchor="middle" font-family="Arial" font-size="18" font-weight="600" fill="${num <= 2 ? '#ffffff' : '#6b5744'}">💰 Price Calculator</text>

  <rect x="565" y="530" width="355" height="50" rx="12" fill="${num > 2 ? '#c0c0c0' : '#ffffff'}" stroke="#e0d5c7" stroke-width="2"/>
  <text x="742" y="562" text-anchor="middle" font-family="Arial" font-size="18" font-weight="600" fill="${num > 2 ? '#ffffff' : '#6b5744'}">🔄 Exchange Value</text>

  <!-- Calculator card -->
  <rect x="195" y="600" width="690" height="920" rx="20" fill="#ffffff" stroke="#e8dfd4" stroke-width="1"/>

  <!-- Gold/Silver toggle -->
  <rect x="225" y="630" width="315" height="50" rx="12" fill="${accentColor}"/>
  <text x="382" y="662" text-anchor="middle" font-family="Arial" font-size="18" font-weight="700" fill="#ffffff">🥇 Gold</text>
  <rect x="555" y="630" width="300" height="50" rx="12" fill="#f5efe6" stroke="#e0d5c7" stroke-width="1"/>
  <text x="705" y="662" text-anchor="middle" font-family="Arial" font-size="18" font-weight="600" fill="#6b5744">🥈 Silver</text>

  <!-- Input fields -->
  <text x="225" y="725" font-family="Arial" font-size="16" font-weight="600" fill="#6b5744" letter-spacing="1">NET WEIGHT</text>
  <rect x="225" y="740" width="630" height="55" rx="12" fill="#f5efe6" stroke="#e0d5c7" stroke-width="1"/>
  <text x="245" y="775" font-family="Arial" font-size="22" font-weight="600" fill="#2c1810">${num === 1 ? '15.5' : num === 2 ? '8.2' : '22'}</text>
  <text x="825" y="775" text-anchor="end" font-family="Arial" font-size="14" fill="#a89880">grams</text>

  <text x="225" y="835" font-family="Arial" font-size="16" font-weight="600" fill="#6b5744" letter-spacing="1">TODAY'S GOLD RATE</text>
  <rect x="225" y="850" width="630" height="55" rx="12" fill="#f5efe6" stroke="#e0d5c7" stroke-width="1"/>
  <text x="245" y="885" font-family="Arial" font-size="22" font-weight="600" fill="#2c1810">${num === 1 ? '7,250' : num === 2 ? '7,250' : '7,250'}</text>
  <text x="825" y="885" text-anchor="end" font-family="Arial" font-size="14" fill="#a89880">₹/gram</text>

  ${num <= 2 ? `
  <text x="225" y="945" font-family="Arial" font-size="16" font-weight="600" fill="#6b5744" letter-spacing="1">MAKING CHARGES</text>
  <rect x="225" y="960" width="300" height="40" rx="8" fill="#faf3e5" stroke="${accentColor}" stroke-width="1"/>
  <text x="375" y="987" text-anchor="middle" font-family="Arial" font-size="15" font-weight="600" fill="${accentColor}">% Percentage</text>
  <rect x="540" y="960" width="315" height="40" rx="8" fill="#f5efe6" stroke="#e0d5c7" stroke-width="1"/>
  <text x="697" y="987" text-anchor="middle" font-family="Arial" font-size="15" font-weight="600" fill="#a89880">₹ Per Gram</text>
  <rect x="225" y="1010" width="630" height="55" rx="12" fill="#f5efe6" stroke="#e0d5c7" stroke-width="1"/>
  <text x="245" y="1045" font-family="Arial" font-size="22" font-weight="600" fill="#2c1810">${num === 1 ? '12' : '500'}</text>
  <text x="825" y="1045" text-anchor="end" font-family="Arial" font-size="14" fill="#a89880">${num === 1 ? '%' : '₹/g'}</text>
  ` : ''}

  <!-- Results section -->
  <rect x="225" y="${num <= 2 ? 1090 : 940}" width="630" height="${num <= 2 ? 390 : 300}" rx="16" fill="#f5efe6" stroke="${accentColor}40" stroke-width="1"/>
  <text x="255" y="${num <= 2 ? 1125 : 975}" font-family="Arial" font-size="18" font-weight="700" fill="${accentColor}" letter-spacing="1">${num <= 2 ? 'PRICE BREAKDOWN' : 'EXCHANGE VALUE'}</text>

  ${num === 1 ? `
  <text x="255" y="1170" font-family="Arial" font-size="16" fill="#6b5744">Gold Value (15.5g × ₹7,250)</text>
  <text x="825" y="1170" text-anchor="end" font-family="Arial" font-size="18" font-weight="700" fill="#2c1810">₹ 1,12,375.00</text>

  <text x="255" y="1210" font-family="Arial" font-size="16" fill="#6b5744">Making Charges (12%)</text>
  <text x="825" y="1210" text-anchor="end" font-family="Arial" font-size="18" font-weight="700" fill="#2c1810">₹ 13,485.00</text>

  <line x1="255" y1="1230" x2="825" y2="1230" stroke="#e0d5c7" stroke-width="1"/>

  <text x="255" y="1265" font-family="Arial" font-size="16" fill="#6b5744">Subtotal</text>
  <text x="825" y="1265" text-anchor="end" font-family="Arial" font-size="18" font-weight="700" fill="#2c1810">₹ 1,25,860.00</text>

  <text x="255" y="1305" font-family="Arial" font-size="16" fill="#6b5744">GST @ 3%</text>
  <text x="825" y="1305" text-anchor="end" font-family="Arial" font-size="18" font-weight="700" fill="#c75000">₹ 3,775.80</text>

  <line x1="255" y1="1330" x2="825" y2="1330" stroke="#e0d5c7" stroke-width="1"/>

  <rect x="245" y="1345" width="600" height="55" rx="10" fill="#f0e8d8"/>
  <text x="265" y="1380" font-family="Arial" font-size="18" font-weight="700" fill="#2c1810">Total Price</text>
  <text x="825" y="1382" text-anchor="end" font-family="Georgia, serif" font-size="28" font-weight="800" fill="${accentColor}">₹ 1,29,635.80</text>
  ` : num === 2 ? `
  <text x="255" y="1170" font-family="Arial" font-size="16" fill="#6b5744">Gold Value (8.2g × ₹7,250)</text>
  <text x="825" y="1170" text-anchor="end" font-family="Arial" font-size="18" font-weight="700" fill="#2c1810">₹ 59,450.00</text>

  <text x="255" y="1210" font-family="Arial" font-size="16" fill="#6b5744">Making Charges (₹500/g)</text>
  <text x="825" y="1210" text-anchor="end" font-family="Arial" font-size="18" font-weight="700" fill="#2c1810">₹ 4,100.00</text>

  <line x1="255" y1="1230" x2="825" y2="1230" stroke="#e0d5c7" stroke-width="1"/>

  <text x="255" y="1265" font-family="Arial" font-size="16" fill="#6b5744">Subtotal</text>
  <text x="825" y="1265" text-anchor="end" font-family="Arial" font-size="18" font-weight="700" fill="#2c1810">₹ 63,550.00</text>

  <text x="255" y="1305" font-family="Arial" font-size="16" fill="#6b5744">GST @ 3%</text>
  <text x="825" y="1305" text-anchor="end" font-family="Arial" font-size="18" font-weight="700" fill="#c75000">₹ 1,906.50</text>

  <line x1="255" y1="1330" x2="825" y2="1330" stroke="#e0d5c7" stroke-width="1"/>

  <rect x="245" y="1345" width="600" height="55" rx="10" fill="#f0e8d8"/>
  <text x="265" y="1380" font-family="Arial" font-size="18" font-weight="700" fill="#2c1810">Total Price</text>
  <text x="825" y="1382" text-anchor="end" font-family="Georgia, serif" font-size="28" font-weight="800" fill="${accentColor}">₹ 65,456.50</text>
  ` : `
  <text x="255" y="1020" font-family="Arial" font-size="16" fill="#6b5744">Gold Weight</text>
  <text x="825" y="1020" text-anchor="end" font-family="Arial" font-size="18" font-weight="700" fill="#2c1810">22 grams</text>

  <text x="255" y="1060" font-family="Arial" font-size="16" fill="#6b5744">Rate per Gram</text>
  <text x="825" y="1060" text-anchor="end" font-family="Arial" font-size="18" font-weight="700" fill="#2c1810">₹ 7,250</text>

  <line x1="255" y1="1085" x2="825" y2="1085" stroke="#e0d5c7" stroke-width="1"/>

  <rect x="245" y="1100" width="600" height="55" rx="10" fill="#f0e8d8"/>
  <text x="265" y="1135" font-family="Arial" font-size="18" font-weight="700" fill="#2c1810">Exchange Value</text>
  <text x="825" y="1137" text-anchor="end" font-family="Georgia, serif" font-size="28" font-weight="800" fill="#c0c0c0">₹ 1,59,500.00</text>
  `}

  <!-- Bottom feature text -->
  <text x="${W/2}" y="${H - 120}" text-anchor="middle" font-family="Arial, sans-serif" font-size="32" font-weight="700" fill="#8b6914">${features[0]}</text>
  <text x="${W/2}" y="${H - 70}" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" fill="#a89880">${features[1]}</text>

</svg>`;
  return svg;
}

async function generateAll() {
  const screenshots = [
    {
      title: 'Gold Price Calculator',
      subtitle: 'Instant jewellery price with GST',
      features: ['Making Charges in % or ₹/gram', 'Automatic 3% GST included'],
      accent: '#b8860b',
      num: 1,
    },
    {
      title: 'Per Gram Making',
      subtitle: 'Flexible making charge options',
      features: ['Works for Gold and Silver', 'Complete price breakdown'],
      accent: '#b8860b',
      num: 2,
    },
    {
      title: 'Exchange Calculator',
      subtitle: 'Know your old jewellery value',
      features: ['No making charges on exchange', '100% Free, Works Offline'],
      accent: '#7a7a7a',
      num: 3,
    },
  ];

  for (const s of screenshots) {
    const svg = createScreenshot(s.title, s.subtitle, s.features, s.accent, s.num);
    await sharp(Buffer.from(svg))
      .resize(1080, 1920)
      .png()
      .toFile(`assets/screenshot-${s.num}.png`);
    console.log(`Created screenshot-${s.num}.png`);
  }

  // Feature graphic (1024x500) for Play Store
  const featureGraphic = `
<svg width="1024" height="500" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="fbg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#faf6f0"/>
      <stop offset="100%" style="stop-color:#f0e4d0"/>
    </linearGradient>
    <linearGradient id="fgold" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#d4a843"/>
      <stop offset="100%" style="stop-color:#8b6914"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="500" fill="url(#fbg)"/>
  <rect x="0" y="0" width="1024" height="6" fill="url(#fgold)"/>
  <rect x="0" y="494" width="1024" height="6" fill="url(#fgold)"/>

  <!-- Left: Icon elements -->
  <circle cx="200" cy="200" r="60" fill="#d4a843" opacity="0.15"/>
  <circle cx="140" cy="320" r="40" fill="#a8e4ff" opacity="0.15"/>
  <circle cx="280" cy="350" r="50" fill="#d4a843" opacity="0.1"/>

  <!-- Center text -->
  <text x="512" y="180" text-anchor="middle" font-family="Georgia, serif" font-size="64" font-weight="800" fill="#8b6914">Jewellery Price</text>
  <text x="512" y="260" text-anchor="middle" font-family="Georgia, serif" font-size="64" font-weight="800" fill="#8b6914">Calculator</text>

  <line x1="380" y1="290" x2="644" y2="290" stroke="#d4a843" stroke-width="2" opacity="0.5"/>

  <text x="512" y="340" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" fill="#6b5744">Gold &amp; Silver • Making Charges • 3% GST</text>
  <text x="512" y="390" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" fill="#a89880">Exchange Value Calculator Included</text>

  <!-- Right decorative -->
  <circle cx="824" cy="180" r="45" fill="#d4a843" opacity="0.15"/>
  <circle cx="900" cy="320" r="55" fill="#a8e4ff" opacity="0.1"/>

  <!-- Rupee symbols -->
  <text x="120" y="220" font-family="Georgia" font-size="48" fill="#d4a843" opacity="0.2">₹</text>
  <text x="860" y="200" font-family="Georgia" font-size="40" fill="#d4a843" opacity="0.2">₹</text>
  <text x="80" y="400" font-family="Georgia" font-size="36" fill="#d4a843" opacity="0.15">₹</text>
  <text x="920" y="380" font-family="Georgia" font-size="44" fill="#d4a843" opacity="0.15">₹</text>

  <!-- Bottom tagline -->
  <text x="512" y="450" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" fill="#a89880" letter-spacing="4">FREE • OFFLINE • NO SIGN UP</text>
</svg>`;

  await sharp(Buffer.from(featureGraphic))
    .resize(1024, 500)
    .png()
    .toFile('assets/feature-graphic.png');
  console.log('Created feature-graphic.png');

  console.log('\nAll screenshots and graphics generated!');
}

generateAll().catch(console.error);
