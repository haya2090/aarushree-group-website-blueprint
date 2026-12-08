import { Suspense } from "react"
import { EmailAuthForm } from "@/components/email-auth-form"
export default function LoginPage() { return <Suspense fallback={<main className="auth-page"><p>Loading secure sign-in…</p></main>}><EmailAuthForm mode="login" /></Suspense> }
