import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Provides inertial luxury smooth scrolling (Lenis) tightly synced with GSAP ScrollTrigger.
 * Automatically disables on /admin routes or when user prefers reduced motion.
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

    const timer = setTimeout(() => {
      ScrollTrigger.refresh()
    }, 180)

    return () => clearTimeout(timer)
  }, [location.pathname])

  return null
}
