# EarthMetrics

EarthMetrics is an educational Earth-measurement calculator delivered as:
- A responsive web app / installable PWA (`web/`)
- An Android Studio project (`android/`) that hosts the same app locally in a WebView

## Features
- Earth sphere-model calculator: diameter, circumference, surface area and volume
- Length and mass unit conversion
- Percentage-of, percentage-share and percentage-change calculations
- Basic arithmetic calculator with a small parser (no dynamic code execution)
- Earth science facts and links to NASA, USGS and NOAA references
- Responsive layout, dark/light theme, offline web cache

## Run the web version
For service-worker/offline support, serve the `web` folder over HTTP (not by opening the HTML as a file).
For example, with Python installed:
```bash
cd web
python -m http.server 8000
```
Then open `http://localhost:8000`. You can deploy the contents of `web/` to any static web host that supports HTTPS.

## Build Android
1. Install Android Studio and a compatible Android SDK.
2. Open the `android/` folder in Android Studio.
3. Allow Gradle to sync and install any requested SDK components.
4. Run on an Android device or emulator.
5. To create an APK, choose **Build > Build Bundle(s) / APK(s) > Build APK(s)**.

The Android project contains a copy of the web app in `app/src/main/assets/www/`. If you edit the web app, copy the updated contents of `web/` into that folder before rebuilding.

## Scientific model and limits
The calculator treats Earth as a perfect sphere using a mean radius of 6,371.0088 km by default. This is a useful educational approximation. Earth is more accurately an oblate spheroid, and its equatorial and polar radii differ. Therefore calculated spherical circumference, surface area and volume are estimates and do not replace geodetic reference models.

The reference dashboard lists approximate values:
- Mean radius: 6,371.0088 km
- Equatorial circumference: about 40,075.017 km
- Earth mass: about 5.9722 × 10^24 kg
- Surface area: about 510.1 million km²

Mass and weight are different physical quantities. Mass is measured in kilograms. Weight is a force measured in newtons and depends on local gravitational acceleration. This app displays Earth's mass; it does not label it as Earth's weight.

## Unit definitions
Conversions use exact SI definitions where applicable:
- 1 inch = 0.0254 m
- 1 foot = 0.3048 m
- 1 yard = 0.9144 m
- 1 mile = 1,609.344 m
- 1 pound = 0.45359237 kg
- 1 ounce = 0.028349523125 kg
- 1 metric tonne = 1,000 kg

## Sources
- NASA NSSDC, Earth Fact Sheet: https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html
- USGS, Earth's equatorial circumference: https://www.usgs.gov/faqs/what-earths-equatorial-circumference
- NOAA, Geodesy for the Layman: https://www.ngs.noaa.gov/PUBS_LIB/Geodesy4Layman/TR80003A.HTM

The source links are provided for readers to verify and explore the scientific background. Values may be rounded for display.
