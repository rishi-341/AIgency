"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000").replace(/\/$/, "");
const sections = [
  { id: "overview", label: "Overview", icon: "⌂" },
  { id: "customers", label: "Customers", icon: "◉" },
  { id: "models", label: "Models", icon: "✳" },
  { id: "billing", label: "Planning & Billing", icon: "▤" },
  { id: "transfers", label: "Transfers", icon: "↗" },
  { id: "specialists", label: "Specialists", icon: "✦" },
  { id: "areas", label: "Areas", icon: "▦" },
] as const;

type SectionId = typeof sections[number]["id"];
type User = { id: string; firstName: string; lastName: string; email: string; accountType: string };

const sectionContent: Record<SectionId, { eyebrow: string; title: string; description: string; emptyTitle: string; emptyDescription: string }> = {
  overview: { eyebrow: "WORKSPACE", title: "Your overview", description: "A clear view of what’s happening across your AIgency workspace.", emptyTitle: "Your workspace is ready", emptyDescription: "Once your workspace data is connected, your latest activity will appear here." },
  customers: { eyebrow: "PEOPLE", title: "Customers", description: "Manage the people and organizations using your workspace.", emptyTitle: "No customer records yet", emptyDescription: "Customer records will appear here when they’re available to your account." },
  models: { eyebrow: "AI CONFIGURATION", title: "Models", description: "Review the models available to your specialists.", emptyTitle: "No models configured", emptyDescription: "Connect model settings to see them listed here." },
  billing: { eyebrow: "WORKSPACE PLAN", title: "Planning & billing", description: "Keep your plan and billing details in one place.", emptyTitle: "Billing details aren’t available yet", emptyDescription: "Plan and invoice information will appear here when billing is connected." },
  transfers: { eyebrow: "ACTIVITY", title: "Transfers", description: "Review workspace transfer activity and status.", emptyTitle: "No transfers to show", emptyDescription: "Transfer activity will appear here when it’s available." },
  specialists: { eyebrow: "YOUR TEAM", title: "Specialists", description: "Manage the specialists available in your workspace.", emptyTitle: "No specialists assigned", emptyDescription: "Specialists connected to your workspace will appear here." },
  areas: { eyebrow: "WORKSPACE STRUCTURE", title: "Areas", description: "Organize the areas your workspace supports.", emptyTitle: "No areas set up", emptyDescription: "Areas will appear here after they’re configured for this workspace." },
};

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [activeSection, setActiveSection] = useState<SectionId>("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const active = sectionContent[activeSection];
  const initials = useMemo(() => user ? `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase() : "…", [user]);

  useEffect(() => {
    const controller = new AbortController();
    void fetch(`${apiBase}/api/auth/me`, { credentials: "include", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          router.replace("/signin");
          return;
        }
        const result = await response.json() as { data?: { user?: User } };
        if (!result.data?.user) {
          router.replace("/signin");
          return;
        }
        setUser(result.data.user);
        setLoading(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) router.replace("/signin");
      });
    return () => controller.abort();
  }, [router]);

  function selectSection(id: SectionId) {
    setActiveSection(id);
    setMobileOpen(false);
  }

  return (
    <main className={`dashboard-shell${collapsed ? " is-collapsed" : ""}${mobileOpen ? " mobile-open" : ""}`}>
      <aside className="dashboard-sidebar" aria-label="Dashboard sidebar">
        <div className="dashboard-brand-row">
          <Link className="dashboard-brand wordmark" href="/" aria-label="AIgency home">
            <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
            <span className="dashboard-brand-name">ai<span className="wordmark-orange">gency</span></span>
          </Link>
          <button className="sidebar-toggle" type="button" onClick={() => { setCollapsed((value) => !value); setMobileOpen(false); }} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            <span aria-hidden="true">{collapsed ? "»" : "«"}</span>
          </button>
          <button className="sidebar-mobile-close" type="button" onClick={() => setMobileOpen(false)} aria-label="Close sidebar">×</button>
        </div>

        <div className="sidebar-workspace"><span className="workspace-glyph">A</span><span className="sidebar-label">AIgency workspace</span><span className="workspace-menu">···</span></div>
        <p className="sidebar-caption">WORKSPACE</p>
        <nav className="dashboard-nav" aria-label="Dashboard sections">
          {sections.map((section) => <button key={section.id} className={`dashboard-nav-item${activeSection === section.id ? " active" : ""}`} onClick={() => selectSection(section.id)} type="button" title={collapsed ? section.label : undefined} aria-current={activeSection === section.id ? "page" : undefined}>
            <span className="dashboard-nav-icon" aria-hidden="true">{section.icon}</span><span className="sidebar-label">{section.label}</span>{activeSection === section.id && <span className="nav-active-mark" />}
          </button>)}
        </nav>

        <div className="sidebar-bottom">
          <p className="sidebar-caption">ACCOUNT</p>
          <div className="dashboard-user-card" title={collapsed && user ? `${user.firstName} ${user.lastName} · ${user.email}` : undefined}>
            <span className="user-avatar">{initials}</span>
            <span className="user-details sidebar-label">
              <strong>{loading ? "Loading profile…" : user ? `${user.firstName} ${user.lastName}` : "Account"}</strong>
              <small>{user?.email ?? ""}</small>
              <small className="user-account-type">{user?.accountType ?? ""}</small>
            </span>
            <span className="user-more sidebar-label">···</span>
          </div>
        </div>
      </aside>

      {mobileOpen && <button className="dashboard-scrim" type="button" onClick={() => setMobileOpen(false)} aria-label="Close sidebar overlay" />}

      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="dashboard-topbar-left">
            <button className="dashboard-mobile-menu" type="button" aria-label="Open sidebar" onClick={() => setMobileOpen(true)}>☰</button>
            <span className="topbar-crumb">Workspace</span><span className="crumb-divider">/</span><span className="topbar-current">{active.title}</span>
          </div>
          <div className="dashboard-topbar-right">
            <span className="dashboard-status"><i /> All systems ready</span>
            <button className="dashboard-help" type="button" aria-label="Help">?</button>
            <span className="topbar-user-avatar">{initials}</span>
          </div>
        </header>

        <div className="dashboard-content">
          <div className="dashboard-page-heading">
            <div><span className="dashboard-eyebrow"><i />{active.eyebrow}</span><h1>{active.title}</h1><p>{active.description}</p></div>
            <button className="dashboard-date-button" type="button"><span>◷</span> Last 30 days <span className="date-chevron">⌄</span></button>
          </div>

          {activeSection === "overview" ? <>
            <div className="dashboard-welcome-card">
              <div className="welcome-copy"><span className="welcome-badge">✦ YOUR WORKSPACE</span><h2>{user ? `Welcome, ${user.firstName}.` : "Welcome to AIgency."}</h2><p>Your workspace is ready to take shape. Choose a section from the sidebar to get started.</p></div>
              <div className="welcome-graphic" aria-hidden="true"><span className="welcome-orbit orbit-a" /><span className="welcome-orbit orbit-b" /><span className="welcome-orbit orbit-c" /><span className="welcome-core">✳</span><span className="welcome-spark spark-a">✦</span><span className="welcome-spark spark-b">✧</span></div>
              <span className="welcome-index">01 / 07</span>
            </div>
            <div className="dashboard-metric-grid">
              {[{ icon: "◉", label: "Customers", id: "customers" as const }, { icon: "✳", label: "Models", id: "models" as const }, { icon: "✦", label: "Specialists", id: "specialists" as const }, { icon: "↗", label: "Transfers", id: "transfers" as const }].map((item, index) => <button className="dashboard-metric-card" key={item.id} type="button" onClick={() => selectSection(item.id)}><span className={`metric-icon metric-${index}`}>{item.icon}</span><span className="metric-label">{item.label}</span><strong>—</strong><span className="metric-foot">No data connected <span>↗</span></span></button>)}
            </div>
            <div className="dashboard-lower-grid">
              <section className="dashboard-panel activity-panel"><div className="dashboard-panel-heading"><div><span className="panel-kicker">RECENT ACTIVITY</span><h2>Activity</h2></div><button type="button" className="panel-more" aria-label="More activity options">···</button></div><div className="dashboard-empty-state"><span className="empty-activity-icon">◌</span><strong>Nothing to show yet</strong><p>New workspace activity will appear here.</p></div></section>
              <section className="dashboard-panel quick-panel"><div className="dashboard-panel-heading"><div><span className="panel-kicker">GET STARTED</span><h2>Quick links</h2></div><span className="quick-star">✦</span></div><button type="button" className="quick-link-row" onClick={() => selectSection("specialists")}><span className="quick-link-icon">✦</span><span><b>Explore specialists</b><small>View your available expert team</small></span><span className="quick-link-arrow">↗</span></button><button type="button" className="quick-link-row" onClick={() => selectSection("areas")}><span className="quick-link-icon quick-link-purple">▦</span><span><b>Browse areas</b><small>See how your workspace is organized</small></span><span className="quick-link-arrow">↗</span></button></section>
            </div>
          </> : <section className="dashboard-section-panel"><div className="section-panel-top"><span className="section-panel-symbol">{sections.find((item) => item.id === activeSection)?.icon}</span><span className="section-panel-count">SECTION / 0{sections.findIndex((item) => item.id === activeSection) + 1}</span></div><div className="section-panel-empty"><span className="section-empty-mark">✳</span><h2>{active.emptyTitle}</h2><p>{active.emptyDescription}</p><button type="button" className="section-empty-link" onClick={() => selectSection("overview")}>Back to overview <span>↗</span></button></div><span className="section-panel-orbit" /></section>}

          <footer className="dashboard-footer"><span>AIgency <b>·</b> Workspace</span><span>THOUGHTFUL BY DESIGN <i>✳</i></span></footer>
        </div>
      </section>
    </main>
  );
}
