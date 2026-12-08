"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth"
import { ArrowLeft, ArrowUpRight, MailCheck, ShieldCheck } from "lucide-react"
import { SiteHeader } from "@/components/site-chrome"
import { firebaseClientConfigured, getFirebaseAuth } from "@/lib/firebase-client"

type EmailAuthFormProps = { mode: "login" | "signup" }

const fallbackError = "We couldn’t sign you in. Please try again."
const firebaseErrorMessages: Record<string, string> = {
  "auth/invalid-credential": "That email or password doesn’t match our records.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/email-already-in-use": "An account already exists for this email. Log in instead.",
  "auth/weak-password": "Use at least 8 characters for your password.",
  "auth/too-many-requests": "Too many attempts. Please wait a few minutes and try again.",
  "auth/network-request-failed": "Network error. Check your connection and try again.",
}

function getErrorCode(cause: unknown) {
  return cause && typeof cause === "object" && "code" in cause ? String(cause.code) : ""
}

function getRedirectPath(search: string) {
  const requested = new URLSearchParams(search).get("next")
  return requested?.startsWith("/") && !requested.startsWith("//") ? requested : "/dashboard"
}

export function EmailAuthForm({ mode }: EmailAuthFormProps) {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const [resetting, setResetting] = useState(false)
  const [resetSentTo, setResetSentTo] = useState<string | null>(null)

  async function createSession(idToken: string) {
    const response = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ idToken }),
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error ?? "Couldn’t start your secure session.")
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    if (mode === "signup" && name.trim().length < 2) return setError("Enter your full name to create an account.")
    const auth = getFirebaseAuth()
    if (!auth) return setError("Email sign-in is not configured yet. Add the Firebase settings in Vercel Vars.")
    const trimmedEmail = email.trim()
    setPending(true)
    try {
      if (mode === "signup") {
        const { user } = await createUserWithEmailAndPassword(auth, trimmedEmail, password)
        await updateProfile(user, { displayName: name.trim() })
        await sendEmailVerification(user)
        await signOut(auth)
        setPendingEmail(trimmedEmail)
        return
      }
      const { user } = await signInWithEmailAndPassword(auth, trimmedEmail, password)
      if (!user.emailVerified) {
        await sendEmailVerification(user)
        await signOut(auth)
        setPendingEmail(trimmedEmail)
        return
      }
      await createSession(await user.getIdToken())
      router.replace(getRedirectPath(window.location.search))
      router.refresh()
    } catch (cause) {
      const code = getErrorCode(cause)
      setError(firebaseErrorMessages[code] ?? (!code && cause instanceof Error ? cause.message : fallbackError))
    } finally {
      setPending(false)
    }
  }

  async function requestPasswordReset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    const auth = getFirebaseAuth()
    if (!auth) return setError("Email sign-in is not configured yet. Add the Firebase settings in Vercel Vars.")
    const trimmedEmail = email.trim()
    setPending(true)
    try {
      await sendPasswordResetEmail(auth, trimmedEmail)
      setResetSentTo(trimmedEmail)
    } catch (cause) {
      const code = getErrorCode(cause)
      if (code === "auth/user-not-found") return setResetSentTo(trimmedEmail)
      setError(firebaseErrorMessages[code] ?? (!code && cause instanceof Error ? cause.message : fallbackError))
    } finally {
      setPending(false)
    }
  }

  if (resetSentTo) return <>
    <SiteHeader overlay />
    <main className="auth-page">
      <Link className="auth-back" href="/"><ArrowLeft aria-hidden="true" /> Back to Aarushree Group</Link>
      <section className="auth-card" aria-labelledby="auth-heading">
        <div className="auth-emblem"><MailCheck aria-hidden="true" /></div>
        <span className="section-kicker">AARUSHREE GROUP · CLIENT ACCOUNT</span>
        <h1 id="auth-heading">Check your inbox.</h1>
        <p className="auth-intro">If an account exists for {resetSentTo}, we sent a link to reset its password.</p>
        <Link className="portal-button" href="/login">Back to log in<ArrowUpRight aria-hidden="true" /></Link>
      </section>
    </main>
  </>

  if (pendingEmail) return <>
    <SiteHeader overlay />
    <main className="auth-page">
      <Link className="auth-back" href="/"><ArrowLeft aria-hidden="true" /> Back to Aarushree Group</Link>
      <section className="auth-card" aria-labelledby="auth-heading">
        <div className="auth-emblem"><MailCheck aria-hidden="true" /></div>
        <span className="section-kicker">AARUSHREE GROUP · CLIENT ACCOUNT</span>
        <h1 id="auth-heading">Check your inbox.</h1>
        <p className="auth-intro">We sent a verification link to {pendingEmail}. Open it to activate your account, then log in to access your dashboard.</p>
        <Link className="portal-button" href="/login">Go to log in<ArrowUpRight aria-hidden="true" /></Link>
        <p className="auth-terms">Didn’t get the email? Check your spam folder, or log in again and we’ll send a new link.</p>
      </section>
    </main>
  </>

  if (resetting) return <>
    <SiteHeader overlay />
    <main className="auth-page">
      <Link className="auth-back" href="/"><ArrowLeft aria-hidden="true" /> Back to Aarushree Group</Link>
      <section className="auth-card" aria-labelledby="auth-heading">
        <div className="auth-emblem"><ShieldCheck aria-hidden="true" /></div>
        <span className="section-kicker">AARUSHREE GROUP · CLIENT ACCOUNT</span>
        <h1 id="auth-heading">Reset your password.</h1>
        <p className="auth-intro">Enter the email on your account and we&apos;ll send a link to choose a new password.</p>
        <form className="portal-form" onSubmit={requestPasswordReset}>
          <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" inputMode="email" required maxLength={160} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="portal-button" type="submit" disabled={pending}>{pending ? "Please wait…" : "Send reset link"}<ArrowUpRight aria-hidden="true" /></button>
        </form>
        <p className="auth-switch"><button type="button" className="cursor-pointer bg-transparent p-0 underline underline-offset-4 [color:inherit] [font:inherit]" onClick={() => { setError(""); setResetting(false) }}>Back to log in</button></p>
      </section>
    </main>
  </>

  return <>
    <SiteHeader overlay />
    <main className="auth-page">
      <Link className="auth-back" href="/"><ArrowLeft aria-hidden="true" /> Back to Aarushree Group</Link>
      <section className="auth-card" aria-labelledby="auth-heading">
        <div className="auth-emblem"><ShieldCheck aria-hidden="true" /></div>
        <span className="section-kicker">AARUSHREE GROUP · CLIENT ACCOUNT</span>
        <h1 id="auth-heading">{mode === "signup" ? "Start your property journey." : "Welcome back."}</h1>
        <p className="auth-intro">{mode === "signup" ? "Create an account with your email. We’ll send a link to verify it." : "Log in with your email and password."}</p>
        {!firebaseClientConfigured && <p className="setup-notice" role="status">Email sign-in is awaiting Firebase project settings.</p>}
        <form className="portal-form" onSubmit={submit}>
          {mode === "signup" && <label>Full name<input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required minLength={2} maxLength={100} /></label>}
          <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" inputMode="email" required maxLength={160} /></label>
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={mode === "signup" ? 8 : 6} maxLength={128} /></label>
          {mode === "login" && <p className="auth-switch"><button type="button" className="cursor-pointer bg-transparent p-0 underline underline-offset-4 [color:inherit] [font:inherit]" onClick={() => { setError(""); setResetting(true) }}>Forgot password?</button></p>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="portal-button" type="submit" disabled={pending}>{pending ? "Please wait…" : mode === "signup" ? "Create account" : "Log in"}<ArrowUpRight aria-hidden="true" /></button>
        </form>
        <p className="auth-switch">{mode === "signup" ? <>Already have an account? <Link href="/login">Log in</Link></> : <>New to Aarushree? <Link href="/signup">Create an account</Link></>}</p>
        <p className="auth-terms">By continuing, you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.</p>
      </section>
    </main>
  </>
}
