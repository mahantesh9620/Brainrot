# Building the Brainrot Android APK on GitHub

The complete native Kotlin and Jetpack Compose Material 3 Android project lives inside `/android/`, and `.github/workflows/build-apk.yml` automatically builds an installable `.apk` in the cloud.

## Steps to download the APK
1. Push this project to a GitHub repository.
2. Open the **Actions** tab on GitHub and select **Build Android APK** (it starts automatically on push to `main`/`master`, or you can click **Run workflow**).
3. Wait about 2–3 minutes for the build to turn green, then scroll to **Artifacts** and download **Brainrot-debug-apk**.
4. Unzip `app-debug.apk` on your Android phone and tap to install (enable **Install unknown apps** if prompted).
