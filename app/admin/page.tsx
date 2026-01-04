import { CardFooter } from "@/components/ui/card"
import clientPromise from "@/lib/mongodb"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Users, FolderKanban, CheckCircle2, TrendingUp } from "lucide-react"
import Link from "next/link"

export default async function AdminDashboard() {
  const client = await clientPromise
  const db = client.db("zyntrix")

  const totalClients = await db.collection("clients").countDocuments()
  const activeProjects = await db.collection("projects").countDocuments({ status: { $ne: "Completed" } })
  const completedProjects = await db.collection("projects").countDocuments({ status: "Completed" })

  const recentClients = await db.collection("clients").find().sort({ createdAt: -1 }).limit(5).toArray()

  const recentFeedback = await db
    .collection("projects")
    .find({ feedback: { $exists: true, $not: { $size: 0 } } })
    .sort({ updatedAt: -1 })
    .limit(3)
    .toArray()

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
          <p className="text-muted-foreground">Manage your agency growth and client projects.</p>
        </div>
        <div className="flex gap-3">
          <Button asChild className="bg-primary text-primary-foreground">
            <Link href="/admin/projects/new">
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <Users className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalClients}</div>
            <p className="text-xs text-muted-foreground">+2 from last month</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
            <FolderKanban className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeProjects}</div>
            <p className="text-xs text-muted-foreground">Currently in development</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle2 className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedProjects}</div>
            <p className="text-xs text-muted-foreground">Successfully delivered</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Engagement</CardTitle>
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94%</div>
            <p className="text-xs text-muted-foreground">Positive feedback rate</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Clients */}
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle>Recently Onboarded</CardTitle>
            <CardDescription>Latest clients added to the system.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentClients.length > 0 ? (
                recentClients.map((client) => (
                  <div
                    key={client._id.toString()}
                    className="flex items-center justify-between border-b pb-4 last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                        {client.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{client.name}</p>
                        <p className="text-xs text-muted-foreground">{client.email}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="font-mono">
                      {client.accessCode}
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-center text-muted-foreground py-4">No clients onboarded yet.</p>
              )}
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="ghost" className="w-full text-xs" asChild>
              <Link href="/admin/clients">View All Clients</Link>
            </Button>
          </CardFooter>
        </Card>

        {/* Recent Feedback */}
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle>Recent Client Input</CardTitle>
            <CardDescription>Direct feedback and testimonial updates.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentFeedback.length > 0 ? (
                recentFeedback.map((proj) => (
                  <div key={proj._id.toString()} className="border-l-2 border-primary pl-4 py-1">
                    <p className="text-sm font-medium">{proj.name}</p>
                    <p className="text-xs text-muted-foreground italic mt-1">
                      "{proj.feedback[proj.feedback.length - 1].text.substring(0, 100)}..."
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-center text-muted-foreground py-4">No recent feedback received.</p>
              )}
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="ghost" className="w-full text-xs" asChild>
              <Link href="/admin/feedback">View All Feedback</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
