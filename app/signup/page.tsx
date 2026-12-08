import { Suspense } from "react"
import { EmailAuthForm } from "@/components/email-auth-form"
export default function SignupPage() { return <Suspense fallback={<main className="auth-page"><p>Loading account setup…</p></main>}><EmailAuthForm mode="signup" /></Suspense> }
