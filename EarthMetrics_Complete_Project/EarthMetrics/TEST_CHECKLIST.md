# EarthMetrics QA checklist

- [ ] Web app opens on a modern mobile and desktop browser.
- [ ] Earth default values are displayed and finite.
- [ ] Radius input in km, m and miles produces equivalent outputs.
- [ ] Diameter is twice the radius.
- [ ] Circumference equals 2πr.
- [ ] Surface area equals 4πr².
- [ ] Volume equals 4πr³/3.
- [ ] Zero, negative and blank radius values show validation feedback.
- [ ] Length and mass unit conversions use the expected SI factors.
- [ ] Percentage-of, share and change modes return expected values.
- [ ] Percentage change from old value zero is handled.
- [ ] Arithmetic supports parentheses and operator precedence.
- [ ] Invalid arithmetic expressions are rejected.
- [ ] Theme toggle changes the page theme.
- [ ] Web app is served over localhost/HTTPS and service worker caches core assets.
- [ ] Android app launches and displays local assets without a network connection.
- [ ] Android back button behaviour is sensible.
