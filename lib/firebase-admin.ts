import "server-only"

import { cert, getApps, initializeApp, type App } from "firebase-admin/app"
import { getAuth } from "firebase-admin/auth"
import { getFirestore } from "firebase-admin/firestore"
import { getStorage } from "firebase-admin/storage"

export class FirebaseNotConfiguredError extends Error {
  constructor() {
    super("Firebase server credentials are not configured.")
    this.name = "FirebaseNotConfiguredError"
  }
}

export function isFirebaseServerConfigured() {
  return Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)
}

export function getFirebaseAdmin() {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON
  if (!serviceAccount) throw new FirebaseNotConfiguredError()

  let credentials: { project_id: string; client_email: string; private_key: string }
  try {
    credentials = JSON.parse(serviceAccount)
  } catch {
    throw new Error("Firebase service-account JSON is invalid.")
  }

  const app: App = getApps()[0] ?? initializeApp({
    credential: cert({
      projectId: credentials.project_id,
      clientEmail: credentials.client_email,
      privateKey: credentials.private_key.replace(/\\n/g, "\n"),
    }),
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  })

  return {
    app,
    auth: getAuth(app),
    db: getFirestore(app),
    storage: getStorage(app),
  }
}
