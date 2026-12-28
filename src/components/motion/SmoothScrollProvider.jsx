import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
// Prevent mobile browser address-bar show/hide from resetting ScrollTrigger timelines mid-swipe
ScrollTrigger.config({ ignoreMobileResize: true })

/**
 * Provides inertial luxury smooth scrolling (Lenis) on desktop tightly synced
 * with GSAP ScrollTrigger, while preserving native 120Hz touch inertia on
 * phones/tablets and still broadcasting `chieunau:scroll` + `ScrollTrigger.update()`.
 */
export default function SmoothScrollProvider() {
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')

  useEffect(() => {
    if (isAdmin) return

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) return

    const isTouchPrimary =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: coarse)').matches

    const handleRefreshAfterAssets = () => {
      ScrollTrigger.refresh()
    }
    window.addEventListener('load', handleRefreshAfterAssets, { once: true })
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh())
    }

    // On mobile/touch devices, preserve native hardware touch scrolling so iOS/Android
    // inertia never freezes or fights Lenis, while keeping ScrollTrigger & velocity bus synced.
    if (isTouchPrimary) {
      let lastY = window.scrollY
      let lastTime = performance.now()

      const onNativeScroll = () => {
        ScrollTrigger.update()
        const now = performance.now()
        const currentY = window.scrollY
        const dt = Math.max(8, now - lastTime)
        const dy = currentY - lastY
        const velocity = (dy / dt) * 16.67
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)

        window.dispatchEvent(
          new CustomEvent('chieunau:scroll', {
            detail: {
              scroll: currentY,
              velocity,
              direction: dy >= 0 ? 1 : -1,
              progress: Math.max(0, Math.min(1, currentY / maxScroll))
            }
          })
        )

        lastY = currentY
        lastTime = now
      }

      window.addEventListener('scroll', onNativeScroll, { passive: true })
      window.addEventListener('touchmove', onNativeScroll, { passive: true })

      return () => {
        window.removeEventListener('load', handleRefreshAfterAssets)
        window.removeEventListener('scroll', onNativeScroll)
        window.removeEventListener('touchmove', onNativeScroll)
      }
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5
    })

    window.__chieuNauLenis = lenis

    lenis.on('scroll', (e) => {
      ScrollTrigger.update()
      // Publish smooth normalized scroll velocity for kinetic marquees & motifs
      window.dispatchEvent(
        new CustomEvent('chieunau:scroll', {
          detail: {
            scroll: e.scroll,
            velocity: e.velocity,
            direction: e.direction,
            progress: e.progress
          }
        })
      )
    })

    const tick = (time) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      window.removeEventListener('load', handleRefreshAfterAssets)
      gsap.ticker.remove(tick)
      lenis.destroy()
      if (window.__chieuNauLenis === lenis) {
        delete window.__chieuNauLenis
      }
    }
  }, [isAdmin])

  // Reset scroll smoothly & refresh ScrollTrigger on route changes
  useEffect(() => {
    if (window.__chieuNauLenis) {
      window.__chieuNauLenis.scrollTo(0, { immediate: true })
    } else {
      window.scrollTo(0, 0)
    }

    const timer1 = setTimeout(() => {
      ScrollTrigger.refresh()
    }, 180)
    const timer2 = setTimeout(() => {
      ScrollTrigger.refresh()
    }, 750)

    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
    }
  }, [location.pathname])

  return null
}
