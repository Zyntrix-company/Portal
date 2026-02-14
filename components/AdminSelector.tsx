"use client"

import { useState, useEffect } from "react"
import { ChevronDown, User } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

const ADMINS = [
    { name: "Vansh", color: "blue", shade: "bg-blue-100", text: "text-blue-700" },
    { name: "Pooja", color: "rose", shade: "bg-rose-100", text: "text-rose-700" },
]

export function AdminSelector() {
    const [activeAdmin, setActiveAdmin] = useState<string | null>(null)
    const router = useRouter()

    useEffect(() => {
        const savedAdmin = document.cookie
            .split("; ")
            .find((row) => row.startsWith("zyntrix_active_admin="))
            ?.split("=")[1]

        if (savedAdmin) {
            setActiveAdmin(decodeURIComponent(savedAdmin))
        } else {
            // Default to Vansh if none selected
            handleSelect("Vansh")
        }
    }, [])

    const handleSelect = (name: string) => {
        setActiveAdmin(name)
        document.cookie = `zyntrix_active_admin=${encodeURIComponent(name)}; path=/; max-age=${60 * 60 * 24 * 30}`
        router.refresh()
    }

    const currentAdmin = ADMINS.find(a => a.name === activeAdmin) || ADMINS[0]

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" className={`gap-2 ${currentAdmin.shade} ${currentAdmin.text} border-transparent hover:${currentAdmin.shade} hover:${currentAdmin.text}`}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center bg-white shadow-sm font-bold text-[10px]`}>
                        {currentAdmin.name.charAt(0)}
                    </div>
                    <span className="font-semibold text-sm">{currentAdmin.name}</span>
                    <ChevronDown className="w-4 h-4 opacity-50" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 p-1">
                {ADMINS.map((admin) => (
                    <DropdownMenuItem
                        key={admin.name}
                        onClick={() => handleSelect(admin.name)}
                        className="flex items-center gap-2 cursor-pointer"
                    >
                        <div className={`w-6 h-6 rounded-full ${admin.shade} ${admin.text} flex items-center justify-center font-bold text-[10px]`}>
                            {admin.name.charAt(0)}
                        </div>
                        <span className="font-medium">{admin.name}</span>
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
