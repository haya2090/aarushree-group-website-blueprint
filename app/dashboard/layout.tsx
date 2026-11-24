import { redirect } from "next/navigation"
import { getSessionUser } from "@/lib/session"

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getSessionUser()
  if (!session) redirect("/login?next=%2Fdashboard")
  return children
}
