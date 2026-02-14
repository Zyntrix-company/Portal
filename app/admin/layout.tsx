import type React from "react"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { LayoutDashboard, Users, FolderPlus, Settings, DollarSign } from "lucide-react"
import { AdminSelector } from "@/components/AdminSelector"

import { MobileNav } from "@/components/MobileNav"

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
      {/* Sidebar (Desktop) */}
      <aside className="w-64 bg-white border-r hidden md:flex flex-col sticky top-0 h-screen">
        {/* ... existing sidebar content ... */}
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
          <Link
            href="/admin/tasks"
            className="flex items-center gap-3 px-4 py-2 text-sm font-medium rounded-md hover:bg-slate-100 transition-colors"
          >
            <LayoutDashboard className="w-4 h-4" />
            Tasks
          </Link>
          <Link
            href="/admin/revenue"
            className="flex items-center gap-3 px-4 py-2 text-sm font-medium rounded-md hover:bg-slate-100 transition-colors"
          >
            <DollarSign className="w-4 h-4" />
            Revenue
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
      <main className="flex-1 min-w-0">
        <header className="h-16 bg-white border-b px-4 md:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2 md:gap-4 overflow-hidden">
            <MobileNav />
            <h2 className="font-semibold text-sm md:text-lg text-slate-700 truncate">Internal Workspace</h2>
            <div className="hidden sm:block w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
            <div className="scale-90 md:scale-100 origin-left">
              <AdminSelector />
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-4 shrink-0">
            <span className="hidden sm:inline text-[10px] uppercase tracking-widest font-black text-slate-400">Admin Live</span>
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          </div>
        </header>
        <div className="p-4 md:p-8 max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  )
}
