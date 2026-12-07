import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

/** Pas de la grille de micro-points, en pixels CSS. */
const SPACING = 28
/** Rayon d'influence du curseur. */
const HOVER_RADIUS = 150
/** Taille d'un micro-point (côté du carré, en px CSS). */
const DOT_SIZE = 1.4
/** Un repère « + » tous les N points. */
const CROSS_EVERY = 4
/** Durée de vie d'une onde de choc. */
const WAVE_DURATION = 1600
/** Rayon maximal atteint par l'onde. */
const WAVE_REACH = 720
/** Épaisseur du front d'onde. */
const WAVE_BAND = 80

interface Wave {
  x: number
  y: number
  startedAt: number
}

interface HotDot {
  x: number
  y: number
  radius: number
  glow: number
}

/**
 * Matrice spatiale du hero : grille de micro-points et repères « + » dessinés
 * sur un canvas HiDPI. Les points sont repoussés et éclairés autour du
 * curseur ; un clic déclenche une onde circulaire amortie. La boucle ne tourne
 * que lorsqu'il se passe quelque chose (survol, onde) et s'arrête si l'onglet
 * est masqué. En mouvement réduit, la grille est dessinée une fois, sans
 * interaction.
 */
export function SpatialMatrix() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const context = canvas.getContext('2d')
    if (!context) return

    let width = 0
    let height = 0
    let columns = 0
    let rows = 0
    let frame = 0
    let isRunning = false
    let lastTime = 0
    let isDark = document.documentElement.classList.contains('dark')

    const pointer = { x: 0, y: 0, target: 0, eased: 0 }
    const waves: Wave[] = []

    /** Aligne le buffer du canvas sur sa taille CSS et le ratio de l'écran. */
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)

      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      // Le redimensionnement réinitialise le contexte : on réapplique l'échelle.
      context.setTransform(ratio, 0, 0, ratio, 0, 0)

      columns = Math.ceil(width / SPACING) + 1
      rows = Math.ceil(height / SPACING) + 1
    }

    const draw = (time: number) => {
      const delta = lastTime === 0 ? 16 : Math.min(time - lastTime, 48)
      lastTime = time

      const accent = isDark ? '56, 189, 248' : '37, 99, 235'
      const ink = isDark ? '250, 250, 250' : '9, 9, 11'

      pointer.eased += (pointer.target - pointer.eased) * Math.min(1, delta / 150)
      // Convergence exacte : l'image au repos est reproductible à l'identique,
      // et la boucle peut s'arrêter sans laisser de décalage résiduel.
      if (Math.abs(pointer.target - pointer.eased) < 0.002) pointer.eased = pointer.target

      // Les ondes trop vieilles sont oubliées.
      for (let index = waves.length - 1; index >= 0; index -= 1) {
        const wave = waves[index]
        if (wave && time - wave.startedAt > WAVE_DURATION) waves.splice(index, 1)
      }

      context.clearRect(0, 0, width, height)

      // Repères « + » : un point d'ancrage tous les 4 nœuds.
      context.beginPath()
      for (let row = 0; row < rows; row += CROSS_EVERY) {
        for (let column = 0; column < columns; column += CROSS_EVERY) {
          const x = column * SPACING + 0.5
          const y = row * SPACING + 0.5
          context.moveTo(x - 3, y)
          context.lineTo(x + 3, y)
          context.moveTo(x, y - 3)
          context.lineTo(x, y + 3)
        }
      }
      context.strokeStyle = `rgba(${ink}, 0.1)`
      context.lineWidth = 1
      context.stroke()

      // Micro-points : un seul chemin pour les points au repos, un tracé
      // individuel pour ceux qui s'illuminent.
      const hot: HotDot[] = []
      context.beginPath()

      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          const baseX = column * SPACING + 0.5
          const baseY = row * SPACING + 0.5
          let offsetX = 0
          let offsetY = 0
          let glow = 0

          if (pointer.eased > 0) {
            const distance = Math.hypot(baseX - pointer.x, baseY - pointer.y)
            if (distance < HOVER_RADIUS) {
              const force = 1 - distance / HOVER_RADIUS
              const push = force * force * 13 * pointer.eased
              const safe = distance || 1
              offsetX += ((baseX - pointer.x) / safe) * push
              offsetY += ((baseY - pointer.y) / safe) * push
              glow = force * pointer.eased
            }
          }

          for (const wave of waves) {
            const progress = (time - wave.startedAt) / WAVE_DURATION
            const radius = progress * WAVE_REACH
            const distance = Math.hypot(baseX - wave.x, baseY - wave.y)
            const band = Math.abs(distance - radius)

            if (band < WAVE_BAND) {
              const strength = (1 - band / WAVE_BAND) * (1 - progress)
              if (strength > glow) glow = strength
              const safe = distance || 1
              offsetX += ((baseX - wave.x) / safe) * strength * 18
              offsetY += ((baseY - wave.y) / safe) * strength * 18
            }
          }

          if (glow < 0.03) {
            context.rect(baseX - DOT_SIZE / 2, baseY - DOT_SIZE / 2, DOT_SIZE, DOT_SIZE)
          } else {
            hot.push({
              x: baseX + offsetX,
              y: baseY + offsetY,
              radius: DOT_SIZE / 2 + glow * 1.5,
              glow,
            })
          }
        }
      }

      context.fillStyle = `rgba(${ink}, 0.14)`
      context.fill()

      for (const dot of hot) {
        context.beginPath()
        context.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2)
        context.fillStyle = `rgba(${accent}, ${0.16 + dot.glow * 0.7})`
        context.fill()
      }
    }

    const stop = () => {
      if (!isRunning) return
      window.cancelAnimationFrame(frame)
      isRunning = false
      lastTime = 0
    }

    const loop = (time: number) => {
      if (!isRunning) return
      draw(time)

      const isSettling = Math.abs(pointer.target - pointer.eased) > 0.002
      const isBusy = waves.length > 0 || isSettling

      if (isBusy) frame = window.requestAnimationFrame(loop)
      else {
        isRunning = false
        lastTime = 0
      }
    }

    const start = () => {
      if (isRunning || document.hidden) return
      isRunning = true
      lastTime = 0
      frame = window.requestAnimationFrame(loop)
    }

    const handlePointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      const isInside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height

      pointer.x = x
      pointer.y = y
      pointer.target = isInside ? 1 : 0

      if (isInside || pointer.eased > 0) start()
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return

      const rect = canvas.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      if (x < 0 || x > rect.width || y < 0 || y > rect.height) return

      waves.push({ x, y, startedAt: performance.now() })
      start()
    }

    const handleVisibilityChange = () => {
      if (document.hidden) stop()
      else if (pointer.target > 0 || waves.length > 0) start()
    }

    const sizeObserver = new ResizeObserver(() => {
      resize()
      if (prefersReduced) draw(performance.now())
      else start()
    })
    sizeObserver.observe(canvas)

    // Le thème est porté par la classe `dark` sur <html>.
    const themeObserver = new MutationObserver(() => {
      const next = document.documentElement.classList.contains('dark')
      if (next === isDark) return
      isDark = next
      if (prefersReduced) draw(performance.now())
      else start()
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    resize()

    if (prefersReduced) {
      draw(performance.now())
    } else {
      window.addEventListener('pointermove', handlePointerMove, { passive: true })
      window.addEventListener('pointerdown', handlePointerDown, { passive: true })
      document.addEventListener('visibilitychange', handleVisibilityChange)
    }

    return () => {
      stop()
      sizeObserver.disconnect()
      themeObserver.disconnect()
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [prefersReduced])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full"
    />
  )
}
