import { redirect } from "next/navigation"
import { getSessionUser, isAdminUser } from "@/lib/session"

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getSessionUser()
  if (!session) redirect("/login?next=%2Fadmin")
  if (!isAdminUser(session)) redirect("/dashboard")
  return children
}
