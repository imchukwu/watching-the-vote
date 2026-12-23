import { useState, useEffect, ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { 
  ShieldCheck, 
  Activity, 
  Vote, 
  FileText, 
  Newspaper, 
  AlertTriangle, 
  UploadCloud, 
  ArrowLeft,
  RefreshCw,
  Server,
  Layers,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { checkBackendHealth } from "@/lib/api";

export type AdminTab = "overview" | "elections" | "reports" | "news" | "incidents" | "files";

interface AdminLayoutProps {
  currentTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  children: ReactNode;
}

export function AdminLayout({ currentTab, onSelectTab, children }: AdminLayoutProps) {
  const [backendStatus, setBackendStatus] = useState<{ online: boolean; message: string }>({
    online: false,
    message: "Checking API...",
  });
  const [checking, setChecking] = useState(false);

  const checkStatus = async () => {
    setChecking(true);
    const res = await checkBackendHealth();
    setBackendStatus(res);
    setChecking(false);
  };

  useEffect(() => {
    checkStatus();
    const interval = setInterval(checkStatus, 15000);
    return () => clearInterval(interval);
  }, []);

  const tabs: { id: AdminTab; label: string; icon: any; count?: number }[] = [
    { id: "overview", label: "Overview", icon: Layers },
    { id: "elections", label: "Elections", icon: Vote },
    { id: "reports", label: "Reports & Docs", icon: FileText },
    { id: "news", label: "News & Releases", icon: Newspaper },
    { id: "incidents", label: "Incident Log", icon: AlertTriangle },
    { id: "files", label: "Media & Uploads", icon: UploadCloud },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Banner */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left brand */}
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-base tracking-wide text-white font-mono uppercase">
                    Watching The Vote
                  </span>
                  <span className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold px-1.5 py-0.5 rounded uppercase">
                    Admin Portal
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Yiaga Africa · Elections Team Content & Deployment Desk
                </p>
              </div>
            </div>

            {/* Right actions & status */}
            <div className="flex items-center gap-3">
              <div 
                className="hidden md:flex items-center gap-2 bg-slate-800/80 border border-slate-700/60 px-3 py-1.5 rounded-full text-xs cursor-pointer hover:bg-slate-800 transition"
                onClick={checkStatus}
                title="Click to recheck API status"
              >
                <span className="relative flex h-2 w-2">
                  {backendStatus.online ? (
                    <>
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </>
                  ) : (
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                  )}
                </span>
                <span className={backendStatus.online ? "text-emerald-400 font-medium" : "text-amber-400 font-medium"}>
                  {backendStatus.message}
                </span>
                <RefreshCw className={`h-3 w-3 text-slate-400 ${checking ? "animate-spin" : ""}`} />
              </div>

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 rounded-md transition"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Public Site</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-t border-slate-800/80 bg-slate-900/60 overflow-x-auto scrollbar-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onSelectTab(tab.id)}
                  className={`flex items-center gap-2 py-3 px-3.5 text-xs font-medium border-b-2 transition whitespace-nowrap ${
                    isActive
                      ? "border-emerald-500 text-emerald-400 bg-emerald-950/20"
                      : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? "text-emerald-400" : "text-slate-400"}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-4 text-center text-xs text-slate-500">
        Watching The Vote Content Management & Situation Room Management Platform · Yiaga Africa
      </footer>
    </div>
  );
}
