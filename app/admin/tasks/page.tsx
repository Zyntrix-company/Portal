import clientPromise from "@/lib/mongodb"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, CheckCircle2, Clock, Play, Trash2, User } from "lucide-react"
import { revalidatePath } from "next/cache"
import { ObjectId } from "mongodb"
import { cookies } from "next/headers"
import { SubmitButton } from "@/components/SubmitButton"

// Server Actions
async function addTask(formData: FormData) {
    "use server"
    const title = formData.get("title") as string
    const cookieStore = await cookies()
    const activeAdmin = cookieStore.get("zyntrix_active_admin")?.value || "Vansh"

    const client = await clientPromise
    const db = client.db("zyntrix")
    await db.collection("tasks").insertOne({
        title,
        status: "Ideal",
        admin: activeAdmin,
        createdAt: new Date(),
        updatedAt: new Date()
    })
    revalidatePath("/admin/tasks")
}

async function updateTaskStatus(formData: FormData) {
    "use server"
    const taskId = formData.get("taskId") as string
    const status = formData.get("status") as string

    const client = await clientPromise
    const db = client.db("zyntrix")
    await db.collection("tasks").updateOne(
        { _id: new ObjectId(taskId) },
        { $set: { status, updatedAt: new Date() } }
    )
    revalidatePath("/admin/tasks")
}

async function deleteTask(formData: FormData) {
    "use server"
    const taskId = formData.get("taskId") as string
    const client = await clientPromise
    const db = client.db("zyntrix")
    await db.collection("tasks").deleteOne({ _id: new ObjectId(taskId) })
    revalidatePath("/admin/tasks")
}

export default async function TasksPage() {
    const client = await clientPromise
    const db = client.db("zyntrix")
    const tasks = await db.collection("tasks").find().sort({ createdAt: -1 }).toArray()

    const cookieStore = await cookies()
    const activeAdmin = cookieStore.get("zyntrix_active_admin")?.value || "Vansh"

    const adminColors: Record<string, string> = {
        Vansh: "bg-blue-100 text-blue-700 border-blue-200",
        Pooja: "bg-rose-100 text-rose-700 border-rose-200"
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "Ideal": return <Clock className="w-4 h-4 text-slate-400" />
            case "Working": return <Play className="w-4 h-4 text-blue-500 animate-pulse" />
            case "Finished": return <CheckCircle2 className="w-4 h-4 text-green-500" />
            default: return null
        }
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Internal Tasks</h1>
                    <p className="text-muted-foreground">Manage your personal and team objectives.</p>
                </div>
            </div>

            <Card className="border-none shadow-sm overflow-hidden bg-slate-900 text-white">
                <CardContent className="p-4 md:p-6">
                    <form action={addTask} className="flex flex-col sm:flex-row gap-4">
                        <input
                            name="title"
                            placeholder="What needs to be done?"
                            className="flex-1 bg-white/10 border-white/20 text-white placeholder:text-white/40 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-sm"
                            required
                        />
                        <SubmitButton className="bg-white text-slate-900 hover:bg-slate-100 font-bold px-8 h-10">
                            <Plus className="w-4 h-4 mr-2" />
                            Add Task
                        </SubmitButton>
                    </form>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-20 md:pb-0">
                {["Ideal", "Working", "Finished"].map((status) => (
                    <div key={status} className="space-y-4">
                        <div className="flex items-center justify-between px-2">
                            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-500 flex items-center gap-2">
                                {status}
                                <Badge variant="secondary" className="rounded-full px-2 py-0 text-[10px]">
                                    {tasks.filter(t => t.status === status).length}
                                </Badge>
                            </h3>
                        </div>

                        <div className="space-y-3">
                            {tasks.filter(t => t.status === status).map((task) => (
                                <Card key={task._id.toString()} className={`border-none shadow-sm group transition-all ${task.admin === activeAdmin ? (activeAdmin === 'Vansh' ? 'ring-1 ring-blue-200 bg-blue-50/30' : 'ring-1 ring-rose-200 bg-rose-50/30') : ''}`}>
                                    <CardContent className="p-4 space-y-3">
                                        <div className="flex justify-between items-start gap-2">
                                            <p className="text-sm font-medium leading-tight">{task.title}</p>
                                            <form action={deleteTask}>
                                                <input type="hidden" name="taskId" value={task._id.toString()} />
                                                <button type="submit" className="text-slate-300 hover:text-red-500 transition-colors">
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </form>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full border text-[10px] font-bold ${adminColors[task.admin] || "bg-slate-100"}`}>
                                                <User className="w-3 h-3" />
                                                {task.admin}
                                            </div>

                                            <div className="flex gap-1.5">
                                                {status !== "Ideal" && (
                                                    <form action={updateTaskStatus}>
                                                        <input type="hidden" name="taskId" value={task._id.toString()} />
                                                        <input type="hidden" name="status" value="Ideal" />
                                                        <button type="submit" className="w-7 h-7 rounded-lg border flex items-center justify-center hover:bg-slate-50 transition-colors">
                                                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                                                        </button>
                                                    </form>
                                                )}
                                                {status !== "Working" && (
                                                    <form action={updateTaskStatus}>
                                                        <input type="hidden" name="taskId" value={task._id.toString()} />
                                                        <input type="hidden" name="status" value="Working" />
                                                        <button type="submit" className="w-7 h-7 rounded-lg border flex items-center justify-center hover:bg-slate-50 transition-colors">
                                                            <Play className="w-3.5 h-3.5 text-blue-500" />
                                                        </button>
                                                    </form>
                                                )}
                                                {status !== "Finished" && (
                                                    <form action={updateTaskStatus}>
                                                        <input type="hidden" name="taskId" value={task._id.toString()} />
                                                        <input type="hidden" name="status" value="Finished" />
                                                        <button type="submit" className="w-7 h-7 rounded-lg border flex items-center justify-center hover:bg-slate-50 transition-colors">
                                                            <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                                                        </button>
                                                    </form>
                                                )}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                            {tasks.filter(t => t.status === status).length === 0 && (
                                <div className="h-24 border-2 border-dashed rounded-xl flex items-center justify-center text-slate-300 text-xs italic">
                                    No tasks here
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
