import { Suspense } from "react"
import { PhoneAuthForm } from "@/components/phone-auth-form"
export default function SignupPage() { return <Suspense fallback={<main className="auth-page"><p>Loading account setup…</p></main>}><PhoneAuthForm mode="signup" /></Suspense> }
