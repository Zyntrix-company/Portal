import clientPromise from "@/lib/mongodb"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DollarSign, TrendingUp, Users, Wallet, Calendar, ArrowUpRight, ArrowDownRight } from "lucide-react"
import { cookies } from "next/headers"

export default async function RevenuePage() {
    const client = await clientPromise
    const db = client.db("zyntrix")
    const projects = await db.collection("projects").find({ amount: { $exists: true } }).toArray()

    const cookieStore = await cookies()
    const activeAdmin = cookieStore.get("zyntrix_active_admin")?.value || "Vansh"

    // Calculate Totals
    const totals = projects.reduce((acc, proj) => {
        const split = proj.revenueSplit || { zyntrix: 0, vansh: 0, pooja: 0 }
        if (proj.isPaid) {
            acc.totalPaid += (proj.amount || 0)
            acc.zyntrixPaid += (split.zyntrix || 0)
            acc.vanshPaid += (split.vansh || 0)
            acc.poojaPaid += (split.pooja || 0)
        } else {
            acc.totalPending += (proj.amount || 0)
            acc.zyntrixPending += (split.zyntrix || 0)
            acc.vanshPending += (split.vansh || 0)
            acc.poojaPending += (split.pooja || 0)
        }
        return acc
    }, {
        totalPaid: 0, zyntrixPaid: 0, vanshPaid: 0, poojaPaid: 0,
        totalPending: 0, zyntrixPending: 0, vanshPending: 0, poojaPending: 0
    })

    // Monthly Breakdown (Last 6 months)
    const monthlyData: Record<string, any> = {}
    projects.forEach(proj => {
        const date = new Date(proj.startDate)
        const monthKey = date.toLocaleString('default', { month: 'short', year: '2-digit' })
        if (!monthlyData[monthKey]) {
            monthlyData[monthKey] = { total: 0, zyntrix: 0, vansh: 0, pooja: 0 }
        }
        monthlyData[monthKey].total += (proj.amount || 0)
        const split = proj.revenueSplit || { zyntrix: 0, vansh: 0, pooja: 0 }
        monthlyData[monthKey].zyntrix += (split.zyntrix || 0)
        monthlyData[monthKey].vansh += (split.vansh || 0)
        monthlyData[monthKey].pooja += (split.pooja || 0)
    })

    const sortedMonths = Object.keys(monthlyData).reverse().slice(0, 6)

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Revenue Analytics</h1>
                <p className="text-muted-foreground">Financial overview of Zyntrix and individual earnings.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="border-none shadow-sm bg-primary text-primary-foreground">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium opacity-80">Zyntrix Vault</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold font-mono">₹{totals.zyntrixPaid}</div>
                        <p className="text-xs mt-1 opacity-70">Pending: ₹{totals.zyntrixPending}</p>
                    </CardContent>
                </Card>

                <Card className="border-none shadow-sm bg-blue-600 text-white">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium opacity-80">Vansh Earnings</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold font-mono">₹{totals.vanshPaid}</div>
                        <p className="text-xs mt-1 opacity-70">Pending: ₹{totals.vanshPending}</p>
                    </CardContent>
                </Card>

                <Card className="border-none shadow-sm bg-rose-600 text-white">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium opacity-80">Pooja Earnings</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold font-mono">₹{totals.poojaPaid}</div>
                        <p className="text-xs mt-1 opacity-70">Pending: ₹{totals.poojaPending}</p>
                    </CardContent>
                </Card>

                <Card className="border-none shadow-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Total Contracted</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold font-mono text-slate-900">₹{totals.totalPaid + totals.totalPending}</div>
                        <div className="flex items-center gap-1 text-[10px] text-green-600 font-bold mt-1">
                            <TrendingUp className="w-3 h-3" />
                            <span>ESTIMATED ANNUAL: ₹{(totals.totalPaid + totals.totalPending) * 2}</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-2 border-none shadow-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Calendar className="w-5 h-5 text-primary" />
                            Recent Monthly Performance
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-6">
                            {sortedMonths.map(month => (
                                <div key={month} className="space-y-2">
                                    <div className="flex justify-between text-sm font-bold">
                                        <span>{month}</span>
                                        <span className="font-mono">₹{monthlyData[month].total}</span>
                                    </div>
                                    <div className="flex h-3 w-full rounded-full overflow-hidden bg-slate-100 border">
                                        <div
                                            className="bg-primary transition-all"
                                            style={{ width: `${(monthlyData[month].zyntrix / monthlyData[month].total) * 100}%` }}
                                        />
                                        <div
                                            className="bg-blue-500 transition-all"
                                            style={{ width: `${(monthlyData[month].vansh / monthlyData[month].total) * 100}%` }}
                                        />
                                        <div
                                            className="bg-rose-500 transition-all"
                                            style={{ width: `${(monthlyData[month].pooja / monthlyData[month].total) * 100}%` }}
                                        />
                                    </div>
                                    <div className="flex flex-wrap gap-2 md:gap-4 text-[10px] font-bold uppercase tracking-tighter opacity-60">
                                        <div className="flex items-center gap-1">
                                            <div className="w-2 h-2 rounded-full bg-primary" />
                                            <span className="hidden sm:inline">Zyntrix</span> (₹{monthlyData[month].zyntrix})
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <div className="w-2 h-2 rounded-full bg-blue-500" />
                                            <span className="hidden sm:inline">Vansh</span> (₹{monthlyData[month].vansh})
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <div className="w-2 h-2 rounded-full bg-rose-500" />
                                            <span className="hidden sm:inline">Pooja</span> (₹{monthlyData[month].pooja})
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-none shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-lg">Project Ledger</CardTitle>
                        <CardDescription>Status of recent transactions.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {projects.slice(0, 8).map(proj => (
                                <div key={proj._id.toString()} className="flex items-center justify-between group">
                                    <div className="space-y-0.5">
                                        <p className="text-xs font-bold truncate max-w-[140px]">{proj.name}</p>
                                        <p className="text-[10px] text-muted-foreground">{new Date(proj.startDate).toLocaleDateString()}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-mono font-bold">₹{proj.amount}</p>
                                        <Badge variant={proj.isPaid ? "default" : "outline"} className={`text-[9px] px-1.5 py-0 ${proj.isPaid ? 'bg-green-100 text-green-700 hover:bg-green-100 border-green-200' : 'text-orange-600 border-orange-200'}`}>
                                            {proj.isPaid ? 'PAID' : 'PENDING'}
                                        </Badge>
                                    </div>
                                </div>
                            ))}
                            {projects.length === 0 && (
                                <p className="text-xs text-center text-muted-foreground py-10">No projects found.</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Admin Specific View */}
            <div className="pt-4">
                <Card className={`border-none shadow-md overflow-hidden ${activeAdmin === 'Vansh' ? 'bg-blue-50' : 'bg-rose-50'}`}>
                    <CardHeader className="border-b bg-white/50 backdrop-blur-sm">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Wallet className={`w-5 h-5 ${activeAdmin === 'Vansh' ? 'text-blue-600' : 'text-rose-600'}`} />
                            Personal Earnings Report: {activeAdmin}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                            <div className="flex flex-col gap-6">
                                <div className="space-y-1">
                                    <p className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-2">Net Realized Income</p>
                                    <h2 className={`text-4xl md:text-6xl font-black font-mono ${activeAdmin === 'Vansh' ? 'text-blue-600' : 'text-rose-600'}`}>
                                        ₹{activeAdmin === 'Vansh' ? totals.vanshPaid : totals.poojaPaid}
                                    </h2>
                                </div>
                                <div className="flex flex-wrap items-center gap-4 md:gap-8">
                                    <div className="space-y-1">
                                        <p className="text-[10px] uppercase font-black text-slate-400">Receivable</p>
                                        <p className="text-lg font-bold font-mono text-slate-700">₹{activeAdmin === 'Vansh' ? totals.vanshPending : totals.poojaPending}</p>
                                    </div>
                                    <div className="hidden sm:block w-px h-10 bg-slate-200" />
                                    <div className="space-y-1">
                                        <p className="text-[10px] uppercase font-black text-slate-400">Total Pipeline</p>
                                        <p className="text-lg font-bold font-mono text-slate-700">
                                            ₹{(activeAdmin === 'Vansh' ? totals.vanshPaid + totals.vanshPending : totals.poojaPaid + totals.poojaPending)}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h4 className="text-sm font-bold">Contribution History</h4>
                                <div className="space-y-2">
                                    {projects.filter(p => (p.revenueSplit?.[activeAdmin.toLowerCase()] || 0) > 0).slice(0, 5).map(p => (
                                        <div key={p._id.toString()} className="flex justify-between items-center p-3 bg-white rounded-xl border border-white shadow-sm">
                                            <span className="text-xs font-medium">{p.name}</span>
                                            <span className="font-mono text-xs font-black">+₹{p.revenueSplit[activeAdmin.toLowerCase()]}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
