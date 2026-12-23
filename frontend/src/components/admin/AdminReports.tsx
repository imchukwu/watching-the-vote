import { useState, useEffect, useRef } from "react";
import { FileText, Plus, Trash2, Download, UploadCloud, Search, Check, AlertCircle, FileCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getReports, createReport, deleteReport, uploadFile, getElections, ReportItem, ElectionItem } from "@/lib/api";

export function AdminReports() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [elections, setElections] = useState<ElectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [election, setElection] = useState("");
  const [type, setType] = useState("Final Report");
  const [pages, setPages] = useState("45");
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [summary, setSummary] = useState("");
  const [uploadedFileUrl, setUploadedFileUrl] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadData = async () => {
    setLoading(true);
    const [reps, els] = await Promise.all([getReports(), getElections()]);
    setReports(reps);
    setElections(els);
    if (els.length > 0 && !election) {
      setElection(els[0].name);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingDoc(true);
    try {
      const result = await uploadFile(file);
      setUploadedFileUrl(result.url);
      setUploadedFileName(file.name);
      setFeedback({ type: "success", message: `File "${file.name}" uploaded successfully!` });
    } catch (err: any) {
      setFeedback({ type: "error", message: "Failed to upload document file." });
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !election.trim()) {
      setFeedback({ type: "error", message: "Title and target election are required." });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      await createReport({
        id: `rep-${Date.now()}`,
        title: title.trim(),
        election: election.trim(),
        type,
        pages: Number(pages) || 1,
        year: Number(year) || new Date().getFullYear(),
        date: new Date().toISOString().slice(0, 10),
        fileUrl: uploadedFileUrl || "#",
        downloadUrl: uploadedFileUrl || "#",
        summary: summary.trim(),
      });

      setFeedback({ type: "success", message: `Report "${title}" published successfully!` });
      // Reset
      setTitle("");
      setPages("45");
      setSummary("");
      setUploadedFileUrl("");
      setUploadedFileName("");
      setShowAddForm(false);
      await loadData();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to publish report." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, reportTitle: string) => {
    if (!confirm(`Are you sure you want to delete report "${reportTitle}"?`)) return;
    await deleteReport(id);
    setFeedback({ type: "success", message: "Report deleted." });
    await loadData();
  };

  const filtered = reports.filter((r) =>
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    r.election.toLowerCase().includes(search.toLowerCase()) ||
    r.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-mono text-white flex items-center gap-2">
            <FileText className="h-5 w-5 text-emerald-400" />
            Observation Reports & Publications
          </h2>
          <p className="text-xs text-slate-400">
            Upload final observation reports, preliminary statements, research briefs, and policy documents.
          </p>
        </div>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold self-start sm:self-auto"
        >
          <UploadCloud className="h-4 w-4 mr-1.5" />
          {showAddForm ? "Cancel" : "Upload Report / Publication"}
        </Button>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
            feedback.type === "success"
              ? "bg-emerald-950/40 text-emerald-300 border border-emerald-500/30"
              : "bg-red-950/40 text-red-300 border border-red-500/30"
          }`}
        >
          {feedback.type === "success" ? (
            <Check className="h-4 w-4 text-emerald-400" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-400" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Upload & Publish Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-emerald-500/30 bg-slate-900/90 p-6 space-y-4 shadow-xl"
        >
          <h3 className="text-sm font-semibold text-white font-mono border-b border-slate-800 pb-2">
            Upload & Publish New Observation Document
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Report Title *
              </label>
              <Input
                placeholder="e.g. Edo 2024 Governorship Election: Final Observation Statement"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-slate-950 border-slate-700 text-white text-xs"
                required
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Target Election / Cycle *
              </label>
              <input
                list="elections-list"
                value={election}
                onChange={(e) => setElection(e.target.value)}
                placeholder="Select or enter election name"
                className="w-full bg-slate-950 border border-slate-700 rounded-md px-3 py-2 text-xs text-white"
                required
              />
              <datalist id="elections-list">
                {elections.map((e) => (
                  <option key={e.slug} value={e.name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Publication Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-md px-3 py-2 text-xs text-white"
              >
                <option value="Final Report">Final Observation Report</option>
                <option value="Preliminary Statement">Preliminary Statement</option>
                <option value="Research">Research & Comparative Study</option>
                <option value="Advisory">Advisory & Policy Brief</option>
                <option value="Factsheet">Factsheet & Infographics</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Page Count
              </label>
              <Input
                type="number"
                placeholder="e.g. 48"
                value={pages}
                onChange={(e) => setPages(e.target.value)}
                className="bg-slate-950 border-slate-700 text-white text-xs"
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Publication Year
              </label>
              <Input
                type="number"
                placeholder="e.g. 2026"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="bg-slate-950 border-slate-700 text-white text-xs"
              />
            </div>

            {/* Document File Uploader */}
            <div className="md:col-span-2">
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Attach Document File (PDF / Word / Spreadsheet)
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-700 hover:border-emerald-500/50 bg-slate-950/60 rounded-lg p-5 text-center cursor-pointer transition"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.zip"
                  className="hidden"
                />
                <UploadCloud className="h-6 w-6 text-slate-400 mx-auto mb-2" />
                {uploadingDoc ? (
                  <p className="text-xs text-emerald-400 font-medium animate-pulse">
                    Uploading document to backend...
                  </p>
                ) : uploadedFileName ? (
                  <div className="flex items-center justify-center gap-2 text-xs text-emerald-400 font-semibold">
                    <FileCheck className="h-4 w-4" />
                    <span>{uploadedFileName} (Attached)</span>
                  </div>
                ) : (
                  <div>
                    <p className="text-xs text-slate-300 font-medium">
                      Click to browse or drop PDF document here
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Supports PDF, DOCX, XLSX up to 50MB
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Executive Summary / Description
              </label>
              <textarea
                rows={3}
                placeholder="Key findings, methodology sample overview, and recommendations..."
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-md p-2.5 text-xs text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowAddForm(false)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              {submitting ? "Publishing..." : "Publish Report"}
            </Button>
          </div>
        </form>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
        <Input
          placeholder="Filter reports by title, election, or document type..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 bg-slate-900 border-slate-800 text-xs text-white"
        />
      </div>

      {/* Reports List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <div className="col-span-2 py-12 text-center text-xs text-slate-500">
            Loading reports...
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-span-2 py-12 text-center text-xs text-slate-500">
            No reports found matching query.
          </div>
        ) : (
          filtered.map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 hover:border-slate-700 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {r.type}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    {r.year} · {r.pages} Pages
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-semibold text-white leading-snug">
                  {r.title}
                </h3>
                <p className="mt-1 text-xs text-emerald-400 font-mono">
                  {r.election}
                </p>
                {r.summary && (
                  <p className="mt-2 text-xs text-slate-400 line-clamp-2">
                    {r.summary}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {r.fileUrl && r.fileUrl !== "#" ? (
                    <a
                      href={r.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 font-medium"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download Doc
                    </a>
                  ) : (
                    <span className="text-[11px] text-slate-500 italic">No file attached</span>
                  )}
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleDelete(r.id, r.title)}
                  className="h-7 w-7 p-0 text-slate-400 hover:text-red-400 hover:bg-red-950/20"
                  title="Delete report"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
