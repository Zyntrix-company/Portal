import type React from "react"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { LayoutDashboard, Users, FolderPlus, Settings } from "lucide-react"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = await cookies()
  const isVerified = cookieStore.get("zyntrix_admin_verified")?.value === "true"

  if (!isVerified) {
    redirect("/admin-login")
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r hidden md:flex flex-col sticky top-0 h-screen">
        <div className="p-6 border-b flex items-center gap-2">
          <img src="https://www.zyntrix.in/logoo.png" alt="Zyntrix" className="w-8 h-8 object-contain" />
          <span className="font-bold text-xl tracking-tight">Zyntrix Admin</span>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link
            href="/admin"
            className="flex items-center gap-3 px-4 py-2 text-sm font-medium rounded-md hover:bg-slate-100 transition-colors"
          >
            <LayoutDashboard className="w-4 h-4" />
            Dashboard
          </Link>
          <Link
            href="/admin/clients"
            className="flex items-center gap-3 px-4 py-2 text-sm font-medium rounded-md hover:bg-slate-100 transition-colors"
          >
            <Users className="w-4 h-4" />
            Clients
          </Link>
          <Link
            href="/admin/projects"
            className="flex items-center gap-3 px-4 py-2 text-sm font-medium rounded-md hover:bg-slate-100 transition-colors"
          >
            <FolderPlus className="w-4 h-4" />
            Projects
          </Link>
          <div className="pt-4 mt-4 border-t">
            <Link
              href="/admin/settings"
              className="flex items-center gap-3 px-4 py-2 text-sm font-medium rounded-md hover:bg-slate-100 transition-colors"
            >
              <Settings className="w-4 h-4" />
              Settings
            </Link>
          </div>
        </nav>
        <div className="p-4 border-t">
          <Button asChild variant="ghost" className="w-full justify-start text-muted-foreground">
            <Link href="/">Back to Site</Link>
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1">
        <header className="h-16 bg-white border-b px-8 flex items-center justify-between sticky top-0 z-10">
          <h2 className="font-semibold text-lg">Internal Workspace</h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Admin Mode</span>
            <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300" />
          </div>
        </header>
        <div className="p-8 max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  )
}
