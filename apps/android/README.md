# HyperFrames Android

Capacitor 8 Android container for the original HyperFrames Studio.

## Current integration

- Native Android package: `com.sumerkindz.hyperframes`
- Capacitor 8.6.3 + React/Vite
- Original Studio is served by HyperFrames CLI `preview` on a configured HTTPS origin.
- The APK uses Capacitor `server.url` so Studio, its project API and its preview iframe share one origin.
- Android debug APK is built and uploaded by GitHub Actions.

The local page shown when no Studio URL is configured is only a setup fallback. The remote `server.url` mode is a connected integration prototype, not the final production packaging strategy; see the release-status section in the integration guide. The full editor is served by the original HyperFrames Studio server; this app does not ship a separate mock editor or a phone-side Puppeteer/FFmpeg renderer.

## Build an APK connected to Studio

See [docs/ANDROID_STUDIO_INTEGRATION.md](../../docs/ANDROID_STUDIO_INTEGRATION.md) for the Studio-host setup and security requirements.

Run the **Android Capacitor APK** workflow on branch `android-port-plan` and provide the HTTPS origin in the `Studio server URL` input. The resulting APK opens that Studio origin inside the Android WebView.

The URL must be an origin at the domain root, use HTTPS, and be reachable from the device. Do not place credentials or tokens in the URL.

## Local build

Requirements: Node.js 22+, Android Studio, Android SDK, Java 21 and a configured Gradle environment.

```bash
cd apps/android
npm install
npm run build
npx cap add android       # first time only
HYPERFRAMES_STUDIO_SERVER_URL=https://studio.example.com npx cap sync android
cd android
./gradlew assembleDebug
```

The debug APK is produced at `android/app/build/outputs/apk/debug/app-debug.apk`.

If no Studio URL is supplied, the APK displays the local setup fallback instead of pretending that the full editor is available.
