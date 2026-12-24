# Build and test

`npm test` runs 6 checks at 1280 px and 375 px: the dots reach every scene, axe accessibility, pausing, reduced motion, no JavaScript, equal dot files and safe links. All passed locally on 2026-12-25. CI runs them before each deployment.

Tests draw with a software renderer. Speed on real phones has not been measured.
