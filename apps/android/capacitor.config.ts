import type { CapacitorConfig } from "@capacitor/cli";

function resolveStudioServerUrl(raw: string | undefined): string | undefined {
  const value = raw?.trim();
  if (!value) return undefined;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("HYPERFRAMES_STUDIO_SERVER_URL must be a valid absolute URL.");
  }

  const localHost =
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.hostname === "::1" ||
    url.hostname === "[::1]";

  if (url.protocol !== "https:" && !(localHost && url.protocol === "http:")) {
    throw new Error(
      "HYPERFRAMES_STUDIO_SERVER_URL must use HTTPS. HTTP is allowed only for localhost development."
    );
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error(
      "HYPERFRAMES_STUDIO_SERVER_URL must not contain credentials, query parameters, or a fragment."
    );
  }
  if (url.pathname !== "/" && url.pathname !== "") {
    throw new Error(
      "HyperFrames preview must be hosted at the domain root; a sub-path deployment is not supported."
    );
  }

  return url.origin;
}

const studioServerUrl = resolveStudioServerUrl(process.env.HYPERFRAMES_STUDIO_SERVER_URL);

const config: CapacitorConfig = {
  appId: "com.sumerkindz.hyperframes",
  appName: "HyperFrames",
  webDir: "dist",
  server: {
    androidScheme: "https",
    ...(studioServerUrl ? { url: studioServerUrl } : {})
  }
};

export default config;
