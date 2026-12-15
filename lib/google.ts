'use client'
import { useEffect } from 'react'
import { getAdditionalUserInfo, getRedirectResult, signInWithPopup, signInWithRedirect, type UserCredential } from 'firebase/auth'
import { track } from './analytics'
import { authError } from './authErrors'
import { getAuthInstance, googleProvider } from './firebase'

// "Continue with Google". Phones and the Home Screen app leave the page and come back
// (a popup often fails there); computers use a popup.
// It only works on phones because Firebase's sign-in pages are served from our own address:
// lib/firebase.ts uses the site's own address, and netlify.toml passes /__/auth/ on to Firebase.

const TRYING = 'tn_google' // set before leaving for Google, so we know to check on the way back

const onPhone = () =>
  /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ||
  window.matchMedia('(display-mode: standalone)').matches

function counted(cred: UserCredential | null) {
  if (cred) track(getAdditionalUserInfo(cred)?.isNewUser ? 'sign_up' : 'login', { method: 'google' })
}

// Returns an error message to show, or '' (also when they just closed Google)
export async function continueWithGoogle(): Promise<string> {
  const auth = getAuthInstance()
  try {
    if (onPhone()) {
      sessionStorage.setItem(TRYING, '1')
      await signInWithRedirect(auth, googleProvider()) // the page leaves here
      return ''
    }
    counted(await signInWithPopup(auth, googleProvider()))
    return ''
  } catch (x) {
    if ((x as { code?: string }).code === 'auth/popup-blocked') {
      sessionStorage.setItem(TRYING, '1')
      await signInWithRedirect(auth, googleProvider())
      return ''
    }
    return authError(x)
  }
}

// On Log in and Create account: finishes a Google sign-in after coming back from Google.
// If it didn't work, says so, instead of quietly showing the form again.
export function useGoogleReturn(onError: (msg: string) => void) {
  useEffect(() => {
    let tried = false
    try {
      tried = sessionStorage.getItem(TRYING) === '1'
      sessionStorage.removeItem(TRYING)
    } catch {}
    getRedirectResult(getAuthInstance())
      .then((cred) => {
        counted(cred)
        if (!cred && tried && !getAuthInstance().currentUser)
          onError("Google sign-in didn't finish. Try again, or log in with your email.")
      })
      .catch((x) => onError(authError(x) || "Google sign-in didn't finish. Try again."))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
