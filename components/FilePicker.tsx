"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FileText, X } from "lucide-react"

export function FilePicker({ name, label }: { name: string; label: string }) {
    const [files, setFiles] = useState<File[]>([])

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFiles(Array.from(e.target.files))
        }
    }

    const removeFile = (index: number) => {
        // Note: Re-creating FileList is not easily possible for security reasons,
        // but we can clear the input if needed. However, since we are sending via form data,
        // deleting from the state won't delete from the input. 
        // To solve this properly, we'd need to manage the form state manually.
        // For now, we'll just show the list and tell them they can re-select.
    }

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor={name}>{label}</Label>
                <Input
                    id={name}
                    name={name}
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="cursor-pointer"
                />
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mt-1.5 opacity-60">
                    Photos, PDFs, Brand Guidelines, etc.
                </p>
            </div>

            {files.length > 0 && (
                <div className="bg-slate-50 p-4 rounded-xl border border-dashed border-slate-200 space-y-2">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Files ready for upload ({files.length})</p>
                    <div className="space-y-1">
                        {files.map((file, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs bg-white p-2 rounded-lg border shadow-sm">
                                <FileText className="w-3 h-3 text-primary" />
                                <span className="flex-1 truncate font-medium">{file.name}</span>
                                <span className="text-slate-400 capitalize">{(file.size / 1024).toFixed(1)} KB</span>
                            </div>
                        ))}
                    </div>
                    <p className="text-[10px] text-orange-500 font-bold">Files will be uploaded when you submit the form.</p>
                </div>
            )}
        </div>
    )
}
