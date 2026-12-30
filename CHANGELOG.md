# Changelog

## 1.2.0 - 2026-12-30

- Upgraded Chevrotain from 11.x to 13.7.0.
- Removed the transitive lodash-es dependency and its known vulnerabilities.
- Added `src/polyfill.js`, loaded before Chevrotain in ESM and CommonJS, to keep support for Node.js 18+, browsers and React Native. No changes to the public API or expression behaviour.
