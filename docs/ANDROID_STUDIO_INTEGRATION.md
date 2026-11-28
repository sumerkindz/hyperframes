# Android integration with the original HyperFrames Studio

The Android app is a Capacitor container for the **real Studio served by HyperFrames CLI**. It is not a second editor implementation and does not re-create Studio panels in a separate React app.

## Why the Studio server is required

The original Studio is served by `hyperframes preview`. That process serves:

- the built Studio UI from `packages/studio`;
- the Studio project and file APIs from `packages/studio-server`;
- the project preview documents and runtime from the same origin;
- the render-job API backed by the existing producer/engine.

Studio intentionally edits the composition inside an iframe and reads that iframe's document to perform canvas selection, geometry and direct editing. The Studio UI and preview iframe therefore need to remain same-origin. Loading a bundled Capacitor page from `https://localhost` and pointing only its API calls at a different host is not a supported integration: browser same-origin rules would break direct preview access and Studio's cross-origin write protections would reject mutations.

For that reason, the native Capacitor WebView starts at a configured HTTPS Studio server origin using Capacitor's `server.url`. The original Studio page, API, and preview iframe all come from the same host. Capacitor is configured with this URL at build time, which also keeps the native bridge on the app's initial origin.

## 1. Prepare a Studio host

Use a machine or container with the HyperFrames repository, Bun 1.4.4, Node.js 22+, FFmpeg and the browser dependencies required by the producer.

From the repository root:

```bash
bun install
bun run build
```

Create or choose a HyperFrames project directory. Start the real preview server:

```bash
HYPERFRAMES_PREVIEW_HOST=0.0.0.0 \
HYPERFRAMES_PREVIEW_ALLOWED_HOSTS=studio.example.com \
bun run packages/cli/dist/cli.js preview /srv/hyperframes-project \
  --foreground --no-open --port 3002
```

Replace `studio.example.com` with the exact public hostname that will be used by the Android app.

The CLI binds to loopback by default because its project file APIs can read, write and delete project files and start renders. Only expose it through a **private VPN or an authenticated HTTPS reverse proxy/access gateway**. Do not publish the preview port directly to the public internet. The gateway must preserve the browser's host and HTTPS origin headers so the UI and API remain same-origin.

The Studio server must be hosted at the domain root (for example `https://studio.example.com/`), not under a URL sub-path.

## 2. Build the Android APK against that host

Open [Android Capacitor APK workflow](https://github.com/sumerkindz/hyperframes/actions/workflows/android-capacitor.yml):

1. Choose branch `android-port-plan`.
2. Select **Run workflow**.
3. Enter the protected HTTPS origin in **Studio server URL**, e.g. `https://studio.example.com`.
4. Download the `hyperframes-android-debug` artifact.

The workflow passes the URL to both Vite and Capacitor. Capacitor writes it into the native app configuration as `server.url`; the Android WebView then opens the official Studio server directly. The APK does not contain the project files or the Chrome/FFmpeg renderer.

For automatic builds on branch pushes, you can instead set the repository Actions variable `HYPERFRAMES_STUDIO_SERVER_URL`. Do not put a password, API token or other credential in this variable or in the APK. Protect the server at the HTTPS gateway.

## 3. Local fallback

When `HYPERFRAMES_STUDIO_SERVER_URL` is empty, Capacitor builds the local setup screen. This is intentionally not presented as a working editor: it explains that a Studio host must be configured and built into the APK.

## 4. Important operating limits

- This integration is server-backed and requires a network connection to the configured Studio host.
- The first Android build does not run Puppeteer, Chrome Headless Shell or FFmpeg on the phone.
- Studio project data and renders remain on the Studio host unless a later feature explicitly downloads them to Android.
- Changing the Studio hostname requires another APK build because the WebView's initial origin and native bridge are part of the native build configuration.
- A public, unauthenticated preview server is not safe for user data. Keep it behind VPN or authenticated access.


## Release status

**This server.url approach is a connected integration prototype, not the final production packaging strategy.** Capacitor documents `server.url` as intended for live reload, not production use: https://capacitorjs.com/docs/config. It is useful here to prove that the original Studio works in the Android WebView with its same-origin API and preview iframe, but it leaves the editor UI dependent on a hosted server and lets that server supply the app's web code.

Before a Play Store or general-user release, replace the remote `server.url` launch with a packaged, locally served Studio front end and a narrowly scoped, authenticated same-origin bridge/proxy for the Studio APIs and preview documents. Keep the producer/Chrome/FFmpeg renderer on a protected host. Do not ship the current remote-origin prototype as a production release build.
