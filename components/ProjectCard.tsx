"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SubmitButton } from "@/components/SubmitButton"
import { DeliverableForm } from "@/components/DeliverableForm"
import Link from "next/link"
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
    ExternalLink,
    ChevronDown,
    ChevronUp
} from "lucide-react"

interface ProjectCardProps {
    project: any
    actions: {
        sendNinetyPercentMilestone: (formData: FormData) => Promise<void>
        setMilestone: (formData: FormData) => Promise<void>
        updateProjectMeta: (formData: FormData) => Promise<void>
        startProject: (formData: FormData) => Promise<void>
        addDeliverable: (formData: FormData) => Promise<void>
        removeDeliverable: (formData: FormData) => Promise<void>
        updateStatus: (formData: FormData) => Promise<void>
    }
}

export function ProjectCard({ project, actions }: ProjectCardProps) {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <div className="group animate-in slide-in-from-bottom-5 duration-1000">
            <Card className="border-none shadow-xl overflow-hidden ring-1 ring-slate-200">
                {/* Clickable Header Section */}
                <div
                    onClick={() => setIsOpen(!isOpen)}
                    className="bg-gradient-to-r from-slate-900 to-slate-800 p-8 text-white cursor-pointer hover:from-slate-800 hover:to-slate-700 transition-all relative"
                >
                    <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                        <div className="space-y-4 flex-1">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                                    <Layout className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                    <h2 className="text-3xl font-bold tracking-tight">{project.name}</h2>
                                    {project.onboardedBy && (
                                        <div className={`mt-1 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${project.onboardedBy === 'Vansh' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'}`}>
                                            Onboarded by {project.onboardedBy}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <p className="text-slate-300 max-w-2xl text-lg leading-relaxed">{project.description}</p>
                            <div className="flex flex-wrap gap-4 pt-2">
                                <div className="flex items-center gap-2 text-sm bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
                                    <DollarSign className="w-4 h-4 text-green-400" />
                                    <span className="font-semibold">₹{project.amount} Budget</span>
                                    {project.revenueSplit && (
                                        <div className="flex items-center gap-2 ml-2 pl-4 border-l border-white/20">
                                            <span className="text-[10px] text-white/40">SPLIT:</span>
                                            <span className="text-[10px] text-primary">ZY:₹{project.revenueSplit.zyntrix}</span>
                                            <span className="text-[10px] text-blue-400">VN:₹{project.revenueSplit.vansh}</span>
                                            <span className="text-[10px] text-rose-400">PJ:₹{project.revenueSplit.pooja}</span>
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 text-sm bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
                                    <Calendar className="w-4 h-4 text-blue-400" />
                                    <span>Started {new Date(project.startDate).toLocaleDateString()}</span>
                                </div>
                                {project.isPaid && (
                                    <div className="flex items-center gap-2 text-sm bg-green-500/20 px-3 py-1.5 rounded-full border border-green-500/30 text-green-400">
                                        <CheckCircle2 className="w-4 h-4" />
                                        <span className="font-bold">PAID</span>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-3">
                            <div className="flex gap-2">
                                <Button asChild variant="outline" size="sm" className="bg-white/10 text-white border-white/20 hover:bg-white/20" onClick={(e) => e.stopPropagation()}>
                                    <Link href={`/admin/projects/${project._id.toString()}/edit`}>
                                        <Settings2 className="w-4 h-4 mr-2" />
                                        Edit Project
                                    </Link>
                                </Button>
                                <Badge className="px-6 py-2 text-lg font-bold bg-primary hover:bg-primary shadow-lg shadow-primary/20">
                                    {project.status}
                                </Badge>
                            </div>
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

                    <div className="absolute right-8 bottom-4 text-white/30 flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
                        {isOpen ? 'Click to collapse' : 'Click to expand details'}
                        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                </div>

                {/* Expandable Content Section */}
                {isOpen && (
                    <CardContent className="p-0 animate-in slide-in-from-top-2 duration-300">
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
                                        <form action={actions.updateStatus} className="space-y-3 mt-4">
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
                                                <form action={actions.startProject}>
                                                    <input type="hidden" name="projectId" value={project._id.toString()} />
                                                    <SubmitButton className="w-full bg-green-600 hover:bg-green-700">🚀 Kickoff Project</SubmitButton>
                                                </form>
                                            ) : (
                                                <div className="grid grid-cols-2 gap-2">
                                                    <form action={actions.setMilestone}>
                                                        <input type="hidden" name="projectId" value={project._id.toString()} />
                                                        <input type="hidden" name="progress" value="50" />
                                                        <SubmitButton variant="outline" size="sm" className="w-full border-blue-200 text-blue-700 hover:bg-blue-50">Set 50%</SubmitButton>
                                                    </form>
                                                    <form action={actions.setMilestone}>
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
                                                <form action={actions.removeDeliverable}>
                                                    <input type="hidden" name="projectId" value={project._id.toString()} />
                                                    <input type="hidden" name="url" value={del.url} />
                                                    <button type="submit" className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-colors">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </form>
                                            </div>
                                        ))}
                                    </div>

                                    <DeliverableForm projectId={project._id.toString()} addDeliverableAction={actions.addDeliverable} />
                                </div>

                                <div className="bg-orange-50/50 p-6 rounded-2xl border border-orange-100 italic">
                                    <h4 className="font-bold text-sm uppercase tracking-wider text-orange-700 flex items-center gap-2 mb-4">
                                        <Rocket className="w-4 h-4" />
                                        Pre-Completion Push (90%)
                                    </h4>
                                    <form action={actions.sendNinetyPercentMilestone} className="space-y-4">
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
                                    <form action={actions.updateProjectMeta} className="space-y-6">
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
                )}
            </Card>
        </div>
    )
}
