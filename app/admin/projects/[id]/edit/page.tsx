import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import clientPromise from "@/lib/mongodb"
import { redirect } from "next/navigation"
import { ObjectId } from "mongodb"
import { revalidatePath } from "next/cache"

async function updateProject(formData: FormData) {
    "use server"
    const projectId = formData.get("projectId") as string
    const name = formData.get("projectName") as string
    const description = formData.get("description") as string
    const endGoals = formData.get("endGoals") as string
    const amount = Number(formData.get("amount"))
    const zyntrixAmount = Number(formData.get("zyntrixAmount"))
    const vanshAmount = Number(formData.get("vanshAmount"))
    const poojaAmount = Number(formData.get("poojaAmount"))
    const isPaid = formData.get("isPaid") === "true"
    const startDate = formData.get("startDate") ? new Date(formData.get("startDate") as string) : new Date()

    const client = await clientPromise
    const db = client.db("zyntrix")

    await db.collection("projects").updateOne(
        { _id: new ObjectId(projectId) },
        {
            $set: {
                name,
                description,
                endGoals,
                amount,
                revenueSplit: {
                    zyntrix: zyntrixAmount,
                    vansh: vanshAmount,
                    pooja: poojaAmount,
                },
                isPaid,
                startDate,
                updatedAt: new Date(),
            },
        }
    )

    revalidatePath("/admin/projects")
    redirect("/admin/projects")
}

export default async function EditProjectPage({ params }: { params: { id: string } }) {
    const { id } = await params
    const client = await clientPromise
    const db = client.db("zyntrix")
    const project = await db.collection("projects").findOne({ _id: new ObjectId(id) })

    if (!project) {
        return <div>Project not found</div>
    }

    return (
        <div className="max-w-2xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500 pb-20">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Edit Project</h1>
                <p className="text-muted-foreground mt-1">Update project details and financials.</p>
            </div>

            <form action={updateProject} className="space-y-6">
                <input type="hidden" name="projectId" value={id} />

                <Card className="border-none shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-lg">Project Specification</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="projectName">Project Name</Label>
                                <Input id="projectName" name="projectName" defaultValue={project.name} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="amount">Contract Amount (₹)</Label>
                                <Input id="amount" name="amount" type="number" defaultValue={project.amount} required />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="startDate">Timeline Start</Label>
                                <Input id="startDate" name="startDate" type="date" defaultValue={new Date(project.startDate).toISOString().split('T')[0]} />
                            </div>
                            <div className="space-y-2 flex flex-col justify-end">
                                <div className="flex items-center gap-2 h-10 px-3 bg-slate-50 rounded-md border">
                                    <input type="checkbox" id="isPaid" name="isPaid" value="true" defaultChecked={project.isPaid} className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary" />
                                    <Label htmlFor="isPaid" className="text-sm font-medium">Mark as Paid</Label>
                                </div>
                            </div>
                        </div>

                        {/* Revenue Split Section */}
                        <div className="p-4 bg-slate-50 rounded-xl border space-y-4">
                            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Revenue Split</h3>
                            <div className="grid grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="zyntrixAmount" className="text-xs">Zyntrix</Label>
                                    <Input id="zyntrixAmount" name="zyntrixAmount" type="number" defaultValue={project.revenueSplit?.zyntrix || 0} required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="vanshAmount" className="text-xs">Vansh</Label>
                                    <Input id="vanshAmount" name="vanshAmount" type="number" defaultValue={project.revenueSplit?.vansh || 0} required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="poojaAmount" className="text-xs">Pooja</Label>
                                    <Input id="poojaAmount" name="poojaAmount" type="number" defaultValue={project.revenueSplit?.pooja || 0} required />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Brief Description</Label>
                            <Textarea id="description" name="description" defaultValue={project.description} required className="min-h-[120px]" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="endGoals">End Goals</Label>
                            <Textarea id="endGoals" name="endGoals" defaultValue={project.endGoals} required />
                        </div>
                    </CardContent>
                </Card>

                <div className="flex justify-end gap-3">
                    <Button variant="ghost" asChild>
                        <Link href="/admin/projects">Cancel</Link>
                    </Button>
                    <Button type="submit" className="bg-primary text-primary-foreground px-8">
                        Save Changes
                    </Button>
                </div>
            </form>
        </div>
    )
}
