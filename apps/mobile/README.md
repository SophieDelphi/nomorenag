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
