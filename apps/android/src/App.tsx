import { useEffect } from "react";
import { Capacitor } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";

function normalizedServerLabel(value: string): string {
  try {
    return new URL(value).origin;
  } catch {
    return "Not configured";
  }
}

export default function App() {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    void StatusBar.setStyle({ style: Style.Dark }).catch(() => undefined);
  }, []);

  const studioServer = normalizedServerLabel(__HF_STUDIO_SERVER_URL__);
  const configured = studioServer !== "Not configured";

  return (
    <main className="setup-shell">
      <header className="brand">
        <div className="brand-mark" aria-hidden="true"><span /><span /><span /></div>
        <div>
          <div className="brand-name">HYPERFRAMES</div>
          <div className="brand-caption">ANDROID STUDIO</div>
        </div>
      </header>

      <section className="setup-content">
        <div className="eyebrow"><span className="eyebrow-line" /> ORIGINAL STUDIO INTEGRATION</div>
        <div className="status-orb" aria-hidden="true">
          <div className="status-orb-inner" />
        </div>
        <h1>{configured ? "Studio server configured." : "Your Studio workspace awaits."}</h1>
        <p className="lead">
          This Android app opens the original HyperFrames Studio and its project API from one
          secure server origin. The editor, preview iframe, project files, and save operations
          stay connected to the same Studio session.
        </p>

        <div className="server-card">
          <div className="card-label">STUDIO SERVER</div>
          <div className={configured ? "server-value configured" : "server-value"}>
            {studioServer}
          </div>
          <div className="card-foot">
            {configured
              ? "The configured server is embedded as the app's starting origin."
              : "No server URL was supplied when this APK was built."}
          </div>
        </div>

        <div className="next-step">
          <div className="step-number">01</div>
          <div>
            <strong>Provide an HTTPS Studio server URL</strong>
            <p>Run the HyperFrames preview server behind a private VPN or an authenticated HTTPS gateway.</p>
          </div>
        </div>
        <div className="next-step">
          <div className="step-number">02</div>
          <div>
            <strong>Build this APK with that URL</strong>
            <p>In GitHub Actions, run Android Capacitor APK and fill in the Studio server URL field.</p>
          </div>
        </div>

        <a
          className="action-link"
          href="https://github.com/sumerkindz/hyperframes/actions/workflows/android-capacitor.yml"
          target="_blank"
          rel="noreferrer"
        >
          Open Android build workflow <span aria-hidden="true">↗</span>
        </a>
        <p className="footnote">
          This screen is only the unconfigured fallback. When a server URL is included in the
          native build, Capacitor opens the original Studio server directly.
        </p>
      </section>
      <footer>HYPERFRAMES MOBILE · CAPACITOR 8</footer>
    </main>
  );
}
