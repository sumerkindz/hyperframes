import { useEffect, useMemo, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";

type Project = { id: string; title: string; createdAt: string };
type Tab = "home" | "projects" | "settings";
const STORAGE_KEY = "hyperframes.mobile.projects.v1";

function readProjects(): Project[] {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (!value) return [];
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is Project =>
        typeof item?.id === "string" &&
        typeof item?.title === "string" &&
        typeof item?.createdAt === "string"
    );
  } catch {
    return [];
  }
}

function Icon({ name }: { name: "home" | "layers" | "settings" | "plus" | "film" | "arrow" }) {
  const common = {
    width: 20, height: 20, viewBox: "0 0 24 24", fill: "none",
    stroke: "currentColor", strokeWidth: 1.8,
    strokeLinecap: "round" as const, strokeLinejoin: "round" as const,
    "aria-hidden": true as const
  };
  if (name === "home") return <svg {...common}><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></svg>;
  if (name === "layers") return <svg {...common}><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></svg>;
  if (name === "settings") return <svg {...common}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a8 8 0 0 0 0-6l1.4-1.1-1.4-2.4-1.7.7a8 8 0 0 0-5.4-1.6L12 2.8H9.2L8.9 4.6a8 8 0 0 0-1.7 1l-1.7-.7-1.4 2.4L5.5 8.4a8 8 0 0 0 0 6l-1.4 1.1 1.4 2.4 1.7-.7a8 8 0 0 0 1.7 1l.3 1.8H12l.3-1.8a8 8 0 0 0 1.7-1l1.7.7 1.4-2.4L19.4 15Z" /></svg>;
  if (name === "plus") return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
  if (name === "film") return <svg {...common}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" /></svg>;
  return <svg {...common}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
}

export default function App() {
  const [tab, setTab] = useState<Tab>("home");
  const [projects, setProjects] = useState<Project[]>(readProjects);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    void StatusBar.setStyle({ style: Style.Light }).catch(() => undefined);
  }, []);

  const latestProject = useMemo(
    () => [...projects].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0],
    [projects]
  );

  function createProject() {
    const project: Project = {
      id: crypto.randomUUID(),
      title: "Untitled composition",
      createdAt: new Date().toISOString()
    };
    const next = [project, ...projects];
    setProjects(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setTab("projects");
    setNotice("Project created. The editing canvas is the next integration milestone.");
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true"><span /><span /><span /></div>
          <div><div className="brand-name">HYPERFRAMES</div><div className="brand-subtitle">MOBILE STUDIO</div></div>
        </div>
        <div className="build-chip"><span className="live-dot" /> FOUNDATION</div>
      </header>

      <main className="content">
        {tab === "home" && (
          <>
            <section className="hero">
              <div className="eyebrow"><span className="eyebrow-line" /> YOUR CREATIVE WORKSPACE</div>
              <h1>Make every<br /><em>frame</em> count.</h1>
              <p className="hero-copy">A mobile-first video workspace, built on the HyperFrames engine. Your next idea starts here.</p>
              <button className="primary-button" onClick={createProject}>
                <Icon name="plus" /><span>Create new project</span><Icon name="arrow" />
              </button>
              <div className="preview-card" role="img" aria-label="Illustration of a video composition timeline">
                <div className="preview-topline"><span>COMPOSITION PREVIEW</span><span className="preview-time">00:00 / 00:15</span></div>
                <div className="preview-stage">
                  <div className="stage-orbit orbit-one" /><div className="stage-orbit orbit-two" />
                  <div className="stage-core"><Icon name="film" /></div>
                  <div className="stage-caption">YOUR STORY<br /><strong>STARTS HERE</strong></div>
                  <div className="stage-index">HF / 001</div>
                </div>
                <div className="timeline">
                  <div className="timeline-ruler"><span>00:00</span><span>00:05</span><span>00:10</span><span>00:15</span></div>
                  <div className="timeline-track"><span className="track-block track-a" /><span className="track-block track-b" /><span className="track-block track-c" /></div>
                  <div className="timeline-track secondary"><span className="track-block track-audio" /></div>
                </div>
              </div>
            </section>

            <section className="section-block">
              <div className="section-heading">
                <div><div className="eyebrow">WORKSPACE</div><h2>Ready when you are.</h2></div>
                <span className="count-pill">{projects.length.toString().padStart(2, "0")} PROJECTS</span>
              </div>
              {latestProject ? (
                <button className="recent-project" onClick={() => setTab("projects")}>
                  <div className="project-thumb"><Icon name="film" /></div>
                  <div className="project-info"><strong>{latestProject.title}</strong><span>Created {new Date(latestProject.createdAt).toLocaleDateString()}</span></div>
                  <Icon name="arrow" />
                </button>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon"><Icon name="layers" /></div>
                  <div><strong>No projects yet</strong><span>Create a project to start your workspace.</span></div>
                </div>
              )}
            </section>
          </>
        )}

        {tab === "projects" && (
          <section className="page-section">
            <div className="eyebrow">YOUR LIBRARY</div>
            <div className="page-title-row"><h1>Projects</h1><button className="icon-button" aria-label="Create project" onClick={createProject}><Icon name="plus" /></button></div>
            <p className="page-copy">Your compositions will appear here.</p>
            {projects.length === 0 ? (
              <div className="empty-state large">
                <div className="empty-icon"><Icon name="layers" /></div>
                <div><strong>Your library is empty</strong><span>Create your first composition to get started.</span></div>
                <button className="secondary-button" onClick={createProject}>Create project <Icon name="arrow" /></button>
              </div>
            ) : (
              <div className="project-list">
                {projects.map((project) => (
                  <div className="recent-project project-row" key={project.id}>
                    <div className="project-thumb"><Icon name="film" /></div>
                    <div className="project-info"><strong>{project.title}</strong><span>{new Date(project.createdAt).toLocaleString()}</span></div>
                    <span className="draft-tag">DRAFT</span>
                  </div>
                ))}
              </div>
            )}
            <p className="integration-note">Project records are stored locally on this device. Editing and media import are not connected yet.</p>
          </section>
        )}

        {tab === "settings" && (
          <section className="page-section">
            <div className="eyebrow">PREFERENCES</div>
            <h1>Settings</h1>
            <p className="page-copy">App foundation and integration status.</p>
            <div className="settings-card">
              <div className="settings-row"><span>Application</span><strong>HyperFrames Mobile</strong></div>
              <div className="settings-row"><span>Runtime</span><strong>{Capacitor.isNativePlatform() ? "Android / Capacitor" : "Web preview"}</strong></div>
              <div className="settings-row"><span>Editor integration</span><strong className="status-pending">In progress</strong></div>
              <div className="settings-row"><span>MP4 rendering</span><strong className="status-pending">Not connected</strong></div>
            </div>
            <div className="settings-footnote">This build is the Android foundation. It does not yet contain the full HyperFrames editing or rendering workflow.</div>
          </section>
        )}
      </main>

      {notice && <div className="notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss notification">×</button></div>}

      <nav className="bottom-nav" aria-label="Main navigation">
        <button className={tab === "home" ? "nav-item active" : "nav-item"} onClick={() => setTab("home")}><Icon name="home" /><span>Home</span></button>
        <button className={tab === "projects" ? "nav-item active" : "nav-item"} onClick={() => setTab("projects")}><Icon name="layers" /><span>Projects</span></button>
        <button className={tab === "settings" ? "nav-item active" : "nav-item"} onClick={() => setTab("settings")}><Icon name="settings" /><span>Settings</span></button>
      </nav>
    </div>
  );
}
