import { useRef } from 'react'

// 3D tilt: the card rotates toward the mouse. Children can use translateZ to pop out.
export default function Tilt({ children, max = 12, className = '' }) {
  const ref = useRef(null)

  function onMove(e) {
    const box = ref.current.getBoundingClientRect()
    const x = (e.clientX - box.left) / box.width - 0.5 // -0.5 .. 0.5
    const y = (e.clientY - box.top) / box.height - 0.5
    ref.current.style.transform = `perspective(900px) rotateY(${x * max * 2}deg) rotateX(${-y * max * 2}deg)`
  }

  function onLeave() {
    ref.current.style.transform = ''
  }

  return (
    <div ref={ref} className={`tilt ${className}`} onMouseMove={onMove} onMouseLeave={onLeave}>
      {children}
    </div>
  )
}
