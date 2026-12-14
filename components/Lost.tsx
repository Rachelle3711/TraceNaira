'use client'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from './AuthProvider'
import { Brand } from './Brand'
import { cameFromApp } from '@/lib/navHistory'
import { withNext } from '@/lib/next'

// Pages with nothing to show: they say why, and always offer a way out.

const Svg = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" className="ic" aria-hidden>{children}</svg>
)

function Lost({ top, title, icon, head, text, children }: {
  top: ReactNode
  title: string
  icon: ReactNode
  head: string
  text: string
  children: ReactNode // the two buttons
}) {
  const { user } = useAuth()
  return (
    <div className={`tk lost${user ? '' : ' guest'}`}>
      <header className="hs-top sl-top lost-top">
        {top}
        <h1>{title}</h1>
      </header>
      <section className="tk-card hm-clear">
        <span className="lost-ic">{icon}</span>
        <b>{head}</b>
        <p>{text}</p>
      </section>
      <div className="lost-foot">{children}</div>
    </div>
  )
}

// Logged in: Home. Guests: the welcome screen.
const useHome = () => (useAuth().user ? '/home' : '/')

// A case (or its dispute slip) that isn't on this phone or in this account
export function CaseMissing({ id }: { id: string }) {
  const { user } = useAuth()
  const router = useRouter()
  const home = useHome()
  return (
    <Lost
      top={
        <button
          className="tk-round"
          aria-label="Back"
          onClick={() => (cameFromApp() ? router.back() : router.replace(home))}
        >
          <Svg><path d="m15 18-6-6 6-6" /></Svg>
        </button>
      }
      title="Your case"
      icon={<Svg><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>}
      head="We can't find this case here"
      text={user ? "It may have been cleared, or it's in another account." : 'If you saved it to an account, log in to see it.'}
    >
      {user ? (
        <Link className="tk-btn" href="/history">See my cases</Link>
      ) : (
        <Link className="tk-btn" href={withNext('/login', `/case/${id}`)}>Log in</Link>
      )}
      <Link className="tk-btn ol" href={home}>Go to home</Link>
    </Lost>
  )
}

// Any address that doesn't exist (see app/not-found.tsx)
export function PageMissing() {
  const home = useHome()
  return (
    <Lost
      top={<Brand />}
      title="Page not found"
      icon={<Svg><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></Svg>}
      head="This page isn't here"
      text="The link may be old or mistyped. Your cases are safe."
    >
      <Link className="tk-btn" href={home}>Go to home</Link>
      <Link className="tk-btn ol" href="/report">Report a failed transaction</Link>
    </Lost>
  )
}
