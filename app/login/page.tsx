import { Suspense } from "react"
import { PhoneAuthForm } from "@/components/phone-auth-form"
export default function LoginPage() { return <Suspense fallback={<main className="auth-page"><p>Loading secure sign-in…</p></main>}><PhoneAuthForm mode="login" /></Suspense> }
