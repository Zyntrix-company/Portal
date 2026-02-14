import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import clientPromise from "@/lib/mongodb"
import { redirect } from "next/navigation"
import { sendWelcomeEmail } from "@/lib/email"
import { uploadToCloudinary } from "@/lib/cloudinary"
import { FilePicker } from "@/components/FilePicker"
import { cookies } from "next/headers"

async function createProject(formData: FormData) {
  "use server"
  const name = formData.get("clientName") as string
  const email = formData.get("clientEmail") as string
  const phone = formData.get("clientPhone") as string
  const projectName = formData.get("projectName") as string
  const description = formData.get("description") as string
  const endGoals = formData.get("endGoals") as string
  const githubLink = formData.get("githubLink") as string
  const liveLink = formData.get("liveLink") as string
  const startDate = formData.get("startDate") ? new Date(formData.get("startDate") as string) : new Date()
  const amount = Number(formData.get("amount"))
  const zyntrixAmount = Number(formData.get("zyntrixAmount"))
  const vanshAmount = Number(formData.get("vanshAmount"))
  const poojaAmount = Number(formData.get("poojaAmount"))
  const isPaid = formData.get("isPaid") === "true"
  const files = formData.getAll("clientInputs") as File[]

  const cookieStore = await cookies()
  const activeAdmin = cookieStore.get("zyntrix_active_admin")?.value || "Vansh"

  // Upload files to Cloudinary
  const uploadedFiles = []
  for (const file of files) {
    if (file.size > 0) {
      try {
        const url = await uploadToCloudinary(file)
        uploadedFiles.push({
          name: file.name,
          url: url,
          type: file.type,
          uploadedAt: new Date(),
        })
      } catch (error) {
        console.error("Cloudinary upload failed for file:", file.name, error)
      }
    }
  }

  // Generate 4-digit code
  const accessCode = Math.floor(1000 + Math.random() * 9000).toString()

  const client = await clientPromise
  const db = client.db("zyntrix")

  // 1. Create Client
  const clientResult = await db.collection("clients").insertOne({
    name,
    email,
    phone: phone || null,
    accessCode,
    createdAt: new Date(),
  })

  // 2. Create Project
  await db.collection("projects").insertOne({
    clientId: clientResult.insertedId,
    name: projectName,
    description,
    endGoals,
    clientInputs: uploadedFiles,
    deliverables: [],
    links: {
      github: githubLink || null,
      live: liveLink || null,
    },
    startDate,
    onboardedBy: activeAdmin,
    amount,
    revenueSplit: {
      zyntrix: zyntrixAmount,
      vansh: vanshAmount,
      pooja: poojaAmount,
    },
    isPaid,
    status: "Pending",
    progress: 0,
    feedback: [],
    updatedAt: new Date(),
  })

  try {
    // Only send email if it's a new "real-time" project (optional check, but for now we keep it)
    await sendWelcomeEmail({
      to: email,
      clientName: name,
      projectName,
      projectDescription: description,
    })
  } catch (error) {
    console.error("[v0] Failed to send onboarding email:", error)
  }

  redirect("/admin")
}

export default function NewProjectPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Project Onboarding</h1>
          <p className="text-muted-foreground mt-1">Setup profile, project, and financials.</p>
        </div>
        <div className="bg-primary/10 text-primary px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest border border-primary/20">
          Admin Controlled
        </div>
      </div>

      <form action={createProject} className="space-y-6">
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Client Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="clientName">Full Name</Label>
                <Input id="clientName" name="clientName" placeholder="John Doe" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="clientEmail">Email Address</Label>
                <Input id="clientEmail" name="clientEmail" type="email" placeholder="john@example.com" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="clientPhone">Phone Number (Optional)</Label>
              <Input id="clientPhone" name="clientPhone" type="tel" placeholder="+91 00000 00000" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Project Scope</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="projectName">Project Name</Label>
                <Input id="projectName" name="projectName" placeholder="Brand Identity System" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount">Contract Amount (₹)</Label>
                <Input id="amount" name="amount" type="number" placeholder="2500" required />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Timeline Start</Label>
                <Input id="startDate" name="startDate" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
              </div>
              <div className="space-y-2 flex flex-col justify-end">
                <div className="flex items-center gap-2 h-10 px-3 bg-slate-50 rounded-md border">
                  <input type="checkbox" id="isPaid" name="isPaid" value="true" className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary" />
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
                  <Input id="zyntrixAmount" name="zyntrixAmount" type="number" placeholder="0" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vanshAmount" className="text-xs">Vansh</Label>
                  <Input id="vanshAmount" name="vanshAmount" type="number" placeholder="0" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="poojaAmount" className="text-xs">Pooja</Label>
                  <Input id="poojaAmount" name="poojaAmount" type="number" placeholder="0" required />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Brief Description (Client Context)</Label>
              <Textarea id="description" name="description" placeholder="Notes from initial call, requirements summary..." required className="min-h-[120px]" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endGoals">End Goals</Label>
              <Textarea id="endGoals" name="endGoals" placeholder="What are the key outcomes?" required />
            </div>
            <FilePicker name="clientInputs" label="Project Assets & Initial Files" />
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle>External Resources (Optional)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="githubLink">GitHub Repository</Label>
                <Input id="githubLink" name="githubLink" placeholder="https://github.com/..." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="liveLink">Live Preview / Staging</Label>
                <Input id="liveLink" name="liveLink" placeholder="https://project.vercel.app" />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button variant="ghost" asChild>
            <Link href="/admin">Cancel</Link>
          </Button>
          <Button type="submit" className="bg-primary text-primary-foreground px-8">
            Onboard Client & Start Project
          </Button>
        </div>
      </form>
    </div>
  )
}
