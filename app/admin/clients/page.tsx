import clientPromise from "@/lib/mongodb"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Trash2, Mail, Phone, Calendar, Users } from "lucide-react"
import { revalidatePath } from "next/cache"
import { ObjectId } from "mongodb"

async function deleteClient(formData: FormData) {
    "use server"
    const clientId = formData.get("clientId") as string
    const client = await clientPromise
    const db = client.db("zyntrix")

    // Delete projects first
    await db.collection("projects").deleteMany({ clientId: new ObjectId(clientId) })
    // Delete client
    await db.collection("clients").deleteOne({ _id: new ObjectId(clientId) })

    revalidatePath("/admin/clients")
    revalidatePath("/admin")
}

export default async function ClientsPage() {
    const client = await clientPromise
    const db = client.db("zyntrix")
    const clients = await db.collection("clients").find().sort({ createdAt: -1 }).toArray()

    return (
        <div className="space-y-6 animate-in fade-in duration-700">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Client Directory</h1>
                    <p className="text-muted-foreground">Manage your relationships and access codes.</p>
                </div>
                <Badge variant="secondary" className="px-3 py-1">
                    {clients.length} Total Clients
                </Badge>
            </div>

            <div className="grid gap-4">
                {clients.map((c: any) => (
                    <Card key={c._id.toString()} className="border-none shadow-sm hover:shadow-md transition-all">
                        <CardHeader className="pb-2">
                            <div className="flex justify-between items-start">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-600 text-xl overflow-hidden">
                                        <img
                                            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=f1f5f9&color=64748b&bold=true`}
                                            alt={c.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg">{c.name}</CardTitle>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Badge variant="outline" className="font-mono text-[10px] tracking-widest bg-slate-50">
                                                {c.accessCode}
                                            </Badge>
                                        </div>
                                    </div>
                                </div>
                                <form action={deleteClient}>
                                    <input type="hidden" name="clientId" value={c._id.toString()} />
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </form>
                            </div>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6 py-4 border-t mt-2">
                            <div className="flex items-center gap-3 text-sm">
                                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                                    <Mail className="w-4 h-4" />
                                </div>
                                <span className="font-medium">{c.email}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                                    <Phone className="w-4 h-4" />
                                </div>
                                <span className="font-medium">{c.phone || "No phone provided"}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-500">
                                    <Calendar className="w-4 h-4" />
                                </div>
                                <span className="text-muted-foreground">Joined {new Date(c.createdAt).toLocaleDateString()}</span>
                            </div>
                        </CardContent>
                    </Card>
                ))}

                {clients.length === 0 && (
                    <Card className="border-2 border-dashed flex flex-col items-center justify-center py-20 text-center">
                        <Users className="w-12 h-12 text-muted-foreground mb-4 opacity-20" />
                        <p className="text-lg font-medium">No clients found</p>
                        <p className="text-muted-foreground">Once you onboard a client, they will appear here.</p>
                    </Card>
                )}
            </div>
        </div>
    )
}
