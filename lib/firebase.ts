import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Google sign-in must run on the address the app is open on, or phones lose the sign-in on the way back.
// netlify.toml passes /__/auth/ on to Firebase. On your own computer there is no such rule, so the env value is used.
// A new address (e.g. tracenaira.com.ng) needs adding in Firebase (Authorized domains) and in Google Cloud
// (Credentials → Web client → Authorized redirect URIs: https://NEW-ADDRESS/__/auth/handler).
function authDomain() {
  if (typeof window === 'undefined' || /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname))
    return process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
  return window.location.host
}

// Created on first use so the build doesn't need the env vars.
export function app(): FirebaseApp {
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID
  return getApps().length
    ? getApp()
    : initializeApp({
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: authDomain(),
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        appId,
        measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID, // Google Analytics
        // Phone alerts need this. It's the middle part of the app ID (1:THIS:web:...)
        messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || appId?.split(':')[1],
      })
}

export const getAuthInstance = () => getAuth(app())
export const getDb = () => getFirestore(app())
export const googleProvider = () => new GoogleAuthProvider()