"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { RecaptchaVerifier, signInWithPhoneNumber, type ConfirmationResult } from "firebase/auth"
import Link from "next/link"
import { ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react"
import { SiteHeader } from "@/components/site-chrome"
import { firebaseClientConfigured, getFirebaseAuth } from "@/lib/firebase-client"

type PhoneAuthFormProps = { mode: "login" | "signup" }

export function PhoneAuthForm({ mode }: PhoneAuthFormProps) {
  const router = useRouter()
  const captchaContainer = useRef<HTMLDivElement>(null)
  const verifier = useRef<RecaptchaVerifier | null>(null)
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null)
  const [phone, setPhone] = useState("")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [resendIn, setResendIn] = useState(0)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (resendIn < 1) return
    const timer = window.setTimeout(() => setResendIn((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendIn])

  useEffect(() => () => verifier.current?.clear(), [])

  async function sendCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    if (mode === "signup" && name.trim().length < 2) return setError("Enter your full name to create an account.")
    if (!/^\+[1-9]\d{7,14}$/.test(phone.replace(/[\s()-]/g, ""))) return setError("Enter your mobile number with country code, for example +91 98765 43210.")
    const auth = getFirebaseAuth()
    if (!auth || !captchaContainer.current) return setError("Firebase Phone Auth is not configured yet. Add the Firebase settings in Vercel Vars and enable Phone sign-in.")
    setPending(true)
    try {
      verifier.current?.clear()
      verifier.current = new RecaptchaVerifier(auth, captchaContainer.current, { size: "normal" })
      const result = await signInWithPhoneNumber(auth, phone.replace(/[\s()-]/g, ""), verifier.current)
      setConfirmation(result)
      setResendIn(30)
    } catch (cause) {
      verifier.current?.clear()
      verifier.current = null
      const code = cause && typeof cause === "object" && "code" in cause ? String(cause.code) : ""
      if (code.includes("too-many-requests")) setError("Firebase has temporarily limited verification attempts. Please wait before trying again.")
      else if (code.includes("invalid-phone-number")) setError("Enter a valid mobile number with country code.")
      else setError("We couldn’t send the code. Check your number and try again.")
    } finally {
      setPending(false)
    }
  }

  async function verifyCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!confirmation || !/^\d{6}$/.test(code)) return setError("Enter the six-digit code sent to your mobile.")
    setPending(true)
    setError("")
    try {
      const result = await confirmation.confirm(code)
      const idToken = await result.user.getIdToken()
      const response = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ idToken, name: name.trim(), email: email.trim() }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error ?? "Couldn’t start your secure session.")
      const requestedPath = new URLSearchParams(window.location.search).get("next")
      const next = requestedPath?.startsWith("/") && !requestedPath.startsWith("//") ? requestedPath : "/dashboard"
      router.replace(next)
      router.refresh()
    } catch (cause) {
      const code = cause && typeof cause === "object" && "code" in cause ? String(cause.code) : ""
      setError(code.includes("invalid-verification-code") ? "That code doesn’t match. Check it and try again." : cause instanceof Error ? cause.message : "We couldn’t verify that code.")
    } finally {
      setPending(false)
    }
  }

  async function resendCode() {
    if (resendIn > 0 || pending) return
    setConfirmation(null)
    setCode("")
    setError("")
    const auth = getFirebaseAuth()
    if (!auth || !captchaContainer.current) return
    setPending(true)
    try {
      verifier.current?.clear()
      verifier.current = new RecaptchaVerifier(auth, captchaContainer.current, { size: "normal" })
      setConfirmation(await signInWithPhoneNumber(auth, phone.replace(/[\s()-]/g, ""), verifier.current))
      setResendIn(30)
    } catch {
      setError("We couldn’t resend the code. Please try again shortly.")
    } finally {
      setPending(false)
    }
  }

  return <>
    <SiteHeader overlay />
    <main className="auth-page">
    <Link className="auth-back" href="/"><ArrowLeft aria-hidden="true" /> Back to Aarushree Group</Link>
    <section className="auth-card" aria-labelledby="auth-heading">
      <div className="auth-emblem"><ShieldCheck aria-hidden="true" /></div>
      <span className="section-kicker">AARUSHREE GROUP · CLIENT ACCOUNT</span>
      <h1 id="auth-heading">{confirmation ? "Verify your number." : mode === "signup" ? "Start your property journey." : "Welcome back."}</h1>
      <p className="auth-intro">{confirmation ? `Enter the one-time code sent to ${phone}.` : "Sign in securely with your mobile number. We’ll send a one-time verification code."}</p>
      {!firebaseClientConfigured && <p className="setup-notice" role="status">Phone verification is awaiting Firebase project settings. The sign-in flow will activate when Firebase Phone Auth is configured.</p>}
      {!confirmation ? <form className="portal-form" onSubmit={sendCode}>
        {mode === "signup" && <label>Full name<input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required minLength={2} maxLength={100} /></label>}
        <label>Mobile number<input value={phone} onChange={(event) => setPhone(event.target.value)} type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" required /></label>
        {mode === "signup" && <label>Email <span className="optional-label">optional</span><input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" maxLength={160} /></label>}
        <div ref={captchaContainer} className="captcha-container" />
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="portal-button" type="submit" disabled={pending}>{pending ? "Sending code…" : "Send verification code"}<ArrowUpRight aria-hidden="true" /></button>
      </form> : <form className="portal-form" onSubmit={verifyCode}>
        <label>Six-digit verification code<input value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="portal-button" type="submit" disabled={pending}>{pending ? "Verifying…" : "Verify and continue"}<ArrowUpRight aria-hidden="true" /></button>
        <div className="auth-inline-actions"><button type="button" onClick={() => { setConfirmation(null); setCode(""); setError(""); verifier.current?.clear(); verifier.current = null }}>Change mobile number</button><button type="button" onClick={resendCode} disabled={pending || resendIn > 0}>{resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}</button></div>
      </form>}
      <p className="auth-switch">{mode === "signup" ? <>Already have an account? <Link href="/login">Log in</Link></> : <>New to Aarushree? <Link href="/signup">Create an account</Link></>}</p>
      <p className="auth-terms">By continuing, you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.</p>
    </section>
    </main>
  </>
}
