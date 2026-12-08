const fs = require('fs')
const path = require('path')
const { createCanvas } = require('canvas')

const productsDir = path.join(__dirname, '..', 'public', 'images', 'products')

// Product data with colors for placeholder generation
const products = [
  { id: 'evening-gown-001', name: 'Evening Gown', color: '#1a1a2e', accent: '#e8b4b8' },
  { id: 'silk-blouse-002', name: 'Silk Blouse', color: '#f5f0e8', accent: '#d4a574' },
  { id: 'wool-coat-003', name: 'Wool Coat', color: '#2c3e50', accent: '#b8860b' },
  { id: 'leather-jacket-004', name: 'Leather Jacket', color: '#1c1c1c', accent: '#c0392b' },
  { id: 'summer-dress-005', name: 'Summer Dress', color: '#fff8f0', accent: '#ff6b6b' },
  { id: 'cashmere-sweater-006', name: 'Cashmere Sweater', color: '#f0e6e0', accent: '#8b7355' },
  { id: 'tailored-suit-007', name: 'Tailored Suit', color: '#0d1b2a', accent: '#f4d58d' },
  { id: 'denim-jeans-008', name: 'Denim Jeans', color: '#1e3a5f', accent: '#f0e6e0' },
  { id: 'linen-shirt-009', name: 'Linen Shirt', color: '#faf6f0', accent: '#8fbc8f' },
  { id: 'velvet-dress-010', name: 'Velvet Dress', color: '#2d1b3d', accent: '#daa520' },
  { id: 'trench-coat-011', name: 'Trench Coat', color: '#3d403b', accent: '#d4a574' },
  { id: 'chiffon-blouse-012', name: 'Chiffon Blouse', color: '#fdf6f0', accent: '#ffb6c1' },
  { id: 'knit-cardigan-013', name: 'Knit Cardigan', color: '#ebe4d8', accent: '#8b7355' },
  { id: 'pleated-skirt-014', name: 'Pleated Skirt', color: '#1a1a2e', accent: '#e8b4b8' },
  { id: 'polo-shirt-015', name: 'Polo Shirt', color: '#f0f4f8', accent: '#2c3e50' },
  { id: 'maxi-dress-016', name: 'Maxi Dress', color: '#fff0f5', accent: '#c71585' },
  { id: 'bomber-jacket-017', name: 'Bomber Jacket', color: '#2c1810', accent: '#daa520' },
  { id: 'turtleneck-018', name: 'Turtleneck', color: '#1a1a2e', accent: '#f5f0e8' },
  { id: 'culottes-019', name: 'Culottes', color: '#2c3e50', accent: '#f4d58d' },
  { id: 'hoodie-020', name: 'Premium Hoodie', color: '#1c1c1c', accent: '#8fbc8f' },
  { id: 'blazer-021', name: 'Structured Blazer', color: '#0d1b2a', accent: '#b8860b' },
  { id: 'slip-dress-022', name: 'Slip Dress', color: '#fdf6f0', accent: '#daa520' },
  { id: 'chino-pants-023', name: 'Chino Pants', color: '#ebe4d8', accent: '#2c3e50' },
  { id: 'henley-shirt-024', name: 'Henley Shirt', color: '#f5f0e8', accent: '#8b7355' },
  { id: 'wrap-dress-025', name: 'Wrap Dress', color: '#fff8f0', accent: '#c71585' },
  { id: 'field-jacket-026', name: 'Field Jacket', color: '#3d403b', accent: '#d4a574' },
  { id: 'tank-top-027', name: 'Silk Tank Top', color: '#fdf6f0', accent: '#ffb6c1' },
  { id: 'sweater-vest-028', name: 'Sweater Vest', color: '#ebe4d8', accent: '#8b7355' },
  { id: 'midi-skirt-029', name: 'Midi Skirt', color: '#1a1a2e', accent: '#e8b4b8' },
  { id: 'oxford-shirt-030', name: 'Oxford Shirt', color: '#f0f4f8', accent: '#2c3e50' },
  { id: 'kimono-robe-031', name: 'Kimono Robe', color: '#2d1b3d', accent: '#daa520' },
  { id: 'peacoat-032', name: 'Peacoat', color: '#0d1b2a', accent: '#f4d58d' },
  { id: 'sundress-033', name: 'Sundress', color: '#fff8f0', accent: '#ff6b6b' },
  { id: 'track-jacket-034', name: 'Track Jacket', color: '#1c1c1c', accent: '#8fbc8f' },
  { id: 'camisole-035', name: 'Lace Camisole', color: '#fdf6f0', accent: '#daa520' },
  { id: 'trousers-036', name: 'Tailored Trousers', color: '#1a1a2e', accent: '#b8860b' },
  { id: 'rugby-shirt-037', name: 'Rugby Shirt', color: '#f0f4f8', accent: '#c0392b' },
  { id: 'shirt-dress-038', name: 'Shirt Dress', color: '#fff0f5', accent: '#2c3e50' },
  { id: 'parka-039', name: 'Park Coat', color: '#3d403b', accent: '#d4a574' },
  { id: 'bodysuit-040', name: 'Ribbed Bodysuit', color: '#1a1a2e', accent: '#f5f0e8' },
  { id: 'joggers-041', name: 'Luxe Joggers', color: '#1c1c1c', accent: '#8fbc8f' },
  { id: 'button-down-042', name: 'Button-Down Shirt', color: '#f0f4f8', accent: '#8b7355' },
  { id: 'fit-flare-043', name: 'Fit & Flare Dress', color: '#fff8f0', accent: '#c71585' },
  { id: 'leather-skirt-044', name: 'Leather Skirt', color: '#1c1c1c', accent: '#c0392b' },
  { id: 'cable-knit-045', name: 'Cable Knit Sweater', color: '#ebe4d8', accent: '#b8860b' },
  { id: 'wide-leg-046', name: 'Wide Leg Pants', color: '#2c3e50', accent: '#f4d58d' },
  { id: 'off-shoulder-047', name: 'Off-Shoulder Top', color: '#fdf6f0', accent: '#ffb6c1' },
  { id: 'cape-coat-048', name: 'Cape Coat', color: '#2d1b3d', accent: '#daa520' },
  { id: 'romper-049', name: 'Silk Romper', color: '#fff0f5', accent: '#daa520' },
  { id: 'vest-050', name: 'Tailored Vest', color: '#0d1b2a', accent: '#b8860b' },
]

function generatePlaceholder(product) {
  const canvas = createCanvas(800, 1000)
  const ctx = canvas.getContext('2d')

  // Background gradient
  const gradient = ctx.createLinearGradient(0, 0, 800, 1000)
  gradient.addColorStop(0, product.color)
  gradient.addColorStop(1, lightenColor(product.color, 20))
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 800, 1000)

  // Subtle pattern
  ctx.strokeStyle = `${product.accent}20`
  ctx.lineWidth = 1
  for (let i = 0; i < 800; i += 40) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i, 1000)
    ctx.stroke()
  }
  for (let i = 0; i < 1000; i += 40) {
    ctx.beginPath()
    ctx.moveTo(0, i)
    ctx.lineTo(800, i)
    ctx.stroke()
  }

  // Accent line
  ctx.strokeStyle = product.accent
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(100, 500)
  ctx.lineTo(700, 500)
  ctx.stroke()

  // Product name
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 48px "Playfair Display", serif'
  ctx.textAlign = 'center'
  ctx.fillText(product.name, 400, 480)

  // Decorative element
  ctx.fillStyle = product.accent
  ctx.font = '24px "Inter", sans-serif'
  ctx.fillText('Fashion Store', 400, 540)

  // Product ID
  ctx.fillStyle = '#ffffff80'
  ctx.font = '18px "Inter", sans-serif'
  ctx.fillText(product.id, 400, 580)

  // Save
  const buffer = canvas.toBuffer('image/png')
  fs.writeFileSync(path.join(productsDir, `${product.id}.png`), buffer)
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
  generatePlaceholder(product)
  console.log(`Generated: ${product.id}.png`)
})

console.log('All placeholders generated!')