import clientPromise from "@/lib/mongodb"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { revalidatePath } from "next/cache"
import { sendPortalAccessEmail, sendAlmostDoneEmail } from "@/lib/email"
import { ObjectId } from "mongodb"
import { Button } from "@/components/ui/button"
import Link from "next/link"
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

import { ProjectCard } from "@/components/ProjectCard"

// ... (keep server actions above as they are)

// ==============================
// Page Component
// ==============================
export default async function ProjectsPage() {
  const client = await clientPromise
  const db = client.db("zyntrix")
  const projects = await db.collection("projects").find().sort({ updatedAt: -1 }).toArray()

  const actions = {
    sendNinetyPercentMilestone,
    setMilestone,
    updateProjectMeta,
    startProject,
    addDeliverable,
    removeDeliverable,
    updateStatus
  }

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

      <div className="grid gap-8">
        {projects.map((project: any) => (
          <ProjectCard
            key={project._id.toString()}
            project={JSON.parse(JSON.stringify(project))}
            actions={actions}
          />
        ))}
      </div>
    </div>
  )
}
