import clientPromise from "@/lib/mongodb"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, LayoutPanelTop, CheckCircle2, Clock, PlayCircle } from "lucide-react"

export default async function PublicBoard() {
  const client = await clientPromise
  const db = client.db("zyntrix")

  // Join projects with client names but exclude sensitive details
  const projects = await db
    .collection("projects")
    .aggregate([
      {
        $lookup: {
          from: "clients",
          localField: "clientId",
          foreignField: "_id",
          as: "clientInfo",
        },
      },
      {
        $unwind: "$clientInfo",
      },
      {
        $project: {
          name: 1,
          status: 1,
          clientName: "$clientInfo.name",
          updatedAt: 1,
        },
      },
    ])
    .toArray()

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      <header className="border-b bg-white px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <img src="https://www.zyntrix.in/logoo.png" alt="Zyntrix" className="w-8 h-8 object-contain" />
          <span className="font-bold text-xl tracking-tight">Zyntrix Board</span>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link href="/">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Client Login
          </Link>
        </Button>
      </header>

      <main className="flex-1 p-6 md:p-12">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center md:text-left space-y-2">
            <h1 className="text-4xl font-bold tracking-tight text-foreground flex items-center gap-3">
              <LayoutPanelTop className="w-8 h-8 text-primary" />
              Live Project Board
            </h1>
            <p className="text-muted-foreground text-lg">
              Transparency in action. Track our current agency workload and delivery status.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.length > 0 ? (
              projects.map((project) => (
                <Card
                  key={project._id.toString()}
                  className="border-none shadow-md hover:shadow-lg transition-shadow bg-white overflow-hidden group"
                >
                  <div className="h-1 bg-primary/10 group-hover:bg-primary transition-colors" />
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <Badge
                        variant={project.status === "Completed" ? "default" : "secondary"}
                        className="flex items-center gap-1"
                      >
                        {project.status === "Completed" && <CheckCircle2 className="w-3 h-3" />}
                        {project.status === "In Progress" && <PlayCircle className="w-3 h-3" />}
                        {project.status === "Pending" && <Clock className="w-3 h-3" />}
                        {project.status}
                      </Badge>
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                        {new Date(project.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <CardTitle className="text-xl mt-4 line-clamp-1">{project.name}</CardTitle>
                    <CardDescription className="font-medium text-slate-600">
                      Client: {project.clientName}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="mt-4 pt-4 border-t flex items-center gap-2 text-xs text-muted-foreground italic">
                      <p>View restricted to public details only</p>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-full py-20 text-center space-y-4">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto">
                  <Clock className="w-10 h-10 text-slate-300" />
                </div>
                <h3 className="text-xl font-semibold">No public projects listed</h3>
                <p className="text-muted-foreground">Our project board will update as we onboard new clients.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t py-8 px-6 bg-white mt-auto">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
          <p>© 2026 Zyntrix. Professional Agency Services.</p>
          <div className="flex gap-6">
            <Link href="https://www.zyntrix.in" className="hover:text-primary transition-colors">
              Official Website
            </Link>
            <Link href="mailto:zyntrix.company@gmail.com" className="hover:text-primary transition-colors">
              Contact Support
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
