import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="border-b px-6 py-4 flex items-center justify-between bg-white sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <img src="https://www.zyntrix.in/logoo.png" alt="Zyntrix" className="w-10 h-10 object-contain" />
          <span className="font-bold text-xl tracking-tight text-foreground">Zyntrix</span>
        </div>
        <nav className="flex items-center gap-6">
          <Link href="/board" className="text-sm font-medium hover:text-primary transition-colors">
            Project Board
          </Link>
        </nav>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 bg-[#F8FAFC]">
        <div className="w-full max-w-[440px] space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <div className="flex flex-col items-center text-center space-y-6">
            <img src="https://www.zyntrix.in/logoo.png" alt="Zyntrix" className="w-20 h-20 object-contain drop-shadow-sm" />
            <div className="space-y-2">
              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Secure Client Access</h1>
              <p className="text-slate-500 text-lg">
                Enter your 4-digit code to launch your dashboard.
              </p>
            </div>
          </div>

          <Card className="border-none shadow-2xl shadow-slate-200/60 overflow-hidden bg-white">
            <div className="h-1.5 bg-primary w-full" />
            <CardHeader className="space-y-1 pt-8">
              <CardTitle className="text-xl text-center font-bold">Identity Verification</CardTitle>
              <CardDescription className="text-center">Found in your Zyntrix onboarding email</CardDescription>
            </CardHeader>
            <CardContent className="pb-8">
              <form action="/api/auth/client" method="POST" className="space-y-6">
                <div className="space-y-4">
                  <Label htmlFor="code" className="sr-only">
                    Access Code
                  </Label>
                  <Input
                    id="code"
                    name="code"
                    type="text"
                    placeholder="— — — —"
                    maxLength={4}
                    className="text-center text-4xl h-20 tracking-[0.5em] font-black border-slate-200 focus-visible:ring-primary focus-visible:border-primary rounded-xl transition-all"
                    required
                    autoFocus
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full h-14 text-lg font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow-lg transition-transform active:scale-[0.98]"
                >
                  Enter Portal
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="text-center">
            <p className="text-sm text-slate-400">
              Authorized personnel only. Need assistance?{" "}
              <Link
                href="mailto:zyntrix.company@gmail.com"
                className="font-semibold text-primary hover:underline underline-offset-4"
              >
                Contact Support
              </Link>
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t py-8 px-6 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>© 2026 Zyntrix Agency. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="https://www.zyntrix.in" className="hover:text-primary">
              Website
            </Link>
            <Link href="#" className="hover:text-primary">
              Terms
            </Link>
            <Link href="#" className="hover:text-primary">
              Privacy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
