import { useState, useEffect } from "react";
import { AlertTriangle, Plus, Trash2, Search, Check, AlertCircle, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getIncidents, createIncident, deleteIncident, IncidentItem } from "@/lib/api";

const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT", "Gombe",
  "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara",
  "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau",
  "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara"
];

export function AdminIncidents() {
  const [incidents, setIncidents] = useState<IncidentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [type, setType] = useState("Logistics Delay");
  const [state, setState] = useState("Kano");
  const [lga, setLga] = useState("");
  const [pu, setPu] = useState("");
  const [severity, setSeverity] = useState<"Low" | "Medium" | "High" | "Critical">("Medium");
  const [status, setStatus] = useState<"Investigating" | "Verified" | "Escalated" | "Resolved">("Investigating");
  const [notes, setNotes] = useState("");

  const loadData = async () => {
    setLoading(true);
    const data = await getIncidents();
    setIncidents(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !state.trim()) {
      setFeedback({ type: "error", message: "Title and state are required." });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      await createIncident({
        id: `inc-${Date.now()}`,
        title: title.trim(),
        type,
        state,
        lga: lga.trim() || "Statewide",
        pu: pu.trim() || "Multiple PUs",
        severity,
        status,
        timestamp: new Date().toISOString(),
        notes: notes.trim(),
      });

      setFeedback({ type: "success", message: "Incident logged successfully!" });
      setTitle("");
      setLga("");
      setPu("");
      setNotes("");
      setShowAddForm(false);
      await loadData();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to log incident." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to remove this incident log?")) return;
    await deleteIncident(id);
    setFeedback({ type: "success", message: "Incident record removed." });
    await loadData();
  };

  const filtered = incidents.filter(
    (i) =>
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.state.toLowerCase().includes(search.toLowerCase()) ||
      (i.lga && i.lga.toLowerCase().includes(search.toLowerCase())) ||
      i.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-mono text-white flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-amber-400" />
            Situation Room Incident Tracker
          </h2>
          <p className="text-xs text-slate-400">
            Log, verify, and escalate election-day field anomalies, logistics delays, and technical failures.
          </p>
        </div>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold self-start sm:self-auto"
        >
          <Plus className="h-4 w-4 mr-1.5" />
          {showAddForm ? "Cancel" : "Log New Incident"}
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

      {/* Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-amber-500/30 bg-slate-900/90 p-6 space-y-4 shadow-xl"
        >
          <h3 className="text-sm font-semibold text-white font-mono border-b border-slate-800 pb-2">
            Incident Escalation Entry
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Incident Summary / Title *
              </label>
              <Input
                placeholder="e.g. BVAS device failure during voter facial recognition"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-slate-950 border-slate-700 text-white text-xs"
                required
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Incident Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-md px-3 py-2 text-xs text-white"
              >
                <option value="Logistics Delay">Late Arrival of Materials / Staff</option>
                <option value="BVAS Failure">BVAS Hardware / Software Malfunction</option>
                <option value="Voter Intimidation">Voter Intimidation / Disruption</option>
                <option value="Vote Buying">Vote Buying / Inducement</option>
                <option value="Result Upload Delay">IReV Upload Delay / Collation Dispute</option>
                <option value="Security Flashpoint">Security & Ballot Protection</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                State *
              </label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-md px-3 py-2 text-xs text-white"
              >
                {NIGERIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                LGA / Ward
              </label>
              <Input
                placeholder="e.g. Ikeja or Oredo"
                value={lga}
                onChange={(e) => setLga(e.target.value)}
                className="bg-slate-950 border-slate-700 text-white text-xs"
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Polling Unit Code
              </label>
              <Input
                placeholder="e.g. PU 024/02"
                value={pu}
                onChange={(e) => setPu(e.target.value)}
                className="bg-slate-950 border-slate-700 text-white text-xs"
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Severity Level
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-md px-3 py-2 text-xs text-white"
              >
                <option value="Low">Low - Informational</option>
                <option value="Medium">Medium - Delays accreditation</option>
                <option value="High">High - Halts voting in cluster</option>
                <option value="Critical">Critical - Urgent security/electoral intervention</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-md px-3 py-2 text-xs text-white"
              >
                <option value="Investigating">Investigating</option>
                <option value="Verified">Verified by Observer</option>
                <option value="Escalated">Escalated to INEC / Police</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Situation Room Notes & Actions Taken
              </label>
              <textarea
                rows={3}
                placeholder="Details of observer contact, INEC REC response, or security deployment..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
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
              className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold"
            >
              {submitting ? "Logging..." : "Log Incident"}
            </Button>
          </div>
        </form>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
        <Input
          placeholder="Filter incidents by state, LGA, or keyword..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 bg-slate-900 border-slate-800 text-xs text-white"
        />
      </div>

      {/* List */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500">
            Loading incidents...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">
            No incidents recorded.
          </div>
        ) : (
          filtered.map((inc) => (
            <div
              key={inc.id}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 hover:border-slate-700 transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      inc.severity === "Critical"
                        ? "bg-red-500/20 text-red-400 border border-red-500/30"
                        : inc.severity === "High"
                        ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {inc.severity}
                  </span>
                  <span className="text-xs font-semibold text-emerald-400">
                    {inc.state}
                  </span>
                  {inc.lga && <span className="text-xs text-slate-400">· {inc.lga}</span>}
                  {inc.pu && <span className="text-xs text-slate-500">· {inc.pu}</span>}
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 font-mono">
                    {inc.status}
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(inc.id)}
                    className="h-7 w-7 p-0 text-slate-400 hover:text-red-400 hover:bg-red-950/20"
                    title="Remove record"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <h3 className="mt-2 text-sm font-semibold text-white">
                {inc.title}
              </h3>

              {inc.notes && (
                <p className="mt-1.5 text-xs text-slate-400 bg-slate-950/60 p-2.5 rounded border border-slate-800/80">
                  {inc.notes}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
