This folder is NOT archived. It contains the active custom Electron installer UI.

- index.html / renderer.js: branded Zeroxion installer interface.
- main.js: launches the embedded native NSIS installer and validates its result.
- payload/: generated during the root `npm run dist` build and contains the native NSIS setup.

The previous manual recursive payload-copy implementation has been removed.
