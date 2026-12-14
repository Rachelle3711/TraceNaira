'use client'
import { useState } from 'react'
import Link from 'next/link'
import { track, useUsage } from '@/lib/analytics'

// Asks once, on the welcome screen and Home, whether we may count how the app is used.
// Nothing is counted until they tap Allow. Ignoring the card means no.
export function UsageAsk() {
  const [usage, setUsage] = useUsage()
  const [thanks, setThanks] = useState(false)
  if (thanks) return <p className="us-thanks" role="status">Thank you.</p>
  if (usage !== 'ask') return null

  function allow() {
    setUsage('yes')
    track('page_view') // this screen opened before they said yes
    setThanks(true)
  }

  return (
    <section className="us-card" aria-label="Help us improve TraceNaira">
      <b>Help us improve TraceNaira?</b>
      <p>
        Let us count which screens and buttons get used, with Google Analytics cookies. Never your name or amounts.{' '}
        <Link href="/privacy">Privacy policy</Link>
      </p>
      <div>
        <button className="tk-btn ol" onClick={() => setUsage('no')}>No thanks</button>
        <button className="tk-btn ol" onClick={allow}>Allow</button>
      </div>
    </section>
  )
}

// The same choice as a switch, in Profile and on the Privacy page (guests have no Profile)
export function UsageSwitch() {
  const [usage, setUsage] = useUsage()
  if (!usage) return null
  const on = usage === 'yes'
  return (
    <div className="pf-row plain us-row">
      <span className="pf-ic">
        <svg viewBox="0 0 24 24" className="ic" aria-hidden><path d="M5 20v-7M12 20V5M19 20v-10" /></svg>
      </span>
      <span className="pf-txt">
        <b>Share app usage</b>
        <small>Helps us improve the app</small>
      </span>
      <button
        role="switch"
        aria-checked={on}
        aria-label="Share app usage"
        className={`pf-toggle${on ? ' on' : ''}`}
        onClick={() => setUsage(on ? 'no' : 'yes')}
      >
        <i />
      </button>
    </div>
  )
}
