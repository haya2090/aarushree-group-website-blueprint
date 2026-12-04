import { redirect } from "next/navigation"
import { getSessionUser, isAdminPhone } from "@/lib/session"

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getSessionUser()
  if (!session) redirect("/login?next=%2Fadmin")
  if (!isAdminPhone(session.phone_number)) redirect("/dashboard")
  return children
}
