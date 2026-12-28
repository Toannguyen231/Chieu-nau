import { useEffect, useState } from 'react'

let cachedWebGLSupport = null

/**
 * Safely detects whether the browser & GPU can create a hardware WebGL context.
 */
export function isWebGLAvailable() {
  if (typeof window === 'undefined') return false
  if (cachedWebGLSupport !== null) return cachedWebGLSupport

  try {
    const canvas = document.createElement('canvas')
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl')
    cachedWebGLSupport = Boolean(gl)
  } catch {
    cachedWebGLSupport = false
  }
  return cachedWebGLSupport
}

/**
 * Checks whether reduced motion is requested by OS/browser accessibility settings.
 */
export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Returns optimal DPR range capped at 1.5 on mobile / coarse-pointer devices for 60fps.
 */
export function getAdaptiveDpr() {
  if (typeof window === 'undefined') return [1, 1.5]
  const isMobile =
    window.innerWidth < 820 || window.matchMedia?.('(pointer: coarse)').matches
  return isMobile ? [1, 1.5] : [1, 1.85]
}

/**
 * Tracks whether a 3D stage container is currently inside/near the viewport AND the
 * browser tab is visible, pausing WebGL rendering (`frameloop="never"`) when offscreen.
 */
export function useCanvasVisibility(containerRef, rootMargin = '120px') {
  const [inView, setInView] = useState(true)
  const [tabVisible, setTabVisible] = useState(
    typeof document !== 'undefined' ? !document.hidden : true
  )

  useEffect(() => {
    const el = containerRef?.current
    if (!el || typeof IntersectionObserver === 'undefined') return

    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting)
      },
      { rootMargin, threshold: 0.01 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [containerRef, rootMargin])

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  return inView && tabVisible
}
