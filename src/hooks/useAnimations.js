import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function useScrollReveal(options = {}) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('visible')
          observer.unobserve(el)
        }
      },
      { threshold: options.threshold || 0.12, rootMargin: options.rootMargin || '0px 0px -40px 0px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return ref
}

export function usePageReveals(dependencies = []) {
  useEffect(() => {
    const selector = '.reveal, .reveal-left, .reveal-right, .stagger-children'
    const elements = Array.from(document.querySelectorAll(selector))
      .filter(el => !el.classList.contains('visible'))

    let observer = null
    if (elements.length) {
      if (!('IntersectionObserver' in window)) {
        elements.forEach(el => el.classList.add('visible'))
      } else {
        observer = new IntersectionObserver(
          entries => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                entry.target.classList.add('visible')
                observer.unobserve(entry.target)
              }
            })
          },
          { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        )
        elements.forEach(el => observer.observe(el))
      }
    }

    // Editorial curtain-unroll animation for large craft photography
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const curtainCtx = !prefersReduced
      ? gsap.context(() => {
          const images = document.querySelectorAll('.narrative-image, .philosophy-image, .iot-editorial-photo')
          images.forEach((imgBox) => {
            gsap.fromTo(
              imgBox,
              { clipPath: 'inset(12% 0% 0% 0% round 16px)', scale: 0.96 },
              {
                clipPath: 'inset(0% 0% 0% 0% round 16px)',
                scale: 1,
                duration: 1.05,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: imgBox,
                  start: 'top 84%',
                  once: true
                }
              }
            )
          })
        })
      : null

    return () => {
      if (observer) observer.disconnect()
      if (curtainCtx) curtainCtx.revert()
    }
  }, dependencies)
}

export function useCounter(target, suffix = '', duration = 2000) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const step = target / (duration / 16)
          let current = 0
          const update = () => {
            current += step
            if (current < target) {
              el.textContent = Math.floor(current) + suffix
              requestAnimationFrame(update)
            } else {
              el.textContent = target + suffix
            }
          }
          update()
          observer.unobserve(el)
        }
      },
      { threshold: 0.35 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [target, suffix, duration])

  return ref
}

export function useParallax(rate = 0.4) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const handleScroll = () => {
      const scrolled = window.scrollY
      el.style.transform = `translateY(${scrolled * rate}px)`
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [rate])

  return ref
}
