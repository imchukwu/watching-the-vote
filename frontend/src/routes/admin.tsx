import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AdminLayout, AdminTab } from "@/components/admin/AdminLayout";
import { AdminOverview } from "@/components/admin/AdminOverview";
import { AdminElections } from "@/components/admin/AdminElections";
import { AdminReports } from "@/components/admin/AdminReports";
import { AdminNews } from "@/components/admin/AdminNews";
import { AdminIncidents } from "@/components/admin/AdminIncidents";
import { AdminFiles } from "@/components/admin/AdminFiles";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Elections Admin Portal — Watching The Vote" },
      { name: "description", content: "Yiaga Africa Watching The Vote - Elections team dynamic content upload and situation room management portal." },
      { name: "robots", content: "noindex, nofollow" },
    ],
    links: [{ rel: "canonical", href: "/admin" }],
  }),
  component: AdminPage,
});

function AdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  return (
    <AdminLayout currentTab={activeTab} onSelectTab={setActiveTab}>
      {activeTab === "overview" && <AdminOverview onNavigate={setActiveTab} />}
      {activeTab === "elections" && <AdminElections />}
      {activeTab === "reports" && <AdminReports />}
      {activeTab === "news" && <AdminNews />}
      {activeTab === "incidents" && <AdminIncidents />}
      {activeTab === "files" && <AdminFiles />}
    </AdminLayout>
  );
}
