# EarthMetrics — Technical Documentation

## Project structure
- `web/index.html` — page structure and content
- `web/styles.css` — responsive visual design and themes
- `web/app.js` — calculations, conversion logic and interactions
- `web/assets/earth.svg` — original vector globe illustration
- `web/manifest.webmanifest` — installable web-app metadata
- `web/sw.js` — offline cache
- `android/` — Android Studio wrapper project

## Formula reference
Let `r` be radius in kilometres:
- Diameter: `d = 2r`
- Spherical circumference: `C = 2πr`
- Spherical surface area: `A = 4πr²`
- Spherical volume: `V = (4/3)πr³`

Radius input is converted to kilometres before applying the formulas.

## Conversion method
Each unit is stored as a factor relative to its base unit (metres for length, kilograms for mass). Conversion is:
`result = input × fromFactor ÷ toFactor`.

## Percentage modes
- Percentage of a value: `(percentage / 100) × value`
- Share percentage: `(part / whole) × 100`
- Percentage change: `((new − old) / old) × 100`

A zero denominator is reported instead of returning an invalid result.

## Validation and safety
- Radius must be finite and greater than zero.
- Conversion and percentage inputs must be finite numbers.
- Basic math uses a constrained arithmetic parser. It accepts numeric literals, parentheses and `+ - * / % ^`; it does not evaluate arbitrary JavaScript.
- The app does not send user calculations to a server.

## Accessibility
- Semantic headings and labels
- Keyboard-operable buttons and inputs
- Live result regions for screen readers
- Responsive layouts and reduced-motion support
- Descriptive alternative text for the globe illustration

## Known limitations
- The globe graphic is an original stylised SVG illustration, not a satellite image or an authoritative map.
- The sphere formulas do not model Earth's flattening or local terrain.
- The service worker requires HTTPS or localhost in browsers. The Android wrapper loads bundled assets and does not need a network connection for core tools.
- Google Fonts are optional network resources; system fonts are used as fallback.
