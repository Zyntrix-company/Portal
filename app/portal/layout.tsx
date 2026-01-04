import type React from "react"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import clientPromise from "@/lib/mongodb"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = await cookies()
  const accessCode = cookieStore.get("zyntrix_access_code")?.value

  if (!accessCode) {
    redirect("/")
  }

  const client = await clientPromise
  const db = client.db("zyntrix")
  const agencyClient = await db.collection("clients").findOne({ accessCode })

  if (!agencyClient) {
    redirect("/")
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50/50">
      <header className="border-b px-6 py-4 flex items-center justify-between bg-white sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <img src="https://www.zyntrix.in/logoo.png" alt="Zyntrix" className="w-8 h-8 object-contain" />
          <span className="font-bold text-xl tracking-tight">Zyntrix Portal</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:block text-right">
            <p className="text-sm font-medium">{agencyClient.name}</p>
            <p className="text-xs text-muted-foreground">{agencyClient.email}</p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link href="/api/auth/logout">Logout</Link>
          </Button>
        </div>
      </header>
      <main className="flex-1 p-6">
        <div className="max-w-5xl mx-auto">{children}</div>
      </main>
      <footer className="border-t py-6 px-6 bg-white">
        <div className="max-w-5xl mx-auto flex justify-between items-center text-xs text-muted-foreground">
          <p>© 2026 Zyntrix Agency</p>
          <p>Support: zyntrix.company@gmail.com</p>
        </div>
      </footer>
    </div>
  )
}
