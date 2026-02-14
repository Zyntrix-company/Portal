"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Menu, LayoutDashboard, Users, FolderPlus, Settings, DollarSign, X } from "lucide-react"

export function MobileNav() {
    const [open, setOpen] = useState(false)
    const pathname = usePathname()

    const routes = [
        {
            href: "/admin",
            label: "Dashboard",
            icon: LayoutDashboard,
        },
        {
            href: "/admin/clients",
            label: "Clients",
            icon: Users,
        },
        {
            href: "/admin/projects",
            label: "Projects",
            icon: FolderPlus,
        },
        {
            href: "/admin/tasks",
            label: "Tasks",
            icon: LayoutDashboard,
        },
        {
            href: "/admin/revenue",
            label: "Revenue",
            icon: DollarSign,
        },
        {
            href: "/admin/settings",
            label: "Settings",
            icon: Settings,
        },
    ]

    return (
        <div className="md:hidden">
            <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="mr-2">
                        <Menu className="h-5 w-5" />
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-72">
                    <div className="flex flex-col h-full bg-white">
                        <div className="p-6 border-b flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <img src="https://www.zyntrix.in/logoo.png" alt="Zyntrix" className="w-8 h-8 object-contain" />
                                <span className="font-bold text-xl tracking-tight">Zyntrix</span>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => setOpen(false)}>
                                <X className="h-5 w-5" />
                            </Button>
                        </div>
                        <nav className="flex-1 p-4 space-y-2 mt-4">
                            {routes.map((route) => (
                                <Link
                                    key={route.href}
                                    href={route.href}
                                    onClick={() => setOpen(false)}
                                    className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${pathname === route.href
                                            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                                            : "hover:bg-slate-100 text-slate-600"
                                        }`}
                                >
                                    <route.icon className="w-5 h-5" />
                                    {route.label}
                                </Link>
                            ))}
                        </nav>
                        <div className="p-4 border-t">
                            <Button asChild variant="ghost" className="w-full justify-start text-muted-foreground" onClick={() => setOpen(false)}>
                                <Link href="/">Back to Site</Link>
                            </Button>
                        </div>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    )
}
