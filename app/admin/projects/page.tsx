import clientPromise from "@/lib/mongodb"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { revalidatePath } from "next/cache"
import { sendPortalAccessEmail, sendAlmostDoneEmail } from "@/lib/email"
import { ObjectId } from "mongodb"
import { SubmitButton } from "@/components/SubmitButton"

import {
  Rocket,
  CheckCircle2,
  Clock,
  Layout,
  Settings2,
  MessageSquare,
  DollarSign,
  Calendar,
  Github,
  Link as LinkIcon,
  Trash2,
  Plus,
  FileText,
  ExternalLink
} from "lucide-react"
import { uploadToCloudinary } from "@/lib/cloudinary"
import { DeliverableForm } from "@/components/DeliverableForm"

// ==============================
// Server Actions
// ==============================
async function sendNinetyPercentMilestone(formData: FormData) {
  "use server"
  const projectId = formData.get("projectId") as string
  const extraContent = formData.get("extraContent") as string
  const client = await clientPromise
  const db = client.db("zyntrix")
  const project = await db.collection("projects").findOne({ _id: new ObjectId(projectId) })
  if (!project) return
  const agencyClient = await db.collection("clients").findOne({ _id: project.clientId })
  if (!agencyClient) return

  await db.collection("projects").updateOne(
    { _id: new ObjectId(projectId) },
    { $set: { progress: 90, updatedAt: new Date() } }
  )

  try {
    const portalLink = process.env.NEXT_PUBLIC_APP_URL || "https://zyntrix-portal.vercel.app"
    await sendAlmostDoneEmail({
      to: agencyClient.email,
      clientName: agencyClient.name,
      projectName: project.name,
      extraContent,
      portalLink,
    })
  } catch (err) {
    console.error("[Zyntrix] Failed to send 90% milestone email:", err)
  }
  revalidatePath("/admin/projects")
}

async function setMilestone(formData: FormData) {
  "use server"
  const projectId = formData.get("projectId") as string
  const targetProgress = Number(formData.get("progress"))
  const status = targetProgress === 100 ? "Completed" : "In Progress"
  const client = await clientPromise
  const db = client.db("zyntrix")
  const oldProject = await db.collection("projects").findOne({ _id: new ObjectId(projectId) })
  if (!oldProject) return
  const agencyClient = await db.collection("clients").findOne({ _id: oldProject.clientId })

  await db.collection("projects").updateOne(
    { _id: new ObjectId(projectId) },
    { $set: { status, progress: targetProgress, updatedAt: new Date() } }
  )

  try {
    const portalLink = process.env.NEXT_PUBLIC_APP_URL || "https://zyntrix-portal.vercel.app"
    if (targetProgress === 50) {
      await sendPortalAccessEmail({
        to: agencyClient?.email,
        subject: ` Milestone Reached: 50% of ${oldProject.name} is complete!`,
        clientName: agencyClient?.name,
        portalLink,
      })
    } else if (targetProgress === 100) {
      await sendPortalAccessEmail({
        to: agencyClient?.email,
        subject: ` Project Live: ${oldProject.name} is 100% complete!`,
        clientName: agencyClient?.name,
        portalLink,
      })
    }
  } catch (err) {
    console.error("[Zyntrix] Failed to send milestone email:", err)
  }
  revalidatePath("/admin/projects")
}

async function updateProjectMeta(formData: FormData) {
  "use server"
  const projectId = formData.get("projectId") as string
  const approach = formData.get("approach") as string
  const stages = formData.get("stages") as string
  const client = await clientPromise
  const db = client.db("zyntrix")

  await db.collection("projects").updateOne(
    { _id: new ObjectId(projectId) },
    {
      $set: {
        approach,
        stages: stages.split("\n").filter(s => s.trim()),
        updatedAt: new Date(),
      },
    }
  )
  revalidatePath("/admin/projects")
}

async function startProject(formData: FormData) {
  "use server"
  const projectId = formData.get("projectId") as string
  const client = await clientPromise
  const db = client.db("zyntrix")
  const project = await db.collection("projects").findOne({ _id: new ObjectId(projectId) })
  if (!project) return
  const agencyClient = await db.collection("clients").findOne({ _id: project.clientId })
  if (!agencyClient) return

  await db.collection("projects").updateOne(
    { _id: new ObjectId(projectId) },
    { $set: { status: "In Progress", updatedAt: new Date() } }
  )

  try {
    const portalLink = process.env.NEXT_PUBLIC_APP_URL || "https://zyntrix-portal.vercel.app"
    await sendPortalAccessEmail({
      to: agencyClient.email,
      subject: `🏗️ Work Started: ${project.name}`,
      clientName: agencyClient.name,
      accessCode: agencyClient.accessCode,
      portalLink,
    })
  } catch (err) {
    console.error("[Zyntrix] Failed to send project start email:", err)
  }
  revalidatePath("/admin/projects")
}

async function addDeliverable(formData: FormData) {
  "use server"
  const projectId = formData.get("projectId") as string
  const name = formData.get("name") as string
  const type = formData.get("type") as string // "link" | "file"
  const category = formData.get("category") as string // "Github" | "Live" | "PDF" | "Other"
  let url = formData.get("url") as string
  const file = formData.get("file") as File

  if (type === "file" && file && file.size > 0) {
    try {
      url = await uploadToCloudinary(file)
    } catch (error) {
      console.error("Deliverable upload failed:", error)
      return
    }
  }

  if (!url) return

  const client = await clientPromise
  const db = client.db("zyntrix")
  await db.collection("projects").updateOne(
    { _id: new ObjectId(projectId) },
    {
      $push: {
        deliverables: {
          name,
          url,
          category,
          type,
          addedAt: new Date(),
        },
      },
      $set: { updatedAt: new Date() },
    }
  )
  revalidatePath("/admin/projects")
}

async function removeDeliverable(formData: FormData) {
  "use server"
  const projectId = formData.get("projectId") as string
  const url = formData.get("url") as string

  const client = await clientPromise
  const db = client.db("zyntrix")
  await db.collection("projects").updateOne(
    { _id: new ObjectId(projectId) },
    {
      $pull: { deliverables: { url } },
      $set: { updatedAt: new Date() },
    }
  )
  revalidatePath("/admin/projects")
}

async function updateStatus(formData: FormData) {
  "use server"
  const projectId = formData.get("projectId") as string
  const status = formData.get("status") as string
  const progress = Number(formData.get("progress"))
  const client = await clientPromise
  const db = client.db("zyntrix")

  await db.collection("projects").updateOne(
    { _id: new ObjectId(projectId) },
    { $set: { status, progress, updatedAt: new Date() } }
  )
  revalidatePath("/admin/projects")
}

// ==============================
// Page Component
// ==============================
export default async function ProjectsPage() {
  const client = await clientPromise
  const db = client.db("zyntrix")
  const projects = await db.collection("projects").find().sort({ updatedAt: -1 }).toArray()

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Active Operations</h1>
          <p className="text-muted-foreground text-lg">Detailed management of all client initiatives.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full border shadow-sm text-sm font-medium">
          <Clock className="w-4 h-4 text-primary" />
          <span>Real-time Oversight</span>
        </div>
      </div>

      <div className="grid gap-12">
        {projects.map((project: any) => (
          <div key={project._id.toString()} className="group animate-in slide-in-from-bottom-5 duration-1000">
            <Card className="border-none shadow-xl overflow-hidden ring-1 ring-slate-200">
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-8 text-white">
                <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                  <div className="space-y-4 flex-1">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                        <Layout className="w-6 h-6 text-primary" />
                      </div>
                      <h2 className="text-3xl font-bold tracking-tight">{project.name}</h2>
                    </div>
                    <p className="text-slate-300 max-w-2xl text-lg leading-relaxed">{project.description}</p>
                    <div className="flex flex-wrap gap-4 pt-2">
                      <div className="flex items-center gap-2 text-sm bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
                        <DollarSign className="w-4 h-4 text-green-400" />
                        <span className="font-semibold">${project.amount} Budget</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
                        <Calendar className="w-4 h-4 text-blue-400" />
                        <span>Started {new Date(project.startDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-3">
                    <Badge className="px-6 py-2 text-lg font-bold bg-primary hover:bg-primary shadow-lg shadow-primary/20">
                      {project.status}
                    </Badge>
                    <div className="text-right">
                      <p className="text-xs uppercase tracking-widest text-slate-400 font-bold">Health Score</p>
                      <div className="flex gap-1 mt-1">
                        {[1, 2, 3, 4, 5].map(i => (
                          <div key={i} className={`w-3 h-1 rounded-full ${i <= 4 ? 'bg-primary' : 'bg-slate-700'}`} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <CardContent className="p-0">
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  {/* Left Column: Progress & Actions */}
                  <div className="lg:col-span-7 p-8 border-r space-y-10">
                    <div className="space-y-4">
                      <div className="flex justify-between items-end">
                        <h3 className="text-xl font-bold flex items-center gap-2">
                          <Settings2 className="w-5 h-5 text-primary" />
                          Delivery Progress
                        </h3>
                        <span className="text-4xl font-black text-primary">{project.progress}%</span>
                      </div>
                      <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden border">
                        <div
                          className="h-full bg-primary transition-all duration-1000 ease-in-out relative"
                          style={{ width: `${project.progress}%` }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4 p-6 bg-slate-50 rounded-2xl border flex flex-col justify-between">
                        <div>
                          <h4 className="font-bold text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            Status Override
                          </h4>
                          <p className="text-xs text-muted-foreground mt-1">Manually adjust project coordinates.</p>
                        </div>
                        <form action={updateStatus} className="space-y-3 mt-4">
                          <input type="hidden" name="projectId" value={project._id.toString()} />
                          <div className="flex gap-2">
                            <select name="status" defaultValue={project.status} className="flex-1 border rounded-lg px-3 py-2 text-sm bg-white shadow-sm">
                              <option value="Pending">Pending</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Completed">Completed</option>
                            </select>
                            <input
                              type="number"
                              name="progress"
                              defaultValue={project.progress}
                              min="0"
                              max="100"
                              className="w-20 border rounded-lg px-3 py-2 text-sm bg-white shadow-sm"
                            />
                          </div>
                          <SubmitButton variant="secondary" className="w-full" size="sm">Update Core</SubmitButton>
                        </form>
                      </div>

                      <div className="space-y-4 p-6 bg-primary/5 rounded-2xl border border-primary/10 flex flex-col justify-between">
                        <div>
                          <h4 className="font-bold text-sm uppercase tracking-wider text-primary flex items-center gap-2">
                            <Rocket className="w-4 h-4" />
                            Strategic actions
                          </h4>
                          <p className="text-xs text-muted-foreground mt-1">Trigger milestone automations.</p>
                        </div>
                        <div className="space-y-2 mt-4">
                          {project.status === "Pending" ? (
                            <form action={startProject}>
                              <input type="hidden" name="projectId" value={project._id.toString()} />
                              <SubmitButton className="w-full bg-green-600 hover:bg-green-700">🚀 Kickoff Project</SubmitButton>
                            </form>
                          ) : (
                            <div className="grid grid-cols-2 gap-2">
                              <form action={setMilestone}>
                                <input type="hidden" name="projectId" value={project._id.toString()} />
                                <input type="hidden" name="progress" value="50" />
                                <SubmitButton variant="outline" size="sm" className="w-full border-blue-200 text-blue-700 hover:bg-blue-50">Set 50%</SubmitButton>
                              </form>
                              <form action={setMilestone}>
                                <input type="hidden" name="projectId" value={project._id.toString()} />
                                <input type="hidden" name="progress" value="100" />
                                <SubmitButton variant="outline" size="sm" className="w-full border-green-200 text-green-700 hover:bg-green-50">Set 100%</SubmitButton>
                              </form>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                      <h4 className="font-bold text-sm uppercase tracking-wider text-slate-700 flex items-center gap-2 mb-4">
                        <Plus className="w-4 h-4 text-primary" />
                        Management Deliverables
                      </h4>

                      <div className="space-y-4 mb-6">
                        {project.deliverables?.map((del: any, idx: number) => (
                          <div key={idx} className="flex items-center justify-between bg-white p-3 rounded-lg border text-sm">
                            <div className="flex items-center gap-3">
                              {del.category === 'Github' ? <Github className="w-4 h-4" /> :
                                del.category === 'Live' ? <ExternalLink className="w-4 h-4 text-blue-500" /> :
                                  <FileText className="w-4 h-4 text-slate-400" />
                              }
                              <div>
                                <p className="font-bold">{del.name}</p>
                                <p className="text-[10px] text-muted-foreground truncate max-w-[200px]">{del.url}</p>
                              </div>
                            </div>
                            <form action={removeDeliverable}>
                              <input type="hidden" name="projectId" value={project._id.toString()} />
                              <input type="hidden" name="url" value={del.url} />
                              <button type="submit" className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </form>
                          </div>
                        ))}
                      </div>

                      <DeliverableForm projectId={project._id.toString()} addDeliverableAction={addDeliverable} />
                    </div>

                    <div className="bg-orange-50/50 p-6 rounded-2xl border border-orange-100 italic">
                      <h4 className="font-bold text-sm uppercase tracking-wider text-orange-700 flex items-center gap-2 mb-4">
                        <Rocket className="w-4 h-4" />
                        Pre-Completion Push (90%)
                      </h4>
                      <form action={sendNinetyPercentMilestone} className="space-y-4">
                        <input type="hidden" name="projectId" value={project._id.toString()} />
                        <textarea
                          name="extraContent"
                          placeholder="Detail deliverables (Links, Photos, PDF recordings...)"
                          className="w-full text-sm border rounded-xl p-4 h-32 bg-white shadow-inner focus:ring-2 focus:ring-orange-200 outline-none transition-all"
                          required
                        />
                        <SubmitButton className="w-full bg-orange-600 hover:bg-orange-700 text-white font-black shadow-lg shadow-orange-200/50">
                          Send 90% Preview & Final Invoice Request
                        </SubmitButton>
                      </form>
                    </div>
                  </div>

                  {/* Right Column: Knowledge Base & Roadmap */}
                  <div className="lg:col-span-5 p-8 bg-slate-50/30 space-y-8">
                    <div>
                      <h3 className="text-xl font-bold flex items-center gap-2 mb-6">
                        <MessageSquare className="w-5 h-5 text-primary" />
                        Client Education
                      </h3>
                      <form action={updateProjectMeta} className="space-y-6">
                        <input type="hidden" name="projectId" value={project._id.toString()} />
                        <div className="space-y-2">
                          <label className="text-xs font-black uppercase text-slate-500 tracking-widest pl-1">Our Approach</label>
                          <textarea
                            name="approach"
                            defaultValue={project.approach}
                            placeholder="Detail our methodology for this specific client..."
                            className="w-full text-sm border-2 rounded-xl p-4 h-36 focus:border-primary outline-none transition-all bg-white shadow-sm"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-black uppercase text-slate-500 tracking-widest pl-1">Operational Stages</label>
                          <textarea
                            name="stages"
                            defaultValue={project.stages?.join("\n")}
                            placeholder="Step 1: Planning&#10;Step 2: Execution..."
                            className="w-full text-sm border-2 rounded-xl p-4 h-36 font-mono focus:border-primary outline-none transition-all bg-white shadow-sm"
                          />
                          <p className="text-[10px] text-muted-foreground pl-1">One stage per line. These map directly to the client's live roadmap.</p>
                        </div>
                        <SubmitButton variant="default" className="w-full shadow-md">Sync Client Portal</SubmitButton>
                      </form>
                    </div>

                    <div className="pt-8 border-t space-y-4">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className="uppercase font-bold tracking-tighter">System Audit</span>
                        <span>Project ID: {project._id.toString().slice(-8).toUpperCase()}</span>
                      </div>
                      <div className="p-4 bg-white rounded-xl border border-slate-200 text-[11px] leading-relaxed text-slate-500">
                        Modified by Zyntrix Admin at {new Date(project.updatedAt).toLocaleString()}.
                        All automated notifications logged and dispatched securely.
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>
    </div>
  )
}
