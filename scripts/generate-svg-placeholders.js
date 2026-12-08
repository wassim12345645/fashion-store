const fs = require('fs')
const path = require('path')

const productsDir = path.join(__dirname, '..', 'public', 'images', 'products')

// Product data with colors for placeholder generation
const products = [
  { id: 'evening-gown-001', name: 'Evening Gown', nameAr: 'فستان سهرة', nameFr: 'Robe de soirée', color: '#1a1a2e', accent: '#e8b4b8' },
  { id: 'silk-blouse-002', name: 'Silk Blouse', nameAr: 'بلوزة حرير', nameFr: 'Blouse en soie', color: '#f5f0e8', accent: '#d4a574', textColor: '#2c3e50' },
  { id: 'wool-coat-003', name: 'Wool Coat', nameAr: 'معطف صوف', nameFr: 'Manteau en laine', color: '#2c3e50', accent: '#b8860b' },
  { id: 'leather-jacket-004', name: 'Leather Jacket', nameAr: 'جاكيت جلد', nameFr: 'Veste en cuir', color: '#1c1c1c', accent: '#c0392b' },
  { id: 'summer-dress-005', name: 'Summer Dress', nameAr: 'فستان صيفي', nameFr: 'Robe d\'été', color: '#fff8f0', accent: '#ff6b6b', textColor: '#2c3e50' },
  { id: 'cashmere-sweater-006', name: 'Cashmere Sweater', nameAr: 'سويتر كشمير', nameFr: 'Pull en cachemire', color: '#f0e6e0', accent: '#8b7355', textColor: '#2c3e50' },
  { id: 'tailored-suit-007', name: 'Tailored Suit', nameAr: 'بدلة مصممة', nameFr: 'Costume sur mesure', color: '#0d1b2a', accent: '#f4d58d' },
  { id: 'denim-jeans-008', name: 'Denim Jeans', nameAr: 'جينز دنيم', nameFr: 'Jean en denim', color: '#1e3a5f', accent: '#f0e6e0' },
  { id: 'linen-shirt-009', name: 'Linen Shirt', nameAr: 'قميص كتان', nameFr: 'Chemise en lin', color: '#faf6f0', accent: '#8fbc8f', textColor: '#2c3e50' },
  { id: 'velvet-dress-010', name: 'Velvet Dress', nameAr: 'فستان مخمل', nameFr: 'Robe en velours', color: '#2d1b3d', accent: '#daa520' },
  { id: 'trench-coat-011', name: 'Trench Coat', nameAr: 'معطف ترنش', nameFr: 'Trench-coat', color: '#3d403b', accent: '#d4a574' },
  { id: 'chiffon-blouse-012', name: 'Chiffon Blouse', nameAr: 'بلوزة شيفون', nameFr: 'Blouse en mousseline', color: '#fdf6f0', accent: '#ffb6c1', textColor: '#2c3e50' },
  { id: 'knit-cardigan-013', name: 'Knit Cardigan', nameAr: 'كارديجان محاك', nameFr: 'Cardigan tricoté', color: '#ebe4d8', accent: '#8b7355', textColor: '#2c3e50' },
  { id: 'pleated-skirt-014', name: 'Pleated Skirt', nameAr: 'تنورة مطوية', nameFr: 'Jupe plissée', color: '#1a1a2e', accent: '#e8b4b8' },
  { id: 'polo-shirt-015', name: 'Polo Shirt', nameAr: 'قميص بولو', nameFr: 'Polo', color: '#f0f4f8', accent: '#2c3e50', textColor: '#2c3e50' },
  { id: 'maxi-dress-016', name: 'Maxi Dress', nameAr: 'فستان طويل', nameFr: 'Robe maxi', color: '#fff0f5', accent: '#c71585', textColor: '#2c3e50' },
  { id: 'bomber-jacket-017', name: 'Bomber Jacket', nameAr: 'جاكيت بومبر', nameFr: 'Veste bomber', color: '#2c1810', accent: '#daa520' },
  { id: 'turtleneck-018', name: 'Turtleneck', nameAr: 'ياقة عالية', nameFr: 'Col roulé', color: '#1a1a2e', accent: '#f5f0e8' },
  { id: 'culottes-019', name: 'Culottes', nameAr: 'كولوت', nameFr: 'Pantalon culotte', color: '#2c3e50', accent: '#f4d58d' },
  { id: 'hoodie-020', name: 'Premium Hoodie', nameAr: 'هودي فاخر', nameFr: 'Hoodie premium', color: '#1c1c1c', accent: '#8fbc8f' },
  { id: 'blazer-021', name: 'Structured Blazer', nameAr: 'بليزر منظم', nameFr: 'Blazer structuré', color: '#0d1b2a', accent: '#b8860b' },
  { id: 'slip-dress-022', name: 'Slip Dress', nameAr: 'فستان حرير', nameFr: 'Robe fluide', color: '#fdf6f0', accent: '#daa520', textColor: '#2c3e50' },
  { id: 'chino-pants-023', name: 'Chino Pants', nameAr: 'بنطال تشينو', nameFr: 'Pantalon chino', color: '#ebe4d8', accent: '#2c3e50', textColor: '#2c3e50' },
  { id: 'henley-shirt-024', name: 'Henley Shirt', nameAr: 'قميص هينلي', nameFr: 'Chemise henley', color: '#f5f0e8', accent: '#8b7355', textColor: '#2c3e50' },
  { id: 'wrap-dress-025', name: 'Wrap Dress', nameAr: 'فستان لف', nameFr: 'Robe portefeuille', color: '#fff8f0', accent: '#c71585', textColor: '#2c3e50' },
  { id: 'field-jacket-026', name: 'Field Jacket', nameAr: 'جاكيت ميداني', nameFr: 'Veste de campagne', color: '#3d403b', accent: '#d4a574' },
  { id: 'tank-top-027', name: 'Silk Tank Top', nameAr: 'توب حرير', nameFr: 'Débardeur en soie', color: '#fdf6f0', accent: '#ffb6c1', textColor: '#2c3e50' },
  { id: 'sweater-vest-028', name: 'Sweater Vest', nameAr: 'سترة صوف', nameFr: 'Gilet en maille', color: '#ebe4d8', accent: '#8b7355', textColor: '#2c3e50' },
  { id: 'midi-skirt-029', name: 'Midi Skirt', nameAr: 'تنورة متوسطة', nameFr: 'Jupe midi', color: '#1a1a2e', accent: '#e8b4b8' },
  { id: 'oxford-shirt-030', name: 'Oxford Shirt', nameAr: 'قميص أوكسفورد', nameFr: 'Chemise Oxford', color: '#f0f4f8', accent: '#2c3e50', textColor: '#2c3e50' },
  { id: 'kimono-robe-031', name: 'Kimono Robe', nameAr: 'روب كيمونو', nameFr: 'Robe kimono', color: '#2d1b3d', accent: '#daa520' },
  { id: 'peacoat-032', name: 'Peacoat', nameAr: 'معطف بيكوت', nameFr: 'Caban', color: '#0d1b2a', accent: '#f4d58d' },
  { id: 'sundress-033', name: 'Sundress', nameAr: 'فستان شمسي', nameFr: 'Robe d\'été légère', color: '#fff8f0', accent: '#ff6b6b', textColor: '#2c3e50' },
  { id: 'track-jacket-034', name: 'Track Jacket', nameAr: 'جاكيت رياضي', nameFr: 'Veste de survêtement', color: '#1c1c1c', accent: '#8fbc8f' },
  { id: 'camisole-035', name: 'Lace Camisole', nameAr: 'كاميسول دانتيل', nameFr: 'Camisole en dentelle', color: '#fdf6f0', accent: '#daa520', textColor: '#2c3e50' },
  { id: 'trousers-036', name: 'Tailored Trousers', nameAr: 'بنطال مصمم', nameFr: 'Pantalon tailleur', color: '#1a1a2e', accent: '#b8860b' },
  { id: 'rugby-shirt-037', name: 'Rugby Shirt', nameAr: 'قميص رغبي', nameFr: 'Chemise rugby', color: '#f0f4f8', accent: '#c0392b', textColor: '#2c3e50' },
  { id: 'shirt-dress-038', name: 'Shirt Dress', nameAr: 'فستان قميص', nameFr: 'Robe chemise', color: '#fff0f5', accent: '#2c3e50', textColor: '#2c3e50' },
  { id: 'parka-039', name: 'Park Coat', nameAr: 'معطف باركا', nameFr: 'Parka', color: '#3d403b', accent: '#d4a574' },
  { id: 'bodysuit-040', name: 'Ribbed Bodysuit', nameAr: 'بودي سوت مضلع', nameFr: 'Body côtelé', color: '#1a1a2e', accent: '#f5f0e8' },
  { id: 'joggers-041', name: 'Luxe Joggers', nameAr: 'جوغر فاخر', nameFr: 'Jogging luxe', color: '#1c1c1c', accent: '#8fbc8f' },
  { id: 'button-down-042', name: 'Button-Down Shirt', nameAr: 'قميص بأزرار', nameFr: 'Chemise boutonnée', color: '#f0f4f8', accent: '#8b7355', textColor: '#2c3e50' },
  { id: 'fit-flare-043', name: 'Fit & Flare Dress', nameAr: 'فستان ضيق وموسع', nameFr: 'Robe évasée', color: '#fff8f0', accent: '#c71585', textColor: '#2c3e50' },
  { id: 'leather-skirt-044', name: 'Leather Skirt', nameAr: 'تنورة جلد', nameFr: 'Jupe en cuir', color: '#1c1c1c', accent: '#c0392b' },
  { id: 'cable-knit-045', name: 'Cable Knit Sweater', nameAr: 'سويتر كابل', nameFr: 'Pull torsadé', color: '#ebe4d8', accent: '#b8860b', textColor: '#2c3e50' },
  { id: 'wide-leg-046', name: 'Wide Leg Pants', nameAr: 'بنطال واسع', nameFr: 'Pantalon large', color: '#2c3e50', accent: '#f4d58d' },
  { id: 'off-shoulder-047', name: 'Off-Shoulder Top', nameAr: 'توب مكشوف الكتف', nameFr: 'Haut à épaules dénudées', color: '#fdf6f0', accent: '#ffb6c1', textColor: '#2c3e50' },
  { id: 'cape-coat-048', name: 'Cape Coat', nameAr: 'معطف كيب', nameFr: 'Manteau cape', color: '#2d1b3d', accent: '#daa520' },
  { id: 'romper-049', name: 'Silk Romper', nameAr: 'رومبر حرير', nameFr: 'Combishort en soie', color: '#fff0f5', accent: '#daa520', textColor: '#2c3e50' },
  { id: 'vest-050', name: 'Tailored Vest', nameAr: 'سترة مصممة', nameFr: 'Gilet tailleur', color: '#0d1b2a', accent: '#b8860b' },
]

function generateSVG(product) {
  const textColor = product.textColor || '#ffffff'
  const bgColor = product.color
  const accentColor = product.accent
  
  // Create a subtle pattern using SVG
  const patternId = `pattern-${product.id}`
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="800" height="1000" viewBox="0 0 800 1000" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:${bgColor};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${lightenColor(bgColor, 15)};stop-opacity:1" />
    </linearGradient>
    <pattern id="${patternId}" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
      <line x1="0" y1="0" x2="40" y2="0" stroke="${accentColor}15" stroke-width="0.5"/>
      <line x1="0" y1="0" x2="0" y2="40" stroke="${accentColor}15" stroke-width="0.5"/>
    </pattern>
  </defs>
  
  <!-- Background -->
  <rect width="800" height="1000" fill="url(#bg-gradient)"/>
  <rect width="800" height="1000" fill="url(#${patternId})"/>
  
  <!-- Accent line -->
  <line x1="100" y1="500" x2="700" y2="500" stroke="${accentColor}" stroke-width="3" stroke-linecap="round"/>
  
  <!-- Decorative circles -->
  <circle cx="100" cy="500" r="8" fill="${accentColor}" opacity="0.8"/>
  <circle cx="700" cy="500" r="8" fill="${accentColor}" opacity="0.8"/>
  <circle cx="400" cy="500" r="12" fill="none" stroke="${accentColor}" stroke-width="2"/>
  
  <!-- Product name (English) -->
  <text x="400" y="460" font-family="'Playfair Display', Georgia, serif" font-size="48" font-weight="bold" fill="${textColor}" text-anchor="middle" dominant-baseline="middle">${escapeXML(product.name)}</text>
  
  <!-- Product name (Arabic) -->
  <text x="400" y="520" font-family="'Amiri', 'Noto Sans Arabic', serif" font-size="36" font-weight="bold" fill="${accentColor}" text-anchor="middle" dominant-baseline="middle" dir="rtl">${escapeXML(product.nameAr)}</text>
  
  <!-- Product name (French) -->
  <text x="400" y="570" font-family="'Inter', -apple-system, sans-serif" font-size="24" fill="${textColor}CC" text-anchor="middle" dominant-baseline="middle">${escapeXML(product.nameFr)}</text>
  
  <!-- Brand -->
  <text x="400" y="630" font-family="'Inter', -apple-system, sans-serif" font-size="20" font-weight="500" fill="${accentColor}" text-anchor="middle" dominant-baseline="middle" letter-spacing="2">FASHION STORE</text>
  
  <!-- Product ID -->
  <text x="400" y="670" font-family="'Inter', -apple-system, sans-serif" font-size="16" fill="${textColor}80" text-anchor="middle" dominant-baseline="middle">${product.id}</text>
  
  <!-- Decorative bottom -->
  <g transform="translate(400, 850)">
    <line x1="-60" y1="0" x2="60" y2="0" stroke="${accentColor}60" stroke-width="1" stroke-linecap="round"/>
    <circle cx="0" cy="0" r="4" fill="${accentColor}60"/>
    <line x1="-30" y1="15" x2="30" y2="15" stroke="${accentColor}40" stroke-width="1" stroke-linecap="round"/>
  </g>
</svg>`
}

function escapeXML(str) {
  return str.replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;')
}

function lightenColor(hex, percent) {
  const num = parseInt(hex.replace('#', ''), 16)
  const amt = Math.round(2.55 * percent)
  const R = Math.min(255, (num >> 16) + amt)
  const G = Math.min(255, ((num >> 8) & 0x00FF) + amt)
  const B = Math.min(255, (num & 0x0000FF) + amt)
  return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`
}

// Generate all placeholders
products.forEach(product => {
  const svg = generateSVG(product)
  fs.writeFileSync(path.join(productsDir, `${product.id}.svg`), svg)
  console.log(`Generated: ${product.id}.svg`)
})

console.log('All SVG placeholders generated!')