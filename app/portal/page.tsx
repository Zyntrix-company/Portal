import { cookies } from "next/headers"
import clientPromise from "@/lib/mongodb"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { CalendarDays, DollarSign, Clock, MessageSquare, Star, Target, FileText, Image as ImageIcon, Rocket, ExternalLink } from "lucide-react"
import { revalidatePath } from "next/cache"

async function submitFeedback(formData: FormData) {
  "use server"
  const feedback = formData.get("feedback") as string
  const projectId = formData.get("projectId") as string
  const cookieStore = await cookies()
  const accessCode = cookieStore.get("zyntrix_access_code")?.value

  if (!accessCode || !feedback) return

  const client = await clientPromise
  const db = client.db("zyntrix")

  await db
    .collection("projects")
    .updateOne(
      { _id: new (require("mongodb").ObjectId)(projectId) },
      { $push: { feedback: { text: feedback, date: new Date() } } },
    )

  revalidatePath("/portal")
}

async function submitReview(formData: FormData) {
  "use server"
  const rating = Number(formData.get("rating"))
  const testimonial = formData.get("testimonial") as string
  const projectId = formData.get("projectId") as string
  const cookieStore = await cookies()
  const accessCode = cookieStore.get("zyntrix_access_code")?.value

  if (!accessCode || !testimonial || !rating) return

  const client = await clientPromise
  const db = client.db("zyntrix")

  await db
    .collection("projects")
    .updateOne(
      { _id: new (require("mongodb").ObjectId)(projectId) },
      { $set: { rating, testimonial, updatedAt: new Date() } },
    )

  revalidatePath("/portal")
}

export default async function PortalPage() {
  const cookieStore = await cookies()
  const accessCode = cookieStore.get("zyntrix_access_code")?.value

  const client = await clientPromise
  const db = client.db("zyntrix")

  const agencyClient = await db.collection("clients").findOne({ accessCode })
  const project = await db.collection("projects").findOne({ clientId: agencyClient?._id })

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
          <Clock className="w-8 h-8 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-bold">No active project found</h2>
        <p className="text-muted-foreground max-w-sm">
          We haven't assigned a project to your account yet. Please contact us if you believe this is an error.
        </p>
      </div>
    )
  }

  const isCompleted = project.status === "Completed"

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
          <p className="text-muted-foreground mt-1">Project tracking and collaboration</p>
        </div>
        <Badge variant={isCompleted ? "default" : "secondary"} className="px-4 py-1 text-sm font-semibold">
          {project.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Progress Card */}
          <Card className="border-none shadow-md overflow-hidden">
            <div className="h-2 bg-primary/20 w-full">
              <div
                className="h-full bg-primary transition-all duration-1000 ease-out"
                style={{ width: `${project.progress}%` }}
              />
            </div>
            <CardHeader>
              <div className="flex justify-between items-center mb-2">
                <CardTitle className="text-xl">Project Progress</CardTitle>
                <span className="text-2xl font-bold text-primary">{project.progress}%</span>
              </div>
              <Progress value={project.progress} className="h-3" />
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-muted-foreground leading-relaxed">{project.description}</p>

              {project.endGoals && (
                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" />
                    Project End Goals
                  </h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{project.endGoals}</p>
                </div>
              )}

              {project.clientInputs && project.clientInputs.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" />
                    Your Project Inputs
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {project.clientInputs?.map((file: any, index: number) => (
                      <a
                        key={index}
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3 rounded-lg border bg-slate-50/50 hover:bg-slate-100 transition-colors group"
                      >
                        {file.type?.includes('image') ? (
                          <ImageIcon className="w-5 h-5 text-blue-500" />
                        ) : (
                          <FileText className="w-5 h-5 text-orange-500" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate group-hover:text-primary transition-colors">
                            {file.name}
                          </p>
                          <p className="text-[10px] text-muted-foreground uppercase">
                            {file.type?.split('/')[1] || 'file'}
                          </p>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* External Resources from Onboarding/Admin */}
              {(project.links?.github || project.links?.live) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                  {project.links.github && (
                    <a href={project.links.github} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-4 rounded-xl border bg-slate-900 text-white hover:bg-slate-800 transition-all">
                      <Star className="w-5 h-5" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest opacity-60">Source Code</p>
                        <p className="text-sm font-bold">GitHub Repository</p>
                      </div>
                    </a>
                  )}
                  {project.links.live && (
                    <a href={project.links.live} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-4 rounded-xl border bg-primary text-white hover:bg-primary/90 transition-all">
                      <ExternalLink className="w-5 h-5" />
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest opacity-60">Live Preview</p>
                        <p className="text-sm font-bold">Staging / Production</p>
                      </div>
                    </a>
                  )}
                </div>
              )}

              {project.deliverables && project.deliverables.length > 0 && (
                <div className="space-y-4 pt-6 mt-6 border-t font-sans">
                  <h3 className="font-bold text-lg flex items-center gap-2">
                    <Rocket className="w-5 h-5 text-primary" />
                    Project Deliverables & Results
                  </h3>
                  <div className="grid grid-cols-1 gap-3">
                    {project.deliverables.map((del: any, idx: number) => (
                      <a
                        key={idx}
                        href={del.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-white hover:border-primary/50 hover:shadow-md transition-all group"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center text-primary group-hover:bg-primary/10 transition-colors">
                            {del.category === 'Github' ? <Star className="w-5 h-5" /> :
                              del.category === 'Live' ? <ExternalLink className="w-5 h-5" /> :
                                <FileText className="w-5 h-5" />
                            }
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{del.name}</p>
                            <p className="text-xs text-slate-500">{del.category} Deliverable • {new Date(del.addedAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-primary" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {project.approach && (
                <div className="space-y-2 pt-4 border-t">
                  <h3 className="font-semibold text-primary">Our Approach</h3>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{project.approach}</p>
                </div>
              )}

              {project.stages && project.stages.length > 0 && (
                <div className="space-y-4 pt-4 border-t">
                  <h3 className="font-semibold text-primary">Project Roadmap</h3>
                  <div className="space-y-4">
                    {project.stages.map((stage: string, idx: number) => {
                      const isLast = idx === project.stages.length - 1;
                      const isCompleted = !isLast || project.progress === 100;
                      const isCurrent = isLast && project.progress < 100;

                      return (
                        <div key={idx} className="flex items-center gap-4 group/roadmap">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500 ${isCompleted ? 'bg-green-500 text-white shadow-lg shadow-green-200' :
                            isCurrent ? 'bg-primary text-white animate-pulse shadow-lg shadow-primary/30' :
                              'bg-slate-200 text-slate-500'
                            }`}>
                            {isCompleted ? '✓' : idx + 1}
                          </div>
                          <div className="flex-1">
                            <span className={`text-sm block transition-all ${isCompleted ? 'text-slate-400 font-medium' : 'text-slate-900 font-bold'}`}>
                              {stage}
                            </span>
                            {isCurrent && (
                              <span className="text-[10px] uppercase tracking-widest text-primary font-black animate-pulse">Current Phase</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter className="bg-slate-50/50 border-t grid grid-cols-2 md:grid-cols-3 gap-4 py-4">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-primary" />
                <div className="text-xs">
                  <p className="text-muted-foreground font-medium uppercase tracking-wider">Start Date</p>
                  <p className="font-semibold">{new Date(project.startDate).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-primary" />
                <div className="text-xs">
                  <p className="text-muted-foreground font-medium uppercase tracking-wider">Total Amount</p>
                  <p className="font-semibold">${project.amount.toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                <div className="text-xs">
                  <p className="text-muted-foreground font-medium uppercase tracking-wider">Last Update</p>
                  <p className="font-semibold">
                    {new Date(project.updatedAt).toLocaleDateString()} at {new Date(project.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            </CardFooter>
          </Card>

          {/* Feedback Section */}
          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary" />
                Project Input & Feedback
              </CardTitle>
              <CardDescription>Submit additional requirements or feedback directly to our team.</CardDescription>
            </CardHeader>
            <CardContent>
              <form action={submitFeedback} className="space-y-4">
                <input type="hidden" name="projectId" value={project._id.toString()} />
                <div className="space-y-2">
                  <Label htmlFor="feedback">Your Message</Label>
                  <Textarea
                    id="feedback"
                    name="feedback"
                    placeholder="Tell us what's on your mind..."
                    className="min-h-[120px] resize-none"
                    required
                  />
                </div>
                <Button type="submit" className="bg-primary text-primary-foreground">
                  Send to Zyntrix
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          {/* Post-Completion Section */}
          {isCompleted && (
            <Card className="border-primary border-2 shadow-lg bg-primary/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                  <Star className="w-5 h-5" />
                  Rate Our Work
                </CardTitle>
                <CardDescription>Your testimonial helps us grow. Thank you for choosing Zyntrix!</CardDescription>
              </CardHeader>
              <CardContent>
                {project.rating ? (
                  <div className="text-center py-4 space-y-2">
                    <div className="flex justify-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-6 h-6 ${s <= project.rating ? "fill-primary text-primary" : "text-muted"}`}
                        />
                      ))}
                    </div>
                    <p className="italic text-muted-foreground">"{project.testimonial}"</p>
                    <p className="text-sm font-semibold">Thank you for your feedback!</p>
                  </div>
                ) : (
                  <form action={submitReview} className="space-y-4">
                    <input type="hidden" name="projectId" value={project._id.toString()} />
                    <div className="space-y-2">
                      <Label htmlFor="rating">Rating (1-5)</Label>
                      <select
                        name="rating"
                        id="rating"
                        className="w-full flex h-10 items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        required
                      >
                        <option value="5">5 - Excellent</option>
                        <option value="4">4 - Good</option>
                        <option value="3">3 - Average</option>
                        <option value="2">2 - Poor</option>
                        <option value="1">1 - Terrible</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="testimonial">Testimonial</Label>
                      <Textarea
                        id="testimonial"
                        name="testimonial"
                        placeholder="How was your experience working with us?"
                        className="min-h-[100px]"
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full bg-primary text-primary-foreground font-bold">
                      Submit Review
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          )}

          {/* Quick Info / Team */}
          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle className="text-lg">Contact Team</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100 p-1">
                  <img src="https://www.zyntrix.in/logoo.png" alt="Zyntrix" className="w-full h-full object-contain" />
                </div>
                <div>
                  <p className="text-sm font-bold">Project Manager</p>
                  <p className="text-xs text-muted-foreground">Zyntrix Agency</p>
                </div>
              </div>
              <div className="pt-4 border-t space-y-2">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Agency Email</p>
                <p className="text-sm font-medium">zyntrix.company@gmail.com</p>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mt-4">
                  WhatsApp / Phone
                </p>
                <p className="text-sm font-medium">+91 8273194768</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
