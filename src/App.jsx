'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import HeistBoard from './components/HeistBoard'
import ResourceBadge from './components/ResourceBadge'
import { HACKATHON_CONFIG as C } from './config/hackathonData'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })   // stops pin jumps when mobile address bars hide

const IMG = (n) => `/img/${n}`
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']
const TIPS = [
  'Tip: Pick your crew wisely. Great teams ship great hacks.',
  'Tip: Sleep is optional. Snacks are not.',
  'Tip: Pitch the problem first, the tech second.',
]
const MISSIONS = {
  hero: 'WELCOME TO LEONIDA',
  about: 'NEW MISSION: THE HEIST',
  tracks: 'CHOOSE YOUR CHARACTER',
  timeline: 'MISSION LOG',
  prizes: 'THE SCORE',
  crew: 'THE CREW',
  feed: 'TRENDING IN LEONIDA',
  faq: 'INTEL',
  register: 'JOIN THE HEIST',
}
const HANDLES = ['@ghost.coder', '@neon.nina', '@byte.baron', '@miss.merge', '@dev.diego', '@loop.lucia', '@stack.sam', '@pixel.priya']
const CAPS = ['3 AM, still shipping', 'Crew energy', 'Mentor drop-in', 'Hardware hour', 'Demo time', 'Fuel up', 'Payday', 'Full house']

/* ---------- small helpers ---------- */
function CountUp({ value }) {
  const ref = useRef()
  const m = String(value).match(/^([^\d]*)([\d,]+)(.*)$/)
  useEffect(() => {
    if (!m) return
    const to = parseInt(m[2].replace(/,/g, ''), 10)
    const o = { v: 0 }
    const t = gsap.to(o, {
      v: to, duration: 1.8, ease: 'power2.out',
      scrollTrigger: { trigger: ref.current, start: 'top 92%', once: true },
      onUpdate: () => { ref.current.textContent = m[1] + Math.round(o.v).toLocaleString('en-US') + m[3] },
    })
    return () => { t.scrollTrigger && t.scrollTrigger.kill(); t.kill() }
  }, [])
  return <span ref={ref}>{m ? m[1] + '0' + m[3] : value}</span>
}

function Countdown() {
  const left = () => {
    const d = Math.max(0, new Date(C.eventDate) - Date.now())
    return [Math.floor(d / 864e5), Math.floor(d / 36e5) % 24, Math.floor(d / 6e4) % 60, Math.floor(d / 1e3) % 60]
  }
  const [t, setT] = useState(left)
  useEffect(() => { const i = setInterval(() => setT(left()), 1000); return () => clearInterval(i) }, [])
  return (
    <div className="count">
      {['DAYS', 'HRS', 'MIN', 'SEC'].map((l, i) => (
        <div key={l}><b>{String(t[i]).padStart(2, '0')}</b><i>{l}</i></div>
      ))}
    </div>
  )
}

function Marquee({ items, reverse, className = '' }) {
  const row = [...items, ...items]
  return (
    <div className={`marq ${className}`}>
      <div className={`marq-in ${reverse ? 'rev' : ''}`}>
        {row.map((x, i) => <span key={i} style={x.color ? { '--c': x.color } : undefined}>{x.name || x}{x.role && <i>{x.role}</i>}</span>)}
      </div>
    </div>
  )
}

function Cursor() {
  const r = useRef()
  useEffect(() => {
    if (matchMedia('(hover: none)').matches) return
    const x = gsap.quickTo(r.current, 'x', { duration: 0.15 })
    const y = gsap.quickTo(r.current, 'y', { duration: 0.15 })
    const mv = (e) => { x(e.clientX); y(e.clientY) }
    addEventListener('mousemove', mv)
    return () => removeEventListener('mousemove', mv)
  }, [])
  return <div ref={r} className="cursor" />
}

/* ---------- loader (GTA 6 police chase) ---------- */
function Loader({ onDone }) {
  const [p, setP] = useState(0)
  const [tip] = useState(() => TIPS[Math.floor(Math.random() * TIPS.length)])
  useEffect(() => {
    const files = ['car.webp', 'hero.webp', 'char_a.webp', 'char_b.webp', 'palm_left.webp', 'palm_right.webp', 'sticker_24hrs.webp', 'vault.webp']
    let n = 0, done = false
    const start = Date.now()
    const finish = () => {
      if (done) return
      done = true
      setP(100)
      const wait = Math.max(450, 950 - (Date.now() - start))
      setTimeout(onDone, wait)
    }
    const hit = () => { n++; setP(Math.round((n / files.length) * 100)); if (n === files.length) finish() }
    files.forEach((f) => { const i = new Image(); i.onload = i.onerror = hit; i.src = IMG(f) })
    const safety = setTimeout(finish, 7000)
    return () => clearTimeout(safety)
  }, [])
  const stars = Math.min(5, Math.max(1, Math.ceil((p / 100) * 5)))
  return (
    <div className="loader" role="status" aria-label="Loading Leonida assets">
      <div className="siren-wash" aria-hidden="true" />
      <div className="loader-hud">
        <span className="mono vcpd"><i />VCPD DISPATCH // PURSUIT IN PROGRESS</span>
        <div className="wanted" aria-label={`Wanted level ${stars} of 5`}>
          {[1, 2, 3, 4, 5].map((s) => <b key={s} className={s <= stars ? 'on' : ''}>★</b>)}
        </div>
      </div>
      <h1 className="grad">{C.name}</h1>
      <div className="chase-lane" aria-hidden="true">
        <div className="chase-road" />
        <div className="cop-unit">
          <div className="cop-beam" />
          <svg viewBox="0 0 180 68" className="cop-svg">
            <rect x="74" y="8" width="16" height="7" rx="2" className="siren-r" />
            <rect x="90" y="8" width="16" height="7" rx="2" className="siren-b" />
            <path d="M18 42 L34 22 L114 18 L148 30 L172 34 L174 52 L12 52 Z" fill="#181c2b" stroke="#8aa4ff" strokeWidth="2" />
            <path d="M46 24 L108 21 L128 31 L42 32 Z" fill="#324670" />
            <rect x="66" y="34" width="44" height="14" fill="#eef4ff" />
            <circle cx="44" cy="52" r="12" fill="#090a0f" stroke="#9fb4ff" strokeWidth="3" />
            <circle cx="138" cy="52" r="12" fill="#090a0f" stroke="#9fb4ff" strokeWidth="3" />
          </svg>
        </div>
        <div className="getaway">
          <div className="tail-glow" />
          <img src={IMG('car.webp')} alt="" className="chase-car" />
        </div>
      </div>
      <div className="bar"><i style={{ width: p + '%' }} /></div>
      <div className="lrow"><span>LOADING LEONIDA ASSETS</span><b>{p}%</b></div>
      <p className="loader-tip">{tip}</p>
    </div>
  )
}

/* ---------- sections ---------- */
function Hero() {
  const ref = useRef()
  const words = C.name.split(' ')
  const last = words.pop()
  const first = words.join(' ')
  useEffect(() => {
    if (matchMedia('(hover: none)').matches) return
    const el = ref.current
    const q = [...el.querySelectorAll('[data-d]')].map((l) => [gsap.quickTo(l, 'x', { duration: 0.9, ease: 'power3' }), gsap.quickTo(l, 'y', { duration: 0.9, ease: 'power3' }), +l.dataset.d])
    const mv = (e) => { const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5; q.forEach(([x, y, d]) => { x(nx * d); y(ny * d * 0.6) }) }
    el.addEventListener('mousemove', mv)
    return () => el.removeEventListener('mousemove', mv)
  }, [])
  return (
    <section id="hero" className="hero" ref={ref}>
      <img className="hero-bg" src={IMG('hero.webp')} alt="" />
      <div className="hero-shade" />
      <div className="rec"><i />REC · {C.cityName} · LIVE</div>
      <img className="sticker" src={IMG('sticker_24hrs.webp')} alt="24 hours" data-d="-18" />
      <h1 className="hero-title" data-d="10">
        <span>{first}</span><span>{last}</span>
      </h1>
      <div className="duo">
        <img src={IMG('char_a.webp')} alt="" data-d="-26" />
        <img src={IMG('char_b.webp')} alt="" data-d="-34" />
      </div>
      <img className="palm pl" src={IMG('palm_left.webp')} alt="" data-d="-46" />
      <img className="palm pr" src={IMG('palm_right.webp')} alt="" data-d="-46" />
      <div className="hero-copy">
        <p className="mono">{C.tagline}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          <Link className="btn" href={C.registrationUrl}>JOIN THE HEIST →</Link>
          <Link className="btn" href="/dashboard" style={{ background: '#fff', color: '#12101A' }}>
            TEAM DASHBOARD →
          </Link>
        </div>
      </div>
      <div className="ticket" data-d="16">
        <small>ENTRY PASS · NO. 0001</small>
        <b>{C.displayDate}</b>
        <span>{C.cityName} · {C.district}</span>
        <Countdown />
        <div className="barcode" />
      </div>
    </section>
  )
}

function About() {
  return (
    <section id="about" className="about">
      <div className="about-l">
        <p className="mono tag">{C.about.missionCode}</p>
        <h2 className="big grad" data-rv>{C.about.title}</h2>
        <h3 data-rv>{C.about.headline}</h3>
        <p data-rv>{C.about.story}</p>
        <div className="stats" data-rv>
          {C.about.stats.map((s) => <div key={s.label}><b><CountUp value={s.value} /></b><span>{s.label}</span></div>)}
        </div>
      </div>
      <div className="polas">
        {[1, 2, 3, 4].map((i) => (
          <figure key={i} className={`pola p${i}`} data-rv>
            <img src={IMG(`feed_${i}.webp`)} alt="" loading="lazy" />
            <figcaption>{CAPS[i - 1]}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

function Tracks() {
  return (
    <section id="tracks" className="tracks">
      <div className="pin">
        <h2 className="big outline">CHOOSE YOUR CHARACTER</h2>
        <div className="track">
          {C.tracks.map((t, i) => (
            <article className="tcard" key={t.id} style={{ '--c': t.color }}>
              <div className="plate"><span>LEONIDA</span><b>{String(i + 1).padStart(2, '0')}</b></div>
              <img src={IMG(t.img || `track_${(i % 5) + 1}.webp`)} alt="" loading="lazy" />
              <small className="mono">{t.tag}</small>
              <h3>{t.title}</h3>
              <p>{t.description}</p>
              <div className="chips">{t.skills.map((s) => <em key={s}>{s}</em>)}</div>
              <div className="bounty">BOUNTY <b>{t.bounty}</b></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Timeline() {
  return (
    <section id="timeline" className="timeline">
      <div className="tl-head">
        <h2 className="big grad">MISSION LOG</h2>
        <p className="mono">{C.displayDate}</p>
      </div>
      <div className="tl-list">
        {C.schedule.map((s, i) => (
          <div className="row" data-rv key={s.checkpoint}>
            <span className="num">{ROMAN[i]}</span>
            <div>
              <small className="mono">{s.day} · {s.time} · {s.checkpoint}</small>
              <h3>{s.title}</h3>
              <p>{s.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Prizes() {
  const rep = 'THE SCORE ★ '.repeat(3)
  return (
    <section id="prizes" className="prizes">
      <div className="vault" data-rv>
        <img src={IMG('vault.webp')} alt="Open vault" loading="lazy" />
        <svg className="spin" viewBox="0 0 200 200" aria-hidden="true">
          <defs><path id="circ" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" /></defs>
          <text><textPath href="#circ" textLength="495">{rep}</textPath></text>
        </svg>
      </div>
      <div className="prize-r">
        <h2 className="big">THE SCORE</h2>
        <p className="payout" data-rv>$<CountUp value={C.prizes.grandTotal.replace('$', '')} /></p>
        {C.prizes.tiers.map((t) => (
          <div className="tier" data-rv key={t.place}>
            <div><small className="mono">{t.place}</small><h3>{t.title}</h3></div>
            <b className="amt">+<CountUp value={t.amount} /></b>
            <ul>{t.perks.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  )
}

function Crew() {
  const all = C.sponsors.flatMap((g) => g.members)
  return (
    <section id="crew" className="crew">
      <h2 className="big">THE CREW</h2>
      <Marquee className="sp" items={all} />
      <Marquee className="sp" reverse items={all} />
    </section>
  )
}

function Feed() {
  return (
    <section id="feed" className="feed">
      <h2 className="big grad">TRENDING IN LEONIDA</h2>
      <div className="feed-row">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div className="phone" key={i}>
            <div className="ph-top"><i />{HANDLES[i - 1]}</div>
            <img src={IMG(`feed_${i}.webp`)} alt="" loading="lazy" />
            <div className="ph-bot">♥ {(i * 1.7 + 2).toFixed(1)}k · 💬 {i * 23}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section id="faq" className="faq">
      <h2 className="big">INTEL</h2>
      <div className="chat">
        {C.faqs.map((f, i) => (
          <div key={f.question} className="qa">
            <button className="q" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{f.question}</button>
            {open === i && <p className="a">{f.answer}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}

function Register() {
  const router = useRouter()
  const [stamp, setStamp] = useState(false)
  const go = () => { setStamp(true); setTimeout(() => router.push(C.registrationUrl), 1100) }
  return (
    <section id="register" className="register">
      <h2 className="huge">JOIN<br />THE HEIST</h2>
      <p className="mono">{C.displayDate} · {C.cityName}</p>
      <button className="btn big-btn" onClick={go}>REGISTER NOW →</button>
      <Link className="mono" href="/dashboard" style={{ textDecoration: 'underline', fontWeight: 700 }}>
        ALREADY REGISTERED? OPEN TEAM DASHBOARD &amp; UPLOAD PPT →
      </Link>
      <div className="res-strip">
        <ResourceBadge label="HACKATHON BROCHURE" url={C.resources?.brochureUrl} />
        <ResourceBadge label="PPT TEMPLATE" url={C.resources?.pptTemplateUrl} />
      </div>
      {stamp && <div className="stamp" onClick={() => setStamp(false)}><b>MISSION<br />PASSED</b><span>RESPECT +</span></div>}
    </section>
  )
}

function Footer() {
  return (
    <footer className="foot">
      <div className="foot-name">{C.name}</div>
      <p>Fan-made hackathon site inspired by open-world games. Not affiliated with Rockstar Games or Take-Two.</p>
    </footer>
  )
}

/* ---------- app ---------- */
export default function App() {
  const [ready, setReady] = useState(false)
  const lenisRef = useRef()

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.globalTimeline.timeScale(100)   // reveals become instant
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const lenis = new Lenis({ lerp: reduce ? 1 : 0.1 })
    lenis.stop()
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(tick); lenis.destroy() }
  }, [])

  useEffect(() => {
    if (!ready) return
    scrollTo(0, 0)
    lenisRef.current && lenisRef.current.start()
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-rv]').forEach((el) =>
        gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } }))

      const stars = gsap.utils.toArray('.star')
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => stars.forEach((el, i) => el.classList.toggle('on', s.progress * 5 > i + 0.2)) })

      const b = document.querySelector('.banner')
      Object.entries(MISSIONS).forEach(([id, txt]) =>
        ScrollTrigger.create({
          trigger: '#' + id, start: 'top 55%', end: 'bottom 55%',
          onToggle: (s) => {
            if (!s.isActive) return
            b.textContent = txt
            gsap.killTweensOf(b)
            gsap.timeline().fromTo(b, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.5 }).to(b, { opacity: 0, duration: 0.6 }, '+=1.8')
          },
        }))

      gsap.matchMedia().add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
        const track = document.querySelector('.track')
        const dist = () => Math.max(0, track.scrollWidth - innerWidth + 120)
        gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.tracks .pin', pin: true, scrub: 0.6, start: 'top top', end: () => '+=' + dist(), invalidateOnRefresh: true, anticipatePin: 1 } })
      })
    })
    const r = setTimeout(() => ScrollTrigger.refresh(), 600)
    return () => { clearTimeout(r); ctx.revert() }
  }, [ready])

  return (
    <>
      {!ready && <Loader onDone={() => setReady(true)} />}
      <div className="grain" />
      <Cursor />
      <div className="hud">
        <div className="money">${C.prizes.grandTotal.replace('$', '')}</div>
        <div className="stars">{[0, 1, 2, 3, 4].map((i) => <i key={i} className="star">★</i>)}</div>
      </div>
      <div className="banner" />
      <main>
        <Hero />
        <Marquee className="mq" items={['BUILD', '★', 'BREAK', '$', 'FIX', '★', 'SHIP', '$', 'PITCH', '★', 'REPEAT', '$']} />
        <About />
        <Tracks />
        <Timeline />
        <HeistBoard />
        <Prizes />
        <Crew />
        <Feed />
        <Faq />
        <Register />
      </main>
      <Footer />
    </>
  )
}
