import { useState, useEffect } from "react";
import { Newspaper, Plus, Trash2, Search, Calendar, User, Check, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getNews, createNews, deleteNews, NewsItem } from "@/lib/api";

export function AdminNews() {
  const [articles, setArticles] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Press Release");
  const [author, setAuthor] = useState("Watching The Vote Communications Desk");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");

  const loadData = async () => {
    setLoading(true);
    const data = await getNews();
    setArticles(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !excerpt.trim()) {
      setFeedback({ type: "error", message: "Headline and excerpt are required." });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      await createNews({
        slug,
        title: title.trim(),
        category,
        author: author.trim(),
        date,
        excerpt: excerpt.trim(),
        content: content.trim() || excerpt.trim(),
      });

      setFeedback({ type: "success", message: `Article "${title}" published!` });
      setTitle("");
      setExcerpt("");
      setContent("");
      setShowAddForm(false);
      await loadData();
    } catch (err: any) {
      setFeedback({ type: "error", message: err.message || "Failed to publish article." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (slug: string, articleTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${articleTitle}"?`)) return;
    await deleteNews(slug);
    setFeedback({ type: "success", message: "Article deleted." });
    await loadData();
  };

  const filtered = articles.filter(
    (a) =>
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.excerpt.toLowerCase().includes(search.toLowerCase()) ||
      a.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold font-mono text-white flex items-center gap-2">
            <Newspaper className="h-5 w-5 text-emerald-400" />
            Press Releases & Situation Statements
          </h2>
          <p className="text-xs text-slate-400">
            Publish official election press statements, field observer stories, and post-election analytical reports.
          </p>
        </div>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold self-start sm:self-auto"
        >
          <Plus className="h-4 w-4 mr-1.5" />
          {showAddForm ? "Cancel" : "Compose Press Release"}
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

      {/* Compose Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-emerald-500/30 bg-slate-900/90 p-6 space-y-4 shadow-xl"
        >
          <h3 className="text-sm font-semibold text-white font-mono border-b border-slate-800 pb-2">
            Compose New Statement or News Item
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Headline / Title *
              </label>
              <Input
                placeholder="e.g. Yiaga Africa Releases Midday Situation Statement on Voter Turnout"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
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
                <option value="Press Release">Press Release</option>
                <option value="Statement">Situation Room Statement</option>
                <option value="Analysis">Post-Election Analysis</option>
                <option value="Observer Stories">Observer Stories</option>
                <option value="Technology">Technology & PRVT</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Publication Date
              </label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-slate-950 border-slate-700 text-white text-xs"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Author / Desk
              </label>
              <Input
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="bg-slate-950 border-slate-700 text-white text-xs"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Short Excerpt / Lead Paragraph *
              </label>
              <textarea
                rows={2}
                placeholder="Brief summary that appears on the homepage cards..."
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-md p-2.5 text-xs text-white"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Full Body Content
              </label>
              <textarea
                rows={5}
                placeholder="Full statement text, statistical observations, and press guidelines..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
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
              {submitting ? "Publishing..." : "Publish Article"}
            </Button>
          </div>
        </form>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
        <Input
          placeholder="Search releases by headline, category, or content..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 bg-slate-900 border-slate-800 text-xs text-white"
        />
      </div>

      {/* Articles List */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500">
            Loading releases...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">
            No articles found.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.slug}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 hover:border-slate-700 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {item.category}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">
                    {item.date}
                  </span>
                  {item.author && (
                    <span className="text-[11px] text-slate-500 hidden sm:inline">
                      · {item.author}
                    </span>
                  )}
                </div>
                <h3 className="mt-1 text-sm font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-slate-400 line-clamp-2">
                  {item.excerpt}
                </p>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleDelete(item.slug, item.title)}
                  className="h-8 w-8 p-0 text-slate-400 hover:text-red-400 hover:bg-red-950/20"
                  title="Delete article"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
