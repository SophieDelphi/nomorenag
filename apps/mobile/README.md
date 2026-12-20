# apps/mobile

No More Nag Android app: Expo SDK 58 (React Native 0.88), Expo Router, development build (not Expo Go). Android only for v1.

## Run it on your phone

One-time setup on the Mac:

1. Install Android Studio, then from its SDK Manager install an Android SDK platform and **Android SDK Platform-Tools**.
2. Add to your shell profile, then open a new terminal:
   ```bash
   export ANDROID_HOME="$HOME/Library/Android/sdk"
   export PATH="$ANDROID_HOME/platform-tools:$PATH"
   export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
   ```
3. On the phone: Settings → About phone → tap **Build number** 7 times, then Developer options → **USB debugging** on. Plug it in and accept the prompt.
4. `adb devices` should list the phone as `device`.

Then, from the repo root:

```bash
pnpm install
pnpm --filter @nomorenag/mobile android   # builds the dev client, installs it, starts Metro
```

No phone to hand? Use the emulator instead: in Android Studio, Device Manager, start a virtual phone (for example _Medium Phone_), then run the same command. If the app shows a blank screen, run `adb reverse tcp:8081 tcp:8081` and reopen it.

The debug build asks for the **nearby devices / local network** permission on Android 17. That comes from React Native's debug library, so it can reach Metro. Release builds don't ask for it.

After the first install you only need Metro: `pnpm --filter @nomorenag/mobile start`, then open the app on the phone.

## Install from CI (paused)

> **Paused:** the `android-apk` CI job is commented out to save CI minutes. Build locally with `pnpm --filter @nomorenag/mobile android` until it's turned back on.

When enabled, every PR and every push to `main` builds a debug APK of the development build (arm64).

1. On the PR, open **Checks**, then the **ci** run, and download **nomorenag-debug-apk** under _Artifacts_.
2. Unzip it and open `app-debug.apk` on the phone (allow "install unknown apps" for your browser or file manager when asked).
3. It opens the dev launcher. Start Metro on the Mac (`pnpm --filter @nomorenag/mobile start`) on the same Wi-Fi and pick the server, or scan the QR code Metro prints.

## Scripts

| Script        | What                                                                       |
| ------------- | -------------------------------------------------------------------------- |
| `android`     | `expo run:android`: native build + install on the connected phone          |
| `start`       | Metro for the installed dev client                                         |
| `prebuild`    | Regenerate `android/` from `app.json` (generated, git-ignored; never edit) |
| `typecheck`   | `tsc --noEmit`                                                             |
| `expo-doctor` | Checks dependency versions and config against the SDK                      |

Add native libraries with `pnpm exec expo install <pkg>` so versions match the SDK.

Lint and format come from the repo root (`pnpm verify`).
