import { useEffect, useState } from 'react'
import { app } from './firebase'

// Counts how the app is used (Google Analytics), so we know what to improve.
// Never send names, emails, phone numbers, amounts, Session IDs or case IDs from here.
// Nothing loads or is sent until the person taps Allow (components/UsageAsk.tsx).
// Off when NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID is missing, e.g. on your own computer.

type Params = Record<string, string | boolean>

// The person's answer, kept on this phone. 'ask' = not answered yet, which counts as no.
export type Usage = 'ask' | 'yes' | 'no'
const KEY = 'tn_usage'
const EVENT = 'tn-usage-change'
const ID = process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
let answer: Usage = 'ask' // used when the browser blocks storage

function readUsage(): Usage {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'yes' || v === 'no' ? v : answer
  } catch {
    return answer
  }
}

function saveUsage(v: 'yes' | 'no') {
  answer = v
  try {
    localStorage.setItem(KEY, v)
  } catch {}
  ready?.then((x) => {
    x?.fb.setAnalyticsCollectionEnabled(x.analytics, v === 'yes')
    if (v === 'no') clearCookies()
  }).catch(() => {})
  if (v === 'no') clearCookies()
  window.dispatchEvent(new Event(EVENT))
}

// Removes Google Analytics' cookies (_ga and _ga_...) when someone switches it off
function clearCookies() {
  const parts = window.location.hostname.split('.')
  for (const c of document.cookie.split('; ')) {
    const name = c.split('=')[0]
    if (name !== '_ga' && !name.startsWith('_ga_')) continue
    document.cookie = `${name}=; path=/; max-age=0`
    parts.forEach((_, i) => {
      document.cookie = `${name}=; path=/; max-age=0; domain=${parts.slice(i).join('.')}`
    })
  }
}

// null until the page has loaded, and always when analytics isn't set up: then there's nothing to ask
export function useUsage(): [Usage | null, (v: 'yes' | 'no') => void] {
  const [usage, setUsage] = useState<Usage | null>(null)
  useEffect(() => {
    if (!ID) return
    const load = () => setUsage(readUsage())
    load()
    window.addEventListener(EVENT, load)
    window.addEventListener('storage', load)
    return () => {
      window.removeEventListener(EVENT, load)
      window.removeEventListener('storage', load)
    }
  }, [])
  return [usage, saveUsage]
}

// /case/abc123/journey → /case/[id]/journey
const cleanPath = (path: string) => path.replace(/^\/case\/[^/]+/, '/case/[id]')

// Google Analytics adds the page address to every event. Ours can hold a case ID or an email
// (/forgot?email=...), so send a cleaned one. utm_ tags stay: they say which post a visit came from.
function page() {
  const { origin, pathname, search } = window.location
  const utm = [...new URLSearchParams(search)].filter(([k]) => k.startsWith('utm_'))
  const query = utm.length ? `?${new URLSearchParams(utm)}` : ''
  const ref = document.referrer
  return {
    page_location: origin + cleanPath(pathname) + query,
    page_path: cleanPath(pathname),
    page_referrer: ref.startsWith(origin) ? origin : ref,
    page_title: 'TraceNaira',
  }
}

// Loaded on first use, so it doesn't slow down opening the app
let ready: ReturnType<typeof load> | undefined
async function load() {
  const fb = await import('firebase/analytics')
  if (!(await fb.isSupported())) return null
  const analytics = fb.initializeAnalytics(app(), {
    config: {
      ...page(),
      send_page_view: false, // NavTracker sends these
      allow_google_signals: false, // no ads features
      allow_ad_personalization_signals: false,
    },
  })
  return { fb, analytics }
}

// Never throws and never waits: a blocked or failed event must not affect the app
export function track(name: string, params: Params = {}) {
  if (typeof window === 'undefined' || !ID || readUsage() !== 'yes') return
  const where = page() // read now, before the person moves to another page
  ready ??= load()
  ready
    .then((x) => {
      if (!x || readUsage() !== 'yes') return // they may have switched it off while it loaded
      x.fb.setDefaultEventParameters(where) // also covers events Google sends by itself
      x.fb.logEvent(x.analytics, name, { ...where, ...params })
    })
    .catch(() => {})
}
