import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { SiteLayout, PageHeader, ImagePlaceholder } from "@/components/site/SiteLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getNews, NewsItem } from "@/lib/api";
import { ArrowRight, Search, Plus } from "lucide-react";

const cats = ["All", "Press Release", "Statement", "Analysis", "Observer Stories", "Technology"];

export const Route = createFileRoute("/news")({
  head: () => ({
    meta: [
      { title: "News & Insights — Watching The Vote" },
      { name: "description", content: "Election updates, press releases, observer stories, research and technology from Yiaga Africa." },
      { property: "og:title", content: "News · Watching The Vote" },
      { property: "og:description", content: "Fresh reporting from Nigeria's largest citizen election observation initiative." },
    ],
    links: [{ rel: "canonical", href: "/news" }],
  }),
  component: NewsPage,
});

function NewsPage() {
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  useEffect(() => {
    getNews().then(setNewsList);
  }, []);

  const filtered = newsList.filter((n) => {
    const matchesSearch =
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.excerpt.toLowerCase().includes(search.toLowerCase());
    const matchesCat = category === "All" || n.category.toLowerCase() === category.toLowerCase();
    return matchesSearch && matchesCat;
  });

  const featured = filtered[0] || newsList[0];
  const rest = filtered.slice(1);

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Newsroom"
        title="Election updates, press releases, observer stories."
        intro="Everything we publish, curated and searchable."
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search news…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-72 pl-9"
              />
            </div>
            {cats.map((c) => (
              <Button
                key={c}
                size="sm"
                variant={category === c ? "default" : "outline"}
                onClick={() => setCategory(c)}
              >
                {c}
              </Button>
            ))}
          </div>

          <Button asChild size="sm" variant="outline" className="border-primary/40 text-primary">
            <Link to="/admin">
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              Post News (Admin)
            </Link>
          </Button>
        </div>
      </PageHeader>

      <section className="container-wtv py-14">
        {featured && (
          <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
            <article className="group overflow-hidden rounded-lg border border-border bg-card">
              <ImagePlaceholder
                src="/images/wtv8.jpg"
                label="Featured story cover"
                ratio="aspect-[16/9]"
                className="rounded-none border-0 border-b"
              />
              <div className="p-8">
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                  {featured.category} · {featured.date}
                </div>
                <h2 className="mt-2 font-display text-3xl font-bold leading-tight">
                  {featured.title}
                </h2>
                <p className="mt-3 text-muted-foreground">
                  {featured.excerpt}
                </p>
                {featured.content && featured.content !== featured.excerpt && (
                  <p className="mt-3 text-sm text-foreground/80 leading-relaxed line-clamp-3">
                    {featured.content}
                  </p>
                )}
                <div className="mt-6 inline-flex items-center text-sm font-semibold text-primary">
                  Official Statement <ArrowRight className="ml-1 h-4 w-4" />
                </div>
              </div>
            </article>

            <div className="space-y-5">
              {rest.map((n) => (
                <article key={n.slug} className="surface-panel p-6">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                    <span>{n.category}</span>
                    <span>•</span>
                    <span className="text-muted-foreground">{n.date}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold leading-snug">{n.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{n.excerpt}</p>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
