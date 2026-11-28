# Android Port Plan

Status: Architecture audit / proposal  
Target: Android video-editing application based on HyperFrames  
Upstream: https://github.com/heygen-com/hyperframes  
Working fork: https://github.com/sumerkindz/hyperframes

## 1. Audit findings

The repository is an Apache-2.0 TypeScript monorepo, not an Android project.

Relevant packages observed on the current `main` branch:

- `packages/studio`: React + Vite browser-based composition editor.
- `packages/studio-server`: local Studio server and project/file routes.
- `packages/producer`: HTML-to-video producer and HTTP rendering service.
- `packages/engine`: Puppeteer/Chrome-based frame capture and FFmpeg encoding.
- `packages/player`: embeddable browser player.
- `packages/core`: composition model, runtime, compiler and shared contracts.
- `packages/cli`: desktop/server-oriented project, preview and render commands.

The producer README documents Node.js 22+, FFmpeg and a pinned Chrome Headless Shell as render prerequisites. The engine captures frames through Puppeteer/Chrome DevTools Protocol and encodes video through FFmpeg.

No Android Gradle application, Capacitor wrapper, or native Android module was found in the repository tree at the time of this audit.

## 2. Architecture decision

Do not attempt to run the existing desktop renderer inside Android WebView, and do not treat a WebView wrapper as a complete Android port.

Use three clearly separated layers:

1. **Android application**
   - Capacitor-based Android shell around the adapted Studio UI.
   - Touch-first navigation, responsive panels and timeline controls.
   - Android Storage Access Framework integration for import/export.
   - Project persistence and background task/status handling.
   - Native share sheet and MediaStore export integration.

2. **Studio / editing UI**
   - Reuse the existing Studio React components and HyperFrames composition contracts where compatible.
   - Create an Android-specific layout and interaction layer instead of forking core editing logic.
   - Keep browser preview separate from final render output.
   - Audit keyboard-first interactions, drag targets, menus, timeline density and memory use on phone-sized screens.

3. **Render service**
   - Initially run the existing producer/engine in a separate Node.js 22+ environment with its supported Chrome Headless Shell and FFmpeg.
   - Expose authenticated job APIs: create, upload assets, inspect progress, cancel, download result.
   - Use a queue, per-user/project isolation, quotas, expiry cleanup and storage limits before exposing it to multiple users.
   - Never expose a producer auth token or unrestricted render endpoint inside the APK.
   - Evaluate on-device rendering only as a later research track; it is not a prerequisite for the first usable APK.

## 3. Proposed repository layout

Keep upstream packages intact wherever possible. Add app-specific code in a separate workspace:

```text
apps/
  android/
    capacitor.config.ts
    package.json
    android/                 # generated/maintained Android project
    src/
      app/
      android/
      storage/
      render/
      ui/
services/
  render-api/                # authenticated job API and queue adapter
packages/
  studio/                    # upstream Studio; adapt through reusable seams
  producer/                  # upstream renderer; do not fork its internals initially
  engine/
  core/
docs/
  ANDROID_PORT_PLAN.md
```

The exact workspace integration and Studio entry point must be confirmed in a small proof of concept before moving files or restructuring the monorepo.

## 4. Delivery phases

### Phase 0 — Compatibility spike

- Record the upstream commit SHA used as the baseline.
- Confirm the Studio entry point and the smallest supported way to mount its UI in a Capacitor app.
- Build the unmodified Studio for web and run its existing unit/type checks.
- Create a blank Android shell and verify it installs and launches on an Android 16 device/emulator.
- Test WebView support for preview playback, local media selection and large project state.
- Do not change producer or engine internals in this phase.

Exit criteria: an installable debug APK opens a branded mobile shell and loads the adapted Studio route without runtime exceptions.

### Phase 1 — Mobile editing MVP

- Project create/open/rename/duplicate/delete.
- Import video, audio and image assets through Android's document picker.
- Preview a composition in the Android WebView.
- Basic timeline navigation, clip selection, text edits and property controls.
- Autosave, recovery after process death, and explicit project backup/export.
- Responsive portrait and landscape layouts with safe touch targets.

Exit criteria: user can create a small composition, edit it, close the app, reopen it and recover the project.

### Phase 2 — Rendering integration

- Deploy the existing producer as a separate render service.
- Add authenticated upload, render job, progress, retry and download flows.
- Validate MP4 output, audio sync, frame rate, orientation and output resolution.
- Save completed renders to Android MediaStore and support Android share intents.
- Add timeouts, cancellation, cleanup and clear failure messages.

Exit criteria: an Android user can submit a project, receive a completed MP4 and save/share it on-device.

### Phase 3 — Production hardening

- Authentication and secure per-user project isolation.
- Upload/render quotas, storage limits, rate limiting and job expiry.
- Crash reporting, structured diagnostics and privacy-safe logs.
- Performance profiling on low-memory and mid-range Android hardware.
- Accessibility, localization, offline project browsing and release signing.
- CI for lint, tests, web build, Android debug APK, and signed release AAB.

Exit criteria: repeatable CI builds, documented device coverage, no critical data-loss or security issues, and a release checklist.

## 5. Key risks and mitigations

| Risk | Mitigation |
|---|---|
| Puppeteer/Chrome Headless Shell is not the Android WebView renderer | Keep final rendering in the separate producer service for the first release. |
| FFmpeg and native binaries increase APK size and ABI complexity | Do not bundle desktop rendering dependencies in the APK. |
| Existing Studio is desktop-oriented | Add a dedicated touch-first responsive layout and test real device widths. |
| Local file paths differ from browser/Node paths | Use Android document URIs and a deliberate project asset-copy/import layer. |
| Large media and timelines can exhaust phone memory | Use thumbnails/proxies, bounded caches, virtualized lists and background uploads. |
| Remote rendering creates security and cost exposure | Require user-scoped auth, quotas, queue isolation, expiry and secure secret handling. |
| Upstream changes can conflict with Android adaptations | Keep Android code in a separate app/workspace and track upstream baseline commits. |

## 6. Required validation

- Studio unit tests, type checks and production web build.
- Android Gradle debug build in CI.
- Install/launch test on Android emulator or physical Android device.
- Media picker tests for video, audio and image content URIs.
- Preview tests for common composition sizes and aspect ratios.
- End-to-end render test using the producer service.
- Export verification: playable MP4, correct dimensions, frame rate and audio.
- Regression test for app backgrounding, process death and project recovery.

## 7. Scope guardrails

- This plan does not claim that an Android APK has already been built.
- The initial milestone is a debug APK that launches the mobile Studio shell.
- Final MP4 rendering is a separate milestone and initially uses the render service.
- Do not delete or broadly rewrite upstream Studio, core, producer or engine code during the compatibility spike.
- Keep secrets, production credentials and user media out of Git history.

## 8. Immediate next engineering task

Implement only the Phase 0 compatibility spike on a dedicated branch:

1. Confirm Studio app mount/entry contract.
2. Add an isolated Capacitor Android workspace.
3. Add a minimal branded Android shell route.
4. Add CI that builds the web bundle and debug APK.
5. Run available automated checks and report exact device/emulator coverage.

No product feature set beyond the minimum shell and compatibility proof should be assumed until the editing MVP scope is agreed.
