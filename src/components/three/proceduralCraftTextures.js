import * as THREE from 'three'

/**
 * Procedural PBR Craft Texture Generator for Chiếu Nẫu.
 * Synthesizes realistic matte sedge basket-weave, spiral coiling, Ê Đê – M'nông
 * radial fan bands, brocade trim, eco kraft board, QR tags, and live gold-foil
 * corporate embossing directly via HTML5 2D Canvas (zero heavy .glb downloads).
 */

const textureCache = new Map()

function configureTexture(tex, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeatX, repeatY)
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

/**
 * 1. Open/Tight Honey Sedge Basket-Weave PBR Set (Albedo + Bump + Roughness)
 */
export function getBasketWeaveTextures(repeatX = 4, repeatY = 4) {
  const key = `basket-${repeatX}x${repeatY}`
  if (textureCache.has(key)) return textureCache.get(key)

  const size = 512
  const cells = 8
  const step = size / cells

  const albedoCanvas = document.createElement('canvas')
  const bumpCanvas = document.createElement('canvas')
  const roughCanvas = document.createElement('canvas')
  albedoCanvas.width = bumpCanvas.width = roughCanvas.width = size
  albedoCanvas.height = bumpCanvas.height = roughCanvas.height = size

  const aCtx = albedoCanvas.getContext('2d')
  const bCtx = bumpCanvas.getContext('2d')
  const rCtx = roughCanvas.getContext('2d')

  // Base crevices
  aCtx.fillStyle = '#7e5d2c'
  aCtx.fillRect(0, 0, size, size)
  bCtx.fillStyle = '#1e1e1e'
  bCtx.fillRect(0, 0, size, size)
  rCtx.fillStyle = '#f2f2f2' // ~0.95 roughness in deep weave gaps
  rCtx.fillRect(0, 0, size, size)

  const reedTones = ['#d9b87c', '#cfa968', '#e2c48c', '#c79f5e', '#d5b273']

  for (let row = 0; row < cells; row++) {
    for (let col = 0; col < cells; col++) {
      const x = col * step
      const y = row * step
      const horizontalOver = (row + col) % 2 === 0
      const tone = reedTones[(row * 3 + col * 5) % reedTones.length]
      const pad = step * 0.08

      if (horizontalOver) {
        // Horizontal reed arching over vertical reed
        const grad = aCtx.createLinearGradient(x, y + pad, x, y + step - pad)
        grad.addColorStop(0, '#a67f43')
        grad.addColorStop(0.28, tone)
        grad.addColorStop(0.5, '#ecd29e')
        grad.addColorStop(0.76, tone)
        grad.addColorStop(1, '#967038')
        aCtx.fillStyle = grad
        aCtx.fillRect(x + 1, y + pad, step - 2, step - pad * 2)

        // Subtle shadow at left/right tuck edges
        const tuck = aCtx.createLinearGradient(x, y, x + step, y)
        tuck.addColorStop(0, 'rgba(58, 38, 12, 0.34)')
        tuck.addColorStop(0.18, 'rgba(58, 38, 12, 0)')
        tuck.addColorStop(0.82, 'rgba(58, 38, 12, 0)')
        tuck.addColorStop(1, 'rgba(58, 38, 12, 0.34)')
        aCtx.fillStyle = tuck
        aCtx.fillRect(x + 1, y + pad, step - 2, step - pad * 2)

        // Fine longitudinal fiber lines
        aCtx.strokeStyle = 'rgba(110, 78, 32, 0.22)'
        aCtx.lineWidth = 1
        for (let f = 1; f <= 4; f++) {
          const fy = y + pad + ((step - pad * 2) * f) / 5
          aCtx.beginPath()
          aCtx.moveTo(x + 2, fy)
          aCtx.lineTo(x + step - 2, fy)
          aCtx.stroke()
        }

        // Bump crown
        const bGrad = bCtx.createLinearGradient(x, y + pad, x, y + step - pad)
        bGrad.addColorStop(0, '#555555')
        bGrad.addColorStop(0.5, '#efefef')
        bGrad.addColorStop(1, '#555555')
        bCtx.fillStyle = bGrad
        bCtx.fillRect(x + 2, y + pad, step - 4, step - pad * 2)

        // Matte natural sedge roughness (~0.78 on crown)
        rCtx.fillStyle = '#c8c8c8'
        rCtx.fillRect(x + 2, y + pad, step - 4, step - pad * 2)
      } else {
        // Vertical reed arching over horizontal reed
        const grad = aCtx.createLinearGradient(x + pad, y, x + step - pad, y)
        grad.addColorStop(0, '#9d763c')
        grad.addColorStop(0.28, tone)
        grad.addColorStop(0.5, '#ead09b')
        grad.addColorStop(0.76, tone)
        grad.addColorStop(1, '#8f6932')
        aCtx.fillStyle = grad
        aCtx.fillRect(x + pad, y + 1, step - pad * 2, step - 2)

        const tuck = aCtx.createLinearGradient(x, y, x, y + step)
        tuck.addColorStop(0, 'rgba(58, 38, 12, 0.34)')
        tuck.addColorStop(0.18, 'rgba(58, 38, 12, 0)')
        tuck.addColorStop(0.82, 'rgba(58, 38, 12, 0)')
        tuck.addColorStop(1, 'rgba(58, 38, 12, 0.34)')
        aCtx.fillStyle = tuck
        aCtx.fillRect(x + pad, y + 1, step - pad * 2, step - 2)

        aCtx.strokeStyle = 'rgba(110, 78, 32, 0.22)'
        aCtx.lineWidth = 1
        for (let f = 1; f <= 4; f++) {
          const fx = x + pad + ((step - pad * 2) * f) / 5
          aCtx.beginPath()
          aCtx.moveTo(fx, y + 2)
          aCtx.lineTo(fx, y + step - 2)
          aCtx.stroke()
        }

        const bGrad = bCtx.createLinearGradient(x + pad, y, x + step - pad, y)
        bGrad.addColorStop(0, '#555555')
        bGrad.addColorStop(0.5, '#e8e8e8')
        bGrad.addColorStop(1, '#555555')
        bCtx.fillStyle = bGrad
        bCtx.fillRect(x + pad, y + 2, step - pad * 2, step - 4)

        rCtx.fillStyle = '#cccccc'
        rCtx.fillRect(x + pad, y + 2, step - pad * 2, step - 4)
      }
    }
  }

  const result = {
    map: configureTexture(new THREE.CanvasTexture(albedoCanvas), { repeatX, repeatY, srgb: true }),
    bumpMap: configureTexture(new THREE.CanvasTexture(bumpCanvas), { repeatX, repeatY, srgb: false }),
    roughnessMap: configureTexture(new THREE.CanvasTexture(roughCanvas), { repeatX, repeatY, srgb: false })
  }
  textureCache.set(key, result)
  return result
}

/**
 * 2. Concentric Spiral Coiling Texture Set (for Thảm Mặt Trời)
 */
export function getCoilingSunTextures() {
  const key = 'coiling-sun'
  if (textureCache.has(key)) return textureCache.get(key)

  const size = 512
  const cx = size / 2
  const cy = size / 2

  const aCanvas = document.createElement('canvas')
  const bCanvas = document.createElement('canvas')
  aCanvas.width = bCanvas.width = size
  aCanvas.height = bCanvas.height = size

  const aCtx = aCanvas.getContext('2d')
  const bCtx = bCanvas.getContext('2d')

  aCtx.fillStyle = '#d6b477'
  aCtx.fillRect(0, 0, size, size)
  bCtx.fillStyle = '#333333'
  bCtx.fillRect(0, 0, size, size)

  const ringPalette = [
    '#d9b87a', '#d3af6e', '#e2b13c', '#cf5c36', '#d87a3b',
    '#e4bc54', '#397358', '#689378', '#c84b52', '#5b3c7a',
    '#d6a64f', '#b8444a'
  ]

  const totalRings = 16
  const maxR = size * 0.49

  for (let i = totalRings; i >= 1; i--) {
    const rOuter = (i / totalRings) * maxR
    const rWidth = maxR / totalRings
    const color = ringPalette[i % ringPalette.length]

    aCtx.beginPath()
    aCtx.arc(cx, cy, rOuter - rWidth * 0.5, 0, Math.PI * 2)
    aCtx.strokeStyle = color
    aCtx.lineWidth = rWidth * 0.88
    aCtx.stroke()

    // Inter-coil shadow groove
    aCtx.beginPath()
    aCtx.arc(cx, cy, rOuter, 0, Math.PI * 2)
    aCtx.strokeStyle = 'rgba(54, 35, 14, 0.36)'
    aCtx.lineWidth = 2
    aCtx.stroke()

    // Bump coil ridge
    bCtx.beginPath()
    bCtx.arc(cx, cy, rOuter - rWidth * 0.5, 0, Math.PI * 2)
    bCtx.strokeStyle = '#e5e5e5'
    bCtx.lineWidth = rWidth * 0.72
    bCtx.stroke()
  }

  // Radial hand-stitching binding threads across coils
  for (let s = 0; s < 44; s++) {
    const angle = (s / 44) * Math.PI * 2
    aCtx.beginPath()
    aCtx.moveTo(cx + Math.cos(angle) * 16, cy + Math.sin(angle) * 16)
    aCtx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR)
    aCtx.strokeStyle = 'rgba(248, 232, 198, 0.32)'
    aCtx.lineWidth = 1.6
    aCtx.stroke()

    bCtx.beginPath()
    bCtx.moveTo(cx + Math.cos(angle) * 16, cy + Math.sin(angle) * 16)
    bCtx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR)
    bCtx.strokeStyle = '#ffffff'
    bCtx.lineWidth = 1.4
    bCtx.stroke()
  }

  const map = new THREE.CanvasTexture(aCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  const bumpMap = new THREE.CanvasTexture(bCanvas)

  const result = { map, bumpMap }
  textureCache.set(key, result)
  return result
}

/**
 * 3. Polychrome Ê Đê – M'nông Radial Fan Texture (for Quạt Cói Thổ Cẩm)
 * Mapped cleanly across UV polar coordinates or planar fan geometry.
 */
export function getBrocadeFanTextures() {
  const key = 'brocade-fan'
  if (textureCache.has(key)) return textureCache.get(key)

  const size = 512
  const cx = size / 2
  const cy = size * 0.92 // Pivot near bottom center

  const aCanvas = document.createElement('canvas')
  const bCanvas = document.createElement('canvas')
  aCanvas.width = bCanvas.width = size
  aCanvas.height = bCanvas.height = size

  const aCtx = aCanvas.getContext('2d')
  const bCtx = bCanvas.getContext('2d')

  aCtx.fillStyle = '#d4b375'
  aCtx.fillRect(0, 0, size, size)
  bCtx.fillStyle = '#383838'
  bCtx.fillRect(0, 0, size, size)

  // Concentric rainbow brocade arcs from outer to inner
  const bands = [
    { r: 0.88, color: '#1f6a5e' }, // Outer turquoise rim
    { r: 0.81, color: '#a8332a' }, // Terracotta fire red
    { r: 0.72, color: '#b93b30' },
    { r: 0.63, color: '#1c6b64' }, // Forest turquoise
    { r: 0.55, color: '#263b6a' }, // Deep indigo
    { r: 0.47, color: '#d4a647' }, // Sunlit earth gold
    { r: 0.39, color: '#263b6a' },
    { r: 0.31, color: '#d7b77a' }, // Natural Phú Tân honey sedge core
    { r: 0.18, color: '#caa564' }
  ]

  bands.forEach((band) => {
    const radius = band.r * size
    aCtx.beginPath()
    aCtx.arc(cx, cy, radius, Math.PI, Math.PI * 2)
    aCtx.lineTo(cx, cy)
    aCtx.closePath()
    aCtx.fillStyle = band.color
    aCtx.fill()

    // Concentric woven groove
    aCtx.beginPath()
    aCtx.arc(cx, cy, radius, Math.PI, Math.PI * 2)
    aCtx.strokeStyle = 'rgba(42, 26, 10, 0.35)'
    aCtx.lineWidth = 2.5
    aCtx.stroke()

    bCtx.beginPath()
    bCtx.arc(cx, cy, radius - 6, Math.PI, Math.PI * 2)
    bCtx.strokeStyle = '#dcdcdc'
    bCtx.lineWidth = 8
    bCtx.stroke()
  })

  // Radial woven sedge ribs fanning 180 degrees
  for (let i = 0; i <= 36; i++) {
    const angle = Math.PI + (i / 36) * Math.PI
    aCtx.beginPath()
    aCtx.moveTo(cx + Math.cos(angle) * 24, cy + Math.sin(angle) * 24)
    aCtx.lineTo(cx + Math.cos(angle) * size * 0.9, cy + Math.sin(angle) * size * 0.9)
    aCtx.strokeStyle = i % 2 === 0 ? 'rgba(244, 224, 182, 0.45)' : 'rgba(58, 36, 14, 0.25)'
    aCtx.lineWidth = 2.2
    aCtx.stroke()

    bCtx.beginPath()
    bCtx.moveTo(cx + Math.cos(angle) * 24, cy + Math.sin(angle) * 24)
    bCtx.lineTo(cx + Math.cos(angle) * size * 0.9, cy + Math.sin(angle) * size * 0.9)
    bCtx.strokeStyle = '#ffffff'
    bCtx.lineWidth = 2.4
    bCtx.stroke()
  }

  const map = new THREE.CanvasTexture(aCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  const bumpMap = new THREE.CanvasTexture(bCanvas)

  const result = { map, bumpMap }
  textureCache.set(key, result)
  return result
}

/**
 * 4. Half-Moon Sê-rê-pốk Radial Sedge & Moss-Jade Weave Texture
 */
export function getHalfMoonTextures() {
  const key = 'half-moon-serepok'
  if (textureCache.has(key)) return textureCache.get(key)

  const size = 512
  const cx = size / 2
  const cy = size * 0.08 // Radiates downward from top center handle cutout

  const aCanvas = document.createElement('canvas')
  const bCanvas = document.createElement('canvas')
  aCanvas.width = bCanvas.width = size
  aCanvas.height = bCanvas.height = size

  const aCtx = aCanvas.getContext('2d')
  const bCtx = bCanvas.getContext('2d')

  aCtx.fillStyle = '#204a3e'
  aCtx.fillRect(0, 0, size, size)
  bCtx.fillStyle = '#2b2b2b'
  bCtx.fillRect(0, 0, size, size)

  // Concentric alternating moss-emerald & natural honey sedge bands
  for (let r = size * 0.95; r > 30; r -= 18) {
    const isHoney = r < size * 0.34 || Math.round(r / 18) % 3 === 0
    aCtx.beginPath()
    aCtx.arc(cx, cy, r, 0, Math.PI)
    aCtx.strokeStyle = isHoney ? '#d7b77a' : '#1f5344'
    aCtx.lineWidth = 14
    aCtx.stroke()

    bCtx.beginPath()
    aCtx.arc(cx, cy, r, 0, Math.PI)
    bCtx.arc(cx, cy, r, 0, Math.PI)
    bCtx.strokeStyle = '#bebebe'
    bCtx.lineWidth = 10
    bCtx.stroke()
  }

  // Prominent radiating natural honey-sedge ribs
  for (let i = 0; i <= 32; i++) {
    const angle = (i / 32) * Math.PI
    aCtx.beginPath()
    aCtx.moveTo(cx + Math.cos(angle) * 32, cy + Math.sin(angle) * 32)
    aCtx.lineTo(cx + Math.cos(angle) * size * 0.96, cy + Math.sin(angle) * size * 0.96)
    aCtx.strokeStyle = '#dfc188'
    aCtx.lineWidth = 4.2
    aCtx.stroke()

    bCtx.beginPath()
    bCtx.moveTo(cx + Math.cos(angle) * 32, cy + Math.sin(angle) * 32)
    bCtx.lineTo(cx + Math.cos(angle) * size * 0.96, cy + Math.sin(angle) * size * 0.96)
    bCtx.strokeStyle = '#ffffff'
    bCtx.lineWidth = 4
    bCtx.stroke()
  }

  const map = new THREE.CanvasTexture(aCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  const bumpMap = new THREE.CanvasTexture(bCanvas)

  const result = { map, bumpMap }
  textureCache.set(key, result)
  return result
}

/**
 * 5. Swappable Chăm Pa / Đông Hồ Brocade Trim Pattern Texture
 */
export function getBrocadeTrimTexture(accentHex = '#2d5a2d', repeatX = 8, repeatY = 1) {
  const key = `brocade-trim-${accentHex}-${repeatX}x${repeatY}`
  if (textureCache.has(key)) return textureCache.get(key)

  const w = 128
  const h = 64
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = accentHex
  ctx.fillRect(0, 0, w, h)

  // Woven cotton horizontal threads
  ctx.strokeStyle = 'rgba(255, 245, 222, 0.14)'
  ctx.lineWidth = 1
  for (let y = 2; y < h; y += 4) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }

  // Golden heritage border lines
  ctx.fillStyle = '#e7c98f'
  ctx.fillRect(0, 5, w, 3)
  ctx.fillRect(0, h - 8, w, 3)

  // Chăm Pa geometric lozenge motifs
  for (let x = 16; x < w; x += 32) {
    ctx.strokeStyle = '#f3dfb5'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x, 15)
    ctx.lineTo(x + 11, h / 2)
    ctx.lineTo(x, h - 15)
    ctx.lineTo(x - 11, h / 2)
    ctx.closePath()
    ctx.stroke()

    ctx.fillStyle = '#e7c98f'
    ctx.beginPath()
    ctx.arc(x, h / 2, 3, 0, Math.PI * 2)
    ctx.fill()
  }

  const tex = configureTexture(new THREE.CanvasTexture(canvas), { repeatX, repeatY, srgb: true })
  textureCache.set(key, tex)
  return tex
}

/**
 * 6. Eco Recycled Sedge-Kraft Paper Texture (for B2B Gift Box)
 */
export function getKraftPaperTexture() {
  const key = 'eco-kraft'
  if (textureCache.has(key)) return textureCache.get(key)

  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#d9cab0'
  ctx.fillRect(0, 0, size, size)

  // Deterministic organic paper fibers (no Math.random flicker across builds)
  for (let i = 0; i < 420; i++) {
    const x = (i * 73) % size
    const y = (i * 137) % size
    const len = 4 + (i % 9)
    const ang = ((i * 29) % 360) * (Math.PI / 180)
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(128, 98, 56, 0.16)' : 'rgba(255, 248, 232, 0.22)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len)
    ctx.stroke()
  }

  const tex = configureTexture(new THREE.CanvasTexture(canvas), { repeatX: 2, repeatY: 2, srgb: true })
  textureCache.set(key, tex)
  return tex
}

/**
 * 7. Miniature OCOP QR Hangtag Texture
 */
export function getQrHangtagTexture() {
  const key = 'qr-hangtag'
  if (textureCache.has(key)) return textureCache.get(key)

  const w = 128
  const h = 160
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#f8f2e4'
  ctx.fillRect(0, 0, w, h)

  ctx.strokeStyle = '#2d5a2d'
  ctx.lineWidth = 4
  ctx.strokeRect(6, 6, w - 12, h - 12)

  // Stylized QR finder squares & matrix
  ctx.fillStyle = '#1a2e1a'
  const qx = 24
  const qy = 32
  const qs = 80
  ctx.strokeStyle = '#1a2e1a'
  ctx.lineWidth = 3
  ctx.strokeRect(qx, qy, 22, 22)
  ctx.strokeRect(qx + qs - 22, qy, 22, 22)
  ctx.strokeRect(qx, qy + qs - 22, 22, 22)
  ctx.fillRect(qx + 6, qy + 6, 10, 10)
  ctx.fillRect(qx + qs - 16, qy + 6, 10, 10)
  ctx.fillRect(qx + 6, qy + qs - 16, 10, 10)

  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      if ((r * 5 + c * 3) % 2 === 0) {
        ctx.fillRect(qx + 28 + c * 4, qy + 28 + r * 4, 3, 3)
      }
    }
  }

  ctx.fillStyle = '#2d5a2d'
  ctx.font = 'bold 12px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.fillText('CHIẾU NẪU', w / 2, 23)
  ctx.font = 'bold 9px sans-serif'
  ctx.fillStyle = '#8b6529'
  ctx.fillText('OCOP PHÚ TÂN', w / 2, 134)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  textureCache.set(key, tex)
  return tex
}

/**
 * 8. Live Gold-Foil Corporate Embossing Canvas Draw Helper
 * Redraws onto an existing 2D canvas + updates Three.js CanvasTexture in real time.
 */
export function drawGoldFoilCanvas(canvas, companyName, variant = 'lid') {
  const ctx = canvas.getContext('2d')
  const w = canvas.width
  const h = canvas.height
  const cleanName = (companyName || 'CHIẾU NẪU CORP').trim().toUpperCase().slice(0, 28)

  ctx.clearRect(0, 0, w, h)

  if (variant === 'lid') {
    // Deep forest green lacquer label plate with gold foil border & lettering
    const bgGrad = ctx.createLinearGradient(0, 0, w, h)
    bgGrad.addColorStop(0, '#182d18')
    bgGrad.addColorStop(0.5, '#223f22')
    bgGrad.addColorStop(1, '#152715')
    ctx.fillStyle = bgGrad
    ctx.fillRect(0, 0, w, h)
  } else {
    // Warm ivory handmade greeting card inside box
    ctx.fillStyle = '#fbf6ea'
    ctx.fillRect(0, 0, w, h)
  }

  // Metallic gold foil gradient
  const foil = ctx.createLinearGradient(0, 0, w, h)
  foil.addColorStop(0, '#b99049')
  foil.addColorStop(0.32, '#f4dfa8')
  foil.addColorStop(0.52, '#d3ab62')
  foil.addColorStop(0.78, '#f8e6b8')
  foil.addColorStop(1, '#a67c37')

  // Double artisan frame
  ctx.strokeStyle = foil
  ctx.lineWidth = 6
  ctx.strokeRect(18, 18, w - 36, h - 36)
  ctx.lineWidth = 2
  ctx.strokeRect(30, 30, w - 60, h - 60)

  // Top heritage eyebrow
  ctx.fillStyle = variant === 'lid' ? '#e7cb94' : '#8b6529'
  ctx.textAlign = 'center'
  ctx.font = '600 20px Inter, Segoe UI, sans-serif'
  ctx.fillText(
    variant === 'lid' ? '❖  CHIẾU NẪU • DI SẢN LÀNG NGHỀ PHÚ TÂN  ❖' : 'THIỆP TRI ÂN NGHỆ NHÂN PHÚ TÂN',
    w / 2,
    84
  )

  // Adaptive font size for company name
  const fontSize = cleanName.length > 20 ? 38 : cleanName.length > 14 ? 46 : 54
  ctx.font = `700 ${fontSize}px "Playfair Display", Georgia, serif`
  ctx.fillStyle = variant === 'lid' ? foil : '#1b351b'
  ctx.fillText(cleanName, w / 2, h / 2 + 16)

  // Subtle gold underline flourish
  ctx.strokeStyle = foil
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(w * 0.28, h / 2 + 40)
  ctx.lineTo(w * 0.72, h / 2 + 40)
  ctx.stroke()

  // Bottom provenance caption
  ctx.font = '500 18px Inter, Segoe UI, sans-serif'
  ctx.fillStyle = variant === 'lid' ? 'rgba(244, 226, 186, 0.86)' : '#5c665c'
  ctx.fillText(
    variant === 'lid'
      ? 'QUÀ TẶNG THỦ CÔNG XANH • GÌN NGHỀ GIỮ SINH KẾ'
      : '100% Cói Tự Nhiên Đầm Ô Loan • HTX An Cư, Phú Yên',
    w / 2,
    h - 56
  )
}
