# Android build notes

Open this folder (`android/`) in Android Studio. The project uses Android Gradle Plugin 8.7.3, compile SDK 35 and minimum Android 6.0 (API 23). Android Studio may prompt you to install SDK 35 and a compatible JDK/Gradle runtime.

The app displays the bundled `app/src/main/assets/www/index.html` in a WebView. JavaScript is enabled because the calculator interface uses local JavaScript. Core app resources are bundled, so no internet permission is requested.

To update the Android copy after changing the web app, replace the contents of `app/src/main/assets/www/` with the updated `web/` folder contents.

Build APK: **Build → Build Bundle(s) / APK(s) → Build APK(s)**. Android Studio will show the generated APK location after a successful build.
