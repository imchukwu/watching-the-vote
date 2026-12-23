import { useState, useRef, useEffect } from "react";
import { UploadCloud, File, Check, Copy, ExternalLink, Download, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { uploadFile, UploadedFile } from "@/lib/api";

export function AdminFiles() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Load existing uploads from localStorage if available
    try {
      const stored = localStorage.getItem("wtv_dynamic_uploads");
      if (stored) {
        setFiles(JSON.parse(stored));
      }
    } catch {}
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    setUploading(true);
    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const item = await uploadFile(selectedFiles[i]);
        setFiles((prev) => [item, ...prev]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const copyUrl = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold font-mono text-white flex items-center gap-2">
          <UploadCloud className="h-5 w-5 text-emerald-400" />
          Dynamic File Uploader & Asset Hub
        </h2>
        <p className="text-xs text-slate-400">
          Upload PDF statements, election spreadsheets, observer training materials, and infographics directly to the backend.
        </p>
      </div>

      {/* Dropzone */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-slate-700 hover:border-emerald-500/60 bg-slate-900/40 hover:bg-slate-900/80 rounded-xl p-8 text-center cursor-pointer transition group"
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          multiple
          className="hidden"
        />
        <div className="mx-auto w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-emerald-400 group-hover:bg-emerald-950/40 transition mb-3">
          <UploadCloud className="h-6 w-6" />
        </div>
        {uploading ? (
          <div>
            <p className="text-sm font-semibold text-emerald-400 animate-pulse">
              Uploading files to backend storage...
            </p>
            <p className="text-xs text-slate-500 mt-1">Please wait a moment</p>
          </div>
        ) : (
          <div>
            <p className="text-sm font-semibold text-white">
              Drop files here or click to browse
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Accepts PDF, Word, Excel, CSV, PNG, JPG, and ZIP files up to 50MB
            </p>
          </div>
        )}
      </div>

      {/* Uploaded Files Table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-xs font-semibold text-white font-mono uppercase tracking-wider">
            Uploaded Media & Documents ({files.length})
          </h3>
        </div>

        {files.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">
            No files uploaded yet in this session. Drop your election documents above!
          </div>
        ) : (
          <div className="divide-y divide-slate-800/60">
            {files.map((f) => (
              <div key={f.id} className="p-4 flex items-center justify-between gap-4 hover:bg-slate-800/30 transition">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded bg-slate-800 text-slate-300">
                    <File className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate max-w-md">
                      {f.originalName || f.filename}
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5 font-mono">
                      <span>{formatSize(f.size)}</span>
                      <span>•</span>
                      <span>{f.mimeType}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => copyUrl(f.id, f.url)}
                    className="h-8 px-2 text-xs text-slate-300 hover:text-white hover:bg-slate-800"
                  >
                    {copiedId === f.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400 mr-1" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 mr-1 text-slate-400" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </Button>
                  <a
                    href={f.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 bg-emerald-950/40 hover:bg-emerald-950/60 border border-emerald-500/30 px-2.5 py-1.5 rounded-md"
                  >
                    <ExternalLink className="h-3 w-3" />
                    <span>Open</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
