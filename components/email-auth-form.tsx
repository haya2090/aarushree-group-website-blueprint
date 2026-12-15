"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, ArrowUpRight, MailCheck, ShieldCheck } from "lucide-react"
import { SiteHeader } from "@/components/site-chrome"
import { createClient } from "@/lib/supabase/client"

type EmailAuthFormProps = { mode: "login" | "signup" }

const sendCodeError = "We couldn’t send a code. Check your email address and try again."
const rateLimitError = "Too many code requests. Please wait a minute and try again."
const invalidCodeError = "That code isn’t valid or has expired. Request a new code and try again."
const sendCodeErrorsByCode: Record<string, string> = {
  email_address_invalid: "Enter a valid email address.",
  email_address_not_authorized:
    "We can’t send sign-in codes to this address yet. Use an approved email address or contact the Aarushree team.",
  over_email_send_rate_limit: rateLimitError,
  over_request_rate_limit: rateLimitError,
}

function getRedirectPath(search: string) {
  const requested = new URLSearchParams(search).get("next")
  return requested?.startsWith("/") && !requested.startsWith("//") ? requested : "/dashboard"
}

export function EmailAuthForm({ mode }: EmailAuthFormProps) {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")

  async function requestCode(address: string) {
    const { error: sendError } = await createClient().auth.signInWithOtp({
      email: address,
      options: {
        shouldCreateUser: mode === "signup",
        data: mode === "signup" ? { name: name.trim() } : undefined,
      },
    })
    if (sendError) {
      const knownMessage = sendError.code ? sendCodeErrorsByCode[sendError.code] : undefined
      console.error("Supabase OTP Error:", sendError)
      setError(knownMessage ?? ("OTP error (" + sendError.status + "): " + sendError.message))
      return false
    }
    return true
  }

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")

    if (mode === "signup" && name.trim().length < 2) {
      setError("Enter your full name to create an account.")
      return
    }


    const address = email.trim()
    setPending(true)
    const sent = await requestCode(address)
    setPending(false)

    if (sent) {
      setCode("")
      setPendingEmail(address)
    }
  }

  async function resendCode() {
    if (!pendingEmail) return
    setError("")
    setPending(true)
    await requestCode(pendingEmail)
    setPending(false)
  }

  async function submitCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!pendingEmail) return
    setError("")
    setPending(true)
    const { error: verifyError } = await createClient().auth.verifyOtp({
      email: pendingEmail,
      token: code.trim(),
      type: "email",
    })
    setPending(false)
    if (verifyError) {
      setError(invalidCodeError)
      return
    }
    router.replace(getRedirectPath(window.location.search))
    router.refresh()
  }

  function changeEmail() {
    setError("")
    setCode("")
    setPendingEmail(null)
  }

  if (pendingEmail) {
    return (
      <>
        <SiteHeader overlay />
        <main className="auth-page">
          <Link className="auth-back" href="/"><ArrowLeft aria-hidden="true" /> Back to Aarushree Group</Link>
          <section className="auth-card" aria-labelledby="auth-heading">
            <div className="auth-emblem"><MailCheck aria-hidden="true" /></div>
            <span className="section-kicker">AARUSHREE GROUP · CLIENT ACCOUNT</span>
            <h1 id="auth-heading">Enter your code.</h1>
            <p className="auth-intro">We sent a 6-digit code to {pendingEmail}. It expires soon, so enter it while it&apos;s fresh.</p>
            <form className="portal-form" onSubmit={submitCode}>
              <label>
                Verification code
                <input
                  value={code}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  required
                />
              </label>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="portal-button" type="submit" disabled={pending || code.length !== 6}>
                {pending ? "Please wait…" : "Verify and continue"}
                <ArrowUpRight aria-hidden="true" />
              </button>
            </form>
            <p className="auth-switch">
              <button type="button" className="cursor-pointer bg-transparent p-0 underline underline-offset-4 [color:inherit] [font:inherit]" onClick={resendCode} disabled={pending}>
                Send a new code
              </button>
              {" · "}
              <button type="button" className="cursor-pointer bg-transparent p-0 underline underline-offset-4 [color:inherit] [font:inherit]" onClick={changeEmail}>
                Use a different email
              </button>
            </p>
          </section>
        </main>
      </>
    )
  }

  return (
    <>
      <SiteHeader overlay />
      <main className="auth-page">
        <Link className="auth-back" href="/"><ArrowLeft aria-hidden="true" /> Back to Aarushree Group</Link>
        <section className="auth-card" aria-labelledby="auth-heading">
          <div className="auth-emblem"><ShieldCheck aria-hidden="true" /></div>
          <span className="section-kicker">AARUSHREE GROUP · CLIENT ACCOUNT</span>
          <h1 id="auth-heading">{mode === "signup" ? "Start your property journey." : "Welcome back."}</h1>
          <p className="auth-intro">
            {mode === "signup"
              ? "Create an account with your email. We’ll send a code to confirm it’s you."
              : "Sign in securely with your email. We’ll send a code to confirm it’s you."}
          </p>
          <form className="portal-form" onSubmit={submitEmail}>
            {mode === "signup" && (
              <label>
                Full name
                <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required minLength={2} maxLength={100} />
              </label>
            )}
            <label>
              Email
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" inputMode="email" required maxLength={160} />
            </label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="portal-button" type="submit" disabled={pending}>
              {pending ? "Please wait…" : "Send code"}
              <ArrowUpRight aria-hidden="true" />
            </button>
          </form>
          <p className="auth-switch">
            {mode === "signup" ? <>Already have an account? <Link href="/login">Log in</Link></> : <>New to Aarushree? <Link href="/signup">Create an account</Link></>}
          </p>
          <p className="auth-terms">By continuing, you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.</p>
        </section>
      </main>
    </>
  )
}



