import gsap from 'gsap'

/**
 * Shared 60fps scroll velocity bus for Chiếu Nẫu.
 * Reads live inertial velocity directly from `window.__chieuNauLenis` (with
 * `chieunau:scroll` event & native scroll fallback on touch/mobile) using a
 * single GSAP ticker callback so multiple motion components share one loop.
 */
const subscribers = new Set()

let isRunning = false
let rawVelocity = 0
let smoothVelocity = 0
let lastScrollY = typeof window !== 'undefined' ? window.scrollY : 0
let lastNativeTs = typeof performance !== 'undefined' ? performance.now() : 0
let lastLenisEventTs = 0

function handleLenisCustomEvent(e) {
  const vel = e?.detail?.velocity
  if (typeof vel === 'number' && Number.isFinite(vel)) {
    rawVelocity = vel
    lastLenisEventTs = performance.now()
  }
}

function handleNativeScroll() {
  const now = performance.now()
  // Prefer Lenis velocity whenever Lenis is actively emitting scroll ticks
  if (now - lastLenisEventTs < 90 && window.__chieuNauLenis) {
    lastScrollY = window.scrollY
    lastNativeTs = now
    return
  }

  const currentY = window.scrollY
  const dt = Math.max(8, now - lastNativeTs)
  const dy = currentY - lastScrollY
  // Normalize native px/ms to match Lenis velocity scale (~px per 16ms frame)
  rawVelocity = (dy / dt) * 16.67
  lastScrollY = currentY
  lastNativeTs = now
}

function tick(time, deltaTime) {
  if (document.hidden) return

  const lenis = window.__chieuNauLenis
  const now = performance.now()

  if (lenis && typeof lenis.velocity === 'number' && Number.isFinite(lenis.velocity)) {
    // When Lenis is scrolling smoothly, read its real-time velocity directly
    if (Math.abs(lenis.velocity) > 0.01) {
      rawVelocity = lenis.velocity
      lastLenisEventTs = now
    } else if (now - lastNativeTs > 60) {
      rawVelocity *= 0.82
    }
  } else if (now - lastNativeTs > 48) {
    // Decay native scroll velocity smoothly after finger lifts
    rawVelocity *= 0.84
  }

  // Clamp extreme trackpad flicks for organic, non-nauseating physics
  const clampedTarget = Math.max(-42, Math.min(42, rawVelocity))

  // Frame-rate independent exponential smoothing
  const lerpAlpha = 1 - Math.pow(0.0012, Math.min(deltaTime, 50) / 1000)
  smoothVelocity += (clampedTarget - smoothVelocity) * lerpAlpha

  if (Math.abs(smoothVelocity) < 0.004 && Math.abs(clampedTarget) < 0.004) {
    smoothVelocity = 0
  }

  const payload = {
    velocity: smoothVelocity,
    rawVelocity: clampedTarget,
    time,
    deltaTime,
    scrollY: lenis?.scroll ?? window.scrollY
  }

  subscribers.forEach((cb) => cb(payload))
}

function startBus() {
  if (isRunning || typeof window === 'undefined') return
  isRunning = true
  lastScrollY = window.scrollY
  lastNativeTs = performance.now()
  window.addEventListener('chieunau:scroll', handleLenisCustomEvent)
  window.addEventListener('scroll', handleNativeScroll, { passive: true })
  gsap.ticker.add(tick)
}

function stopBus() {
  if (!isRunning || typeof window === 'undefined') return
  isRunning = false
  window.removeEventListener('chieunau:scroll', handleLenisCustomEvent)
  window.removeEventListener('scroll', handleNativeScroll)
  gsap.ticker.remove(tick)
  rawVelocity = 0
  smoothVelocity = 0
}

/**
 * Subscribe to the shared inertial scroll velocity stream.
 * Returns an unsubscribe function.
 */
export function subscribeScrollVelocity(callback) {
  subscribers.add(callback)
  startBus()

  return () => {
    subscribers.delete(callback)
    if (subscribers.size === 0) {
      stopBus()
    }
  }
}
