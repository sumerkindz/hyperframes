# HyperFrames Android

This directory contains the first Capacitor application shell for the HyperFrames Android port.

## Current scope

- Capacitor 8.6.3 Android runtime.
- React + Vite mobile shell.
- Local-only project list prototype.
- Native status-bar integration.
- GitHub Actions workflow for debug APK builds.

This is a foundation build, not the full HyperFrames editor. Studio editing, Android media import, and MP4 rendering are not connected yet.

## Build locally

Requirements: Node.js 22+, Android Studio, Android SDK, and a configured Java/Gradle environment.

1. Run `npm install`.
2. Run `npm run build`.
3. Run `npx cap add android` once if the native Android directory does not exist.
4. Run `npx cap sync android`.
5. Run `cd android && ./gradlew assembleDebug`.

The debug APK is produced at `android/app/build/outputs/apk/debug/app-debug.apk`.

## GitHub Actions

The workflow at `.github/workflows/android-capacitor.yml` installs dependencies, creates or syncs the native Android project with Capacitor, builds a debug APK, and uploads it as a workflow artifact. On a push to `android-port-plan`, it also commits the generated Android Gradle project and npm lockfile after a successful build.

## Package identity

- Display name: HyperFrames
- Android application ID: `com.sumerkindz.hyperframes`
- Capacitor Android runtime: 8.6.3
- Capacitor app plugin: 8.1.2
- Capacitor status-bar plugin: 8.0.4

The Android foundation is developed on `android-port-plan`; the repository `main` branch remains untouched.
