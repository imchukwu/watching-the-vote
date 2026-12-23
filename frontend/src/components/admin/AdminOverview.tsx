import { useState, useEffect } from "react";
import { 
  Vote, 
  FileText, 
  Newspaper, 
  AlertTriangle, 
  UploadCloud, 
  CheckCircle2, 
  ArrowUpRight,
  TrendingUp,
  Radio,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  getElections, 
  getReports, 
  getNews, 
  getIncidents, 
  ElectionItem, 
  ReportItem, 
  NewsItem, 
  IncidentItem 
} from "@/lib/api";
import { AdminTab } from "./AdminLayout";

interface AdminOverviewProps {
  onNavigate: (tab: AdminTab) => void;
}

export function AdminOverview({ onNavigate }: AdminOverviewProps) {
  const [elections, setElections] = useState<ElectionItem[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [incidents, setIncidents] = useState<IncidentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAll() {
      setLoading(true);
      const [e, r, n, inc] = await Promise.all([
        getElections(),
        getReports(),
        getNews(),
        getIncidents(),
      ]);
      setElections(e);
      setReports(r);
      setNews(n);
      setIncidents(inc);
      setLoading(false);
    }
    loadAll();
  }, []);

  const statsCards = [
    {
      title: "Elections Monitored",
      value: elections.length,
      subtitle: `${elections.filter(e => e.status === "Upcoming" || e.status === "Planning").length} active/planning cycles`,
      icon: Vote,
      color: "emerald",
      tab: "elections" as AdminTab,
    },
    {
      title: "Published Reports",
      value: reports.length,
      subtitle: "Final, preliminary, and research briefs",
      icon: FileText,
      color: "blue",
      tab: "reports" as AdminTab,
    },
    {
      title: "News & Releases",
      value: news.length,
      subtitle: "Public advisories & press statements",
      icon: Newspaper,
      color: "purple",
      tab: "news" as AdminTab,
    },
    {
      title: "Election-Day Incidents",
      value: incidents.length,
      subtitle: `${incidents.filter(i => i.status !== "Resolved").length} active field incidents`,
      icon: AlertTriangle,
      color: "amber",
      tab: "incidents" as AdminTab,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-900 p-6 sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 mb-3">
            <Radio className="h-3 w-3 animate-pulse" />
            <span>Situation Room & Election Content Management</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-mono">
            Elections Observation Desk
          </h1>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">
            Upload new election observation reports, deploy critical situational statements, post press releases, log live election-day incidents, and manage observation data for public verification.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              onClick={() => onNavigate("reports")}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              <UploadCloud className="h-4 w-4 mr-1.5" />
              Upload New Report
            </Button>
            <Button
              onClick={() => onNavigate("elections")}
              variant="outline"
              className="border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 text-xs"
            >
              <Vote className="h-4 w-4 mr-1.5" />
              Add Election Cycle
            </Button>
            <Button
              onClick={() => onNavigate("incidents")}
              variant="outline"
              className="border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 text-xs"
            >
              <AlertTriangle className="h-4 w-4 mr-1.5" />
              Log Situation Incident
            </Button>
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              onClick={() => onNavigate(card.tab)}
              className="group cursor-pointer rounded-lg border border-slate-800 bg-slate-900/80 p-5 hover:border-slate-700 hover:bg-slate-900 transition relative"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">{card.title}</span>
                <div className="p-2 rounded-md bg-slate-800/80 text-slate-300 group-hover:text-emerald-400 transition">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono text-white">
                  {loading ? "..." : card.value}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-500 opacity-0 group-hover:opacity-100 transition" />
              </div>
              <p className="mt-1 text-xs text-slate-400">{card.subtitle}</p>
            </div>
          );
        })}
      </div>

      {/* Two Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Elections */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Vote className="h-4 w-4 text-emerald-400" />
                Active & Upcoming Elections
              </h2>
              <p className="text-xs text-slate-400">Cycles currently monitored or in planning</p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onNavigate("elections")}
              className="text-xs text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/30"
            >
              Manage All
            </Button>
          </div>

          <div className="mt-4 divide-y divide-slate-800/60">
            {elections.slice(0, 4).map((el) => (
              <div key={el.slug} className="py-3 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-semibold text-slate-200">{el.name}</h3>
                  <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-400">
                    <span>{el.date}</span>
                    <span>•</span>
                    <span>{el.pu} Polling Units</span>
                    <span>•</span>
                    <span>{el.observers} Observers</span>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                    el.status === "Upcoming"
                      ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                      : el.status === "Planning"
                      ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {el.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Live Critical Incidents */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                Latest Situation Room Incidents
              </h2>
              <p className="text-xs text-slate-400">Real-time observer signals and escalation logs</p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onNavigate("incidents")}
              className="text-xs text-amber-400 hover:text-amber-300 hover:bg-amber-950/30"
            >
              View Feed
            </Button>
          </div>

          <div className="mt-4 divide-y divide-slate-800/60">
            {incidents.slice(0, 3).map((inc) => (
              <div key={inc.id} className="py-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-200">{inc.title}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      inc.severity === "Critical"
                        ? "bg-red-500/20 text-red-400 border border-red-500/30"
                        : inc.severity === "High"
                        ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {inc.severity}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                  <span className="text-emerald-400 font-medium">{inc.state}</span>
                  {inc.lga && <span>· LGA: {inc.lga}</span>}
                  {inc.pu && <span>· {inc.pu}</span>}
                  <span>· Status: {inc.status}</span>
                </div>
                {inc.notes && (
                  <p className="mt-1.5 text-xs text-slate-400 bg-slate-950/60 p-2 rounded border border-slate-800/80">
                    {inc.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
