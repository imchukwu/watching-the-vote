import { useState, useEffect } from "react";
import { Vote, Plus, Trash2, Search, Calendar, Users, MapPin, Check, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getElections, createElection, deleteElection, ElectionItem } from "@/lib/api";

export function AdminElections() {
  const [elections, setElections] = useState<ElectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showAddForm, setShowAddForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState("General");
  const [status, setStatus] = useState<"Upcoming" | "Planning" | "Completed">("Upcoming");
  const [pu, setPu] = useState("");
  const [observers, setObservers] = useState("");
  const [description, setDescription] = useState("");

  const loadData = async () => {
    setLoading(true);
    const data = await getElections();
    setElections(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !date.trim()) {
      setFeedback({ type: "error", message: "Please provide both election title and date." });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      await createElection({
        slug,
        name: name.trim(),
        date: date.trim(),
        category,
        status,
        pu: pu.trim() || "TBD",
        observers: observers.trim() || "TBD",
        description: description.trim(),
      });

      setFeedback({ type: "success", message: `Election "${name}" created successfully!` });
      // Reset form
      setName("");
      setDate("");
      setPu("");
      setObservers("");
      setDescription("");
      setShowAddForm(false);
      await loadData();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to create election." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (slug: string, electionName: string) => {
    if (!confirm(`Are you sure you want to remove election "${electionName}"?`)) return;
    await deleteElection(slug);
    setFeedback({ type: "success", message: `Election "${electionName}" deleted.` });
    await loadData();
  };

  const filtered = elections.filter((e) => {
    const matchesSearch = 
      e.name.toLowerCase().includes(search.toLowerCase()) || 
      (e.description && e.description.toLowerCase().includes(search.toLowerCase()));
    const matchesStatus = statusFilter === "All" || e.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-mono text-white flex items-center gap-2">
            <Vote className="h-5 w-5 text-emerald-400" />
            Elections Cycle Registry
          </h2>
          <p className="text-xs text-slate-400">
            Add and manage national general elections, off-cycle gubernatorial ballots, and bye-elections.
          </p>
        </div>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold self-start sm:self-auto"
        >
          <Plus className="h-4 w-4 mr-1.5" />
          {showAddForm ? "Cancel" : "Add New Election"}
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

      {/* Add Election Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-emerald-500/30 bg-slate-900/90 p-6 space-y-4 shadow-xl"
        >
          <h3 className="text-sm font-semibold text-white font-mono border-b border-slate-800 pb-2">
            New Election Observation Cycle
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Election Name *
              </label>
              <Input
                placeholder="e.g. 2027 General Election"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-slate-950 border-slate-700 text-white text-xs"
                required
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Date / Timeframe *
              </label>
              <Input
                placeholder="e.g. Feb 2027 or 2026-07-15"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-slate-950 border-slate-700 text-white text-xs"
                required
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-md px-3 py-2 text-xs text-white"
              >
                <option value="General">General Election</option>
                <option value="Governorship">Governorship</option>
                <option value="Off-cycle">Off-cycle</option>
                <option value="Bye-election">Bye-election</option>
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
                <option value="Upcoming">Upcoming</option>
                <option value="Planning">Planning</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Polling Units Reached / Target
              </label>
              <Input
                placeholder="e.g. 176,846"
                value={pu}
                onChange={(e) => setPu(e.target.value)}
                className="bg-slate-950 border-slate-700 text-white text-xs"
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Accredited Citizen Observers
              </label>
              <Input
                placeholder="e.g. 3,800"
                value={observers}
                onChange={(e) => setObservers(e.target.value)}
                className="bg-slate-950 border-slate-700 text-white text-xs"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Description & Scope
              </label>
              <textarea
                rows={2}
                placeholder="Brief summary of the observation deployment, sample size, or key objectives..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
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
              {submitting ? "Saving..." : "Save Election"}
            </Button>
          </div>
        </form>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <Input
            placeholder="Search elections by name, state, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-slate-900 border-slate-800 text-xs text-white"
          />
        </div>
        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          {["All", "Upcoming", "Planning", "Completed"].map((s) => (
            <Button
              key={s}
              size="sm"
              variant={statusFilter === s ? "default" : "outline"}
              onClick={() => setStatusFilter(s)}
              className={`text-xs h-8 ${
                statusFilter === s
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
              }`}
            >
              {s}
            </Button>
          ))}
        </div>
      </div>

      {/* Table / Grid */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/90 text-slate-400 font-mono">
                <th className="py-3 px-4">Election Name</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Polling Units</th>
                <th className="py-3 px-4">Observers</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    Loading election records...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No elections found matching criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((el) => (
                  <tr key={el.slug} className="hover:bg-slate-800/40 transition">
                    <td className="py-3.5 px-4 font-semibold text-white">
                      {el.name}
                      {el.description && (
                        <p className="text-[11px] font-normal text-slate-400 mt-0.5 max-w-sm line-clamp-1">
                          {el.description}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">{el.date}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300">
                        {el.category || "General"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          el.status === "Upcoming"
                            ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                            : el.status === "Planning"
                            ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                            : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        }`}
                      >
                        {el.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono">{el.pu}</td>
                    <td className="py-3.5 px-4 font-mono">{el.observers}</td>
                    <td className="py-3.5 px-4 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(el.slug, el.name)}
                        className="h-7 w-7 p-0 text-slate-400 hover:text-red-400 hover:bg-red-950/20"
                        title="Delete election"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
