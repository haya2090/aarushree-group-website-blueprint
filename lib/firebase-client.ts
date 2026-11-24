"use client"

import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app"
import { initializeAuth, inMemoryPersistence, type Auth } from "firebase/auth"

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

export const firebaseClientConfigured = Object.values(config).every(Boolean)
let app: FirebaseApp | undefined
let auth: Auth | undefined

export function getFirebaseAuth() {
  if (!firebaseClientConfigured || typeof window === "undefined") return undefined
  app ??= getApps().length ? getApp() : initializeApp(config)
  auth ??= initializeAuth(app, { persistence: inMemoryPersistence })
  return auth
}
