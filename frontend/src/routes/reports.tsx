import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Download, FileText, Quote, UploadCloud } from "lucide-react";
import { getReports, ReportItem } from "@/lib/api";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Reports Library — Watching The Vote" },
      { name: "description", content: "Search, filter and download every WTV observation report, preliminary statement and research paper." },
      { property: "og:title", content: "Reports Library · Watching The Vote" },
      { property: "og:description", content: "Preliminary statements, final reports, research and policy briefs from every observed election." },
    ],
    links: [{ rel: "canonical", href: "/reports" }],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const [reportsList, setReportsList] = useState<ReportItem[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");

  useEffect(() => {
    getReports().then(setReportsList);
  }, []);

  const filtered = reportsList.filter((r) => {
    const matchesSearch =
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.election.toLowerCase().includes(search.toLowerCase()) ||
      (r.summary && r.summary.toLowerCase().includes(search.toLowerCase()));
    const matchesType = typeFilter === "All" || r.type === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Reports library"
        title="Rigorous, downloadable, citable."
        intro="Every WTV publication with preview, download, metadata and a formatted academic citation."
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search publications…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-72 pl-9"
              />
            </div>
            {["All", "Final Report", "Preliminary Statement", "Research"].map((t) => (
              <Button
                key={t}
                size="sm"
                variant={typeFilter === t ? "default" : "outline"}
                onClick={() => setTypeFilter(t)}
              >
                {t}
              </Button>
            ))}
          </div>

          <Button asChild size="sm" variant="outline" className="border-primary/40 text-primary">
            <Link to="/admin">
              <UploadCloud className="mr-1.5 h-3.5 w-3.5" />
              Upload Report (Admin)
            </Link>
          </Button>
        </div>
      </PageHeader>

      <section className="container-wtv py-12">
        <div className="space-y-5">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span><strong className="text-foreground">{filtered.length}</strong> publications available</span>
          </div>

          <div className="space-y-4">
            {filtered.map((r) => (
              <article key={r.id} className="surface-panel flex flex-col justify-between gap-6 p-6 md:flex-row md:items-center">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-surface-2 px-2 py-0.5 text-xs font-semibold">{r.type}</span>
                      <span className="text-xs text-muted-foreground">{r.election}</span>
                      <span className="text-xs text-muted-foreground">• {r.pages} pages</span>
                      <span className="text-xs text-muted-foreground">• {r.year}</span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold">{r.title}</h3>
                    {r.summary && (
                      <p className="mt-1 text-sm text-muted-foreground max-w-3xl line-clamp-2">
                        {r.summary}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 self-end md:self-center">
                  <Button variant="outline" size="sm" asChild>
                    <a href={r.downloadUrl || r.fileUrl || "#"} target="_blank" rel="noopener noreferrer">
                      <Download className="mr-1.5 h-4 w-4" /> Download PDF
                    </a>
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
