// Watching The Vote - Dynamic Data Client
// Connects to the backend REST API server with automatic localStorage fallback for offline resilience.

import { elections as defaultElections, reports as defaultReports, news as defaultNews, stats as defaultStats } from "./wtv-data";

const API_BASE_URL = typeof window !== "undefined" && (window as any).ENV_API_URL 
  ? (window as any).ENV_API_URL 
  : "http://localhost:5001";

export interface ElectionItem {
  slug: string;
  name: string;
  date: string;
  status: "Upcoming" | "Planning" | "Completed";
  pu: string;
  observers: string;
  category?: string;
  description?: string;
  createdAt?: string;
}

export interface ReportItem {
  id: string;
  title: string;
  election: string;
  type: string;
  pages: number;
  year: number;
  date?: string;
  fileUrl?: string;
  downloadUrl?: string;
  summary?: string;
  createdAt?: string;
}

export interface NewsItem {
  slug: string;
  date: string;
  category: string;
  title: string;
  excerpt: string;
  content?: string;
  author?: string;
  imageUrl?: string;
  createdAt?: string;
}

export interface IncidentItem {
  id: string;
  title: string;
  type: string;
  state: string;
  lga?: string;
  pu?: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  status: "Investigating" | "Verified" | "Escalated" | "Resolved";
  timestamp: string;
  notes?: string;
}

export interface MediaItem {
  id: string;
  title: string;
  category: string;
  url: string;
  caption?: string;
  date?: string;
}

export interface UploadedFile {
  id: string;
  filename: string;
  originalName: string;
  size: number;
  mimeType: string;
  url: string;
  uploadedAt: string;
}

const STORAGE_KEYS = {
  ELECTIONS: "wtv_dynamic_elections",
  REPORTS: "wtv_dynamic_reports",
  NEWS: "wtv_dynamic_news",
  INCIDENTS: "wtv_dynamic_incidents",
  MEDIA: "wtv_dynamic_media",
  UPLOADS: "wtv_dynamic_uploads",
};

// Check if backend API is reachable
export async function checkBackendHealth(): Promise<{ online: boolean; message: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/health`, { method: "GET", signal: AbortSignal.timeout(2000) });
    if (res.ok) {
      return { online: true, message: "Backend API Connected (Live)" };
    }
    return { online: false, message: "Backend Unreachable (Local Cache)" };
  } catch {
    return { online: false, message: "Backend Offline (Local Cache)" };
  }
}

// ----------------------------------------------------------------------
// Elections
// ----------------------------------------------------------------------
export async function getElections(): Promise<ElectionItem[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/elections`, { signal: AbortSignal.timeout(2500) });
    if (res.ok) {
      const data = await res.json();
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.ELECTIONS, JSON.stringify(data));
      }
      return data;
    }
  } catch (e) {
    // Fall through to local fallback
  }

  if (typeof window !== "undefined") {
    const cached = localStorage.getItem(STORAGE_KEYS.ELECTIONS);
    if (cached) {
      try { return JSON.parse(cached); } catch {}
    }
  }
  return [...defaultElections] as ElectionItem[];
}

export async function createElection(election: Partial<ElectionItem>): Promise<ElectionItem> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/elections`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(election),
    });
    if (res.ok) {
      const result = await res.json();
      return result.election;
    }
  } catch (e) {}

  // Local fallback
  const current = await getElections();
  const slug = election.slug || (election.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const newItem: ElectionItem = {
    slug,
    name: election.name || "Untitled Election",
    date: election.date || "TBD",
    status: election.status || "Upcoming",
    pu: election.pu || "0",
    observers: election.observers || "0",
    category: election.category || "General",
    description: election.description || "",
    createdAt: new Date().toISOString(),
  };
  const updated = [newItem, ...current.filter((e) => e.slug !== slug)];
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEYS.ELECTIONS, JSON.stringify(updated));
  }
  return newItem;
}

export async function deleteElection(slug: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/elections/${slug}`, { method: "DELETE" });
    if (res.ok) return true;
  } catch (e) {}

  const current = await getElections();
  const updated = current.filter((e) => e.slug !== slug);
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEYS.ELECTIONS, JSON.stringify(updated));
  }
  return true;
}

// ----------------------------------------------------------------------
// Reports & Publications
// ----------------------------------------------------------------------
export async function getReports(): Promise<ReportItem[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/reports`, { signal: AbortSignal.timeout(2500) });
    if (res.ok) {
      const data = await res.json();
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(data));
      }
      return data;
    }
  } catch (e) {}

  if (typeof window !== "undefined") {
    const cached = localStorage.getItem(STORAGE_KEYS.REPORTS);
    if (cached) {
      try { return JSON.parse(cached); } catch {}
    }
  }
  return [...defaultReports] as ReportItem[];
}

export async function createReport(report: Partial<ReportItem>): Promise<ReportItem> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/reports`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(report),
    });
    if (res.ok) {
      const result = await res.json();
      return result.report;
    }
  } catch (e) {}

  const current = await getReports();
  const newItem: ReportItem = {
    id: report.id || `rep-${Date.now()}`,
    title: report.title || "Untitled Observation Report",
    election: report.election || "General",
    type: report.type || "Final Report",
    pages: Number(report.pages) || 10,
    year: Number(report.year) || new Date().getFullYear(),
    date: report.date || new Date().toISOString().slice(0, 10),
    fileUrl: report.fileUrl || "",
    downloadUrl: report.downloadUrl || report.fileUrl || "#",
    summary: report.summary || "",
    createdAt: new Date().toISOString(),
  };
  const updated = [newItem, ...current];
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(updated));
  }
  return newItem;
}

export async function deleteReport(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/reports/${id}`, { method: "DELETE" });
    if (res.ok) return true;
  } catch (e) {}

  const current = await getReports();
  const updated = current.filter((r) => r.id !== id);
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(updated));
  }
  return true;
}

// ----------------------------------------------------------------------
// News & Press Releases
// ----------------------------------------------------------------------
export async function getNews(): Promise<NewsItem[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/news`, { signal: AbortSignal.timeout(2500) });
    if (res.ok) {
      const data = await res.json();
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.NEWS, JSON.stringify(data));
      }
      return data;
    }
  } catch (e) {}

  if (typeof window !== "undefined") {
    const cached = localStorage.getItem(STORAGE_KEYS.NEWS);
    if (cached) {
      try { return JSON.parse(cached); } catch {}
    }
  }
  return [...defaultNews] as NewsItem[];
}

export async function createNews(article: Partial<NewsItem>): Promise<NewsItem> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/news`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(article),
    });
    if (res.ok) {
      const result = await res.json();
      return result.news;
    }
  } catch (e) {}

  const current = await getNews();
  const slug = article.slug || (article.title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const newItem: NewsItem = {
    slug,
    title: article.title || "Press Release",
    date: article.date || new Date().toISOString().slice(0, 10),
    category: article.category || "Press Release",
    excerpt: article.excerpt || "",
    content: article.content || article.excerpt || "",
    author: article.author || "Watching The Vote Desk",
    imageUrl: article.imageUrl || "",
    createdAt: new Date().toISOString(),
  };
  const updated = [newItem, ...current.filter((n) => n.slug !== slug)];
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEYS.NEWS, JSON.stringify(updated));
  }
  return newItem;
}

export async function deleteNews(slug: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/news/${slug}`, { method: "DELETE" });
    if (res.ok) return true;
  } catch (e) {}

  const current = await getNews();
  const updated = current.filter((n) => n.slug !== slug);
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEYS.NEWS, JSON.stringify(updated));
  }
  return true;
}

// ----------------------------------------------------------------------
// Incidents
// ----------------------------------------------------------------------
export async function getIncidents(): Promise<IncidentItem[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/incidents`, { signal: AbortSignal.timeout(2500) });
    if (res.ok) {
      const data = await res.json();
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.INCIDENTS, JSON.stringify(data));
      }
      return data;
    }
  } catch (e) {}

  if (typeof window !== "undefined") {
    const cached = localStorage.getItem(STORAGE_KEYS.INCIDENTS);
    if (cached) {
      try { return JSON.parse(cached); } catch {}
    }
  }
  return [
    {
      id: "inc-101",
      title: "Late arrival of election materials and polling staff",
      type: "Logistics",
      state: "Kano",
      lga: "Nassarawa",
      pu: "PU 012",
      severity: "Medium",
      status: "Resolved",
      timestamp: new Date().toISOString(),
      notes: "Voting commenced 45 mins behind schedule with security personnel present.",
    },
    {
      id: "inc-102",
      title: "BVAS verification timeout at accreditation desk",
      type: "BVAS Malfunction",
      state: "Lagos",
      lga: "Ikeja",
      pu: "PU 004",
      severity: "High",
      status: "Investigating",
      timestamp: new Date().toISOString(),
      notes: "INEC RAC technical support responding.",
    },
  ];
}

export async function createIncident(incident: Partial<IncidentItem>): Promise<IncidentItem> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/incidents`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(incident),
    });
    if (res.ok) {
      const result = await res.json();
      return result.incident;
    }
  } catch (e) {}

  const current = await getIncidents();
  const newItem: IncidentItem = {
    id: incident.id || `inc-${Date.now()}`,
    title: incident.title || "Field Incident",
    type: incident.type || "Logistics",
    state: incident.state || "National",
    lga: incident.lga || "",
    pu: incident.pu || "",
    severity: incident.severity || "Medium",
    status: incident.status || "Investigating",
    timestamp: incident.timestamp || new Date().toISOString(),
    notes: incident.notes || "",
  };
  const updated = [newItem, ...current];
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEYS.INCIDENTS, JSON.stringify(updated));
  }
  return newItem;
}

export async function deleteIncident(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/incidents/${id}`, { method: "DELETE" });
    if (res.ok) return true;
  } catch (e) {}

  const current = await getIncidents();
  const updated = current.filter((i) => i.id !== id);
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEYS.INCIDENTS, JSON.stringify(updated));
  }
  return true;
}

// ----------------------------------------------------------------------
// File Uploads
// ----------------------------------------------------------------------
export async function uploadFile(file: File): Promise<UploadedFile> {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`${API_BASE_URL}/api/upload`, {
      method: "POST",
      body: formData,
    });

    if (res.ok) {
      const result = await res.json();
      // Ensure absolute or proxyable URL if needed
      const fileUrl = result.file.url.startsWith("http") 
        ? result.file.url 
        : `${API_BASE_URL}${result.file.url}`;
      return { ...result.file, url: fileUrl };
    }
  } catch (e) {}

  // Fallback: create an object URL or data URL for local display
  const fallbackUrl = URL.createObjectURL(file);
  const fallbackRecord: UploadedFile = {
    id: `upl-${Date.now()}`,
    filename: file.name,
    originalName: file.name,
    size: file.size,
    mimeType: file.type,
    url: fallbackUrl,
    uploadedAt: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.UPLOADS) || "[]");
    localStorage.setItem(STORAGE_KEYS.UPLOADS, JSON.stringify([fallbackRecord, ...existing]));
  }
  return fallbackRecord;
}
