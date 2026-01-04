import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { Shield } from "lucide-react"

async function verifyAdmin(formData: FormData) {
    "use server"
    const pin = formData.get("pin") as string
    if (pin === "32123") {
        const cookieStore = await cookies()
        cookieStore.set("zyntrix_admin_verified", "true", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            path: "/",
            maxAge: 60 * 60 * 24 * 7 // 1 week
        })
        redirect("/admin")
    }
}

export default async function AdminLoginPage() {
    const cookieStore = await cookies()
    const isVerified = cookieStore.get("zyntrix_admin_verified")?.value === "true"

    if (isVerified) {
        redirect("/admin")
    }

    return (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 font-sans">
            <div className="w-full max-w-md space-y-8 animate-in fade-in zoom-in duration-700">
                <div className="flex flex-col items-center text-center space-y-4">
                    <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center shadow-inner">
                        <Shield className="w-8 h-8 text-primary" />
                    </div>
                    <div className="space-y-2">
                        <h1 className="text-3xl font-black tracking-tight text-white uppercase italic">Zyntrix Command</h1>
                        <p className="text-slate-400 text-sm font-medium tracking-wide">Enter restricted access personnel PIN</p>
                    </div>
                </div>

                <Card className="border-none bg-white/5 backdrop-blur-xl shadow-2xl overflow-hidden ring-1 ring-white/10">
                    <CardHeader className="pt-8 pb-4">
                        <CardTitle className="text-white text-center text-lg uppercase tracking-widest font-bold">Personnel Auth</CardTitle>
                        <CardDescription className="text-slate-500 text-center text-xs">Verify your identity to proceed to internal workspace</CardDescription>
                    </CardHeader>
                    <CardContent className="pb-10 pt-4">
                        <form action={verifyAdmin} className="space-y-6">
                            <div className="space-y-4">
                                <Label htmlFor="pin" className="sr-only">PIN Code</Label>
                                <Input
                                    id="pin"
                                    name="pin"
                                    type="password"
                                    placeholder="• • • • •"
                                    maxLength={5}
                                    className="bg-transparent border-slate-700 text-white text-center text-4xl h-20 tracking-[0.8em] font-black focus-visible:ring-primary focus-visible:border-primary rounded-xl transition-all"
                                    required
                                    autoFocus
                                />
                            </div>
                            <Button
                                type="submit"
                                className="w-full h-14 text-sm font-black uppercase tracking-widest bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-[0_0_20px_rgba(var(--primary),0.3)] transition-all active:scale-[0.98]"
                            >
                                Access Command Center
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <div className="text-center opacity-40">
                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em]">
                        Shield Protocol Active // Encryption: AES-256
                    </p>
                </div>
            </div>
        </div>
    )
}
