'use client'

import { useEffect, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { HACKATHON_CONFIG as C } from '../config/hackathonData'

const ROT = [-3, 2, -2, 3, -1, 2, -3, 1]

export default function HeistBoard() {
  const box = useRef(), path = useRef()
  useEffect(() => {
    const el = box.current
    let L = 1, prog = 0
    const paint = () => { path.current.style.strokeDashoffset = L * (1 - prog) }
    const draw = () => {
      const b = el.getBoundingClientRect(), ox = el.clientLeft, oy = el.clientTop
      const notes = [...el.querySelectorAll('.note')]
      const pts = notes.map((n) => { const r = n.querySelector('.pin-dot').getBoundingClientRect(); return [r.left - b.left - ox + r.width / 2, r.top - b.top - oy + r.height / 2] })
      let d = ''
      pts.forEach((p, i) => {
        if (!i) { d = `M${p[0]} ${p[1]}`; return }
        const q = pts[i - 1]
        if (p[1] - q[1] > 80 && p[0] < q[0] - 80) {
          // new row: run the string around the board edge and through the gap, never across a card
          const gy = ((notes[i - 1].getBoundingClientRect().bottom - b.top - oy) + (notes[i].getBoundingClientRect().top - b.top - oy)) / 2
          const rx = el.clientWidth - 16
          d += ` L${rx} ${q[1]} L${rx} ${gy} L${p[0]} ${gy} L${p[0]} ${p[1]}`
        } else if (Math.abs(p[0] - q[0]) < 80 && p[1] - q[1] > 80) {
          // same column (phones): run the string down the board edge instead of through the card
          const ex = i % 2 ? 14 : el.clientWidth - 14
          d += ` L${ex} ${q[1]} L${ex} ${p[1]} L${p[0]} ${p[1]}`
        } else d += ` Q${(q[0] + p[0]) / 2} ${(q[1] + p[1]) / 2 + 46} ${p[0]} ${p[1]}`
      })
      path.current.setAttribute('d', d)
      L = path.current.getTotalLength(); path.current.style.strokeDasharray = L; paint()
    }
    const st = ScrollTrigger.create({ trigger: el, start: 'top 75%', end: 'bottom 55%', scrub: true, onUpdate: (s) => { prog = s.progress; paint() } })
    const ro = new ResizeObserver(draw); ro.observe(el)   // redraw when photos load or the window resizes
    const t = setTimeout(draw, 300)
    return () => { clearTimeout(t); ro.disconnect(); st.kill() }
  }, [])
  return (
    <section id="plan" className="board">
      <h2 className="big">THE PLAN</h2>
      <p className="mono">{C.displayDate} · EYES ONLY</p>
      <div className="cork" ref={box}>
        <svg className="string"><path ref={path} fill="none" /></svg>
        {C.schedule.map((s, i) => (
          <article key={s.checkpoint} className="note" style={{ rotate: ROT[i % ROT.length] + 'deg' }}>
            <i className="pin-dot" />
            <img src={`/img/feed_${(i % 8) + 1}.webp`} alt="" />
            <small className="mono">{s.day} · {s.time}</small>
            <h3>{s.title}</h3>
            <p>{s.description}</p>
            {(i === 0 || i === C.schedule.length - 1) && <span className="classified">{i ? 'GO TIME' : 'CLASSIFIED'}</span>}
          </article>
        ))}
      </div>
    </section>
  )
}
