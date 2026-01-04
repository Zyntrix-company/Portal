"use client"

import { useState } from "react"
import { SubmitButton } from "./SubmitButton"
import { Plus, LinkIcon, FileUp, Github, ExternalLink, FileText } from "lucide-react"

interface DeliverableFormProps {
    projectId: string
    addDeliverableAction: (formData: FormData) => Promise<void>
}

export function DeliverableForm({ projectId, addDeliverableAction }: DeliverableFormProps) {
    const [type, setType] = useState<"link" | "file">("link")
    const [fileName, setFileName] = useState<string>("")

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFileName(e.target.files[0].name)
        }
    }

    return (
        <form action={addDeliverableAction} className="space-y-4">
            <input type="hidden" name="projectId" value={projectId} />

            <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider ml-1">Label Name</label>
                    <input
                        name="name"
                        placeholder="e.g. GitHub Repo, Final PDF"
                        required
                        className="w-full h-10 px-3 text-xs border rounded-xl bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm"
                    />
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider ml-1">Category</label>
                    <select
                        name="category"
                        className="w-full h-10 px-3 text-xs border rounded-xl bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm cursor-pointer"
                    >
                        <option value="Github">Github Repo</option>
                        <option value="Live">Live URL</option>
                        <option value="PDF">PDF / Document</option>
                        <option value="Other">Other Asset</option>
                    </select>
                </div>
            </div>

            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center gap-2 mb-2">
                    <button
                        type="button"
                        onClick={() => setType("link")}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all ${type === "link"
                                ? "bg-slate-900 text-white shadow-md"
                                : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                            }`}
                    >
                        <LinkIcon className="w-3 h-3" />
                        External Link
                    </button>
                    <button
                        type="button"
                        onClick={() => setType("file")}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-all ${type === "file"
                                ? "bg-slate-900 text-white shadow-md"
                                : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                            }`}
                    >
                        <FileUp className="w-3 h-3" />
                        Upload File
                    </button>
                    <input type="hidden" name="type" value={type} />
                </div>

                {type === "link" ? (
                    <div className="animate-in fade-in slide-in-from-top-1 duration-300">
                        <input
                            name="url"
                            type="url"
                            placeholder="https://..."
                            required={type === "link"}
                            className="w-full h-10 px-3 text-xs border rounded-xl bg-slate-50 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                        />
                    </div>
                ) : (
                    <div className="animate-in fade-in slide-in-from-top-1 duration-300">
                        <label className="relative flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 hover:bg-slate-100 hover:border-slate-300 transition-all cursor-pointer group">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <FileUp className={`w-6 h-6 mb-2 ${fileName ? 'text-primary' : 'text-slate-400'}`} />
                                <p className="text-xs text-slate-500 font-medium">
                                    {fileName ? fileName : "Click to select a file from your system"}
                                </p>
                                <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-tighter">Images, PDFs, ZIPs allowed</p>
                            </div>
                            <input
                                type="file"
                                name="file"
                                className="hidden"
                                onChange={handleFileChange}
                                required={type === "file"}
                            />
                        </label>
                    </div>
                )}
            </div>

            <SubmitButton variant="default" className="w-full font-bold h-11 shadow-lg shadow-primary/10 transition-transform active:scale-[0.98]">
                Deploy Deliverable to Portal
            </SubmitButton>
        </form>
    )
}
