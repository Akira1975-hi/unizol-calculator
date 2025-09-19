# Vite migration checklist (generated)

## Install
```bash
npm install
```

## Run
```bash
npm run dev
```

## Build
```bash
npm run build
npm run preview
```

## Notes
- CRA `proxy` was found (if present) and commented in `vite.config.js`. Replace with Vite `server.proxy` rules for specific API paths.
- Rename `process.env.REACT_APP_*` to `import.meta.env.VITE_*` in code and `.env*` files.
- For SVG as React components, install SVGR plugin:
  ```bash
  npm i -D vite-plugin-svgr
  ```
  Add to `vite.config.js`:
  ```js
  import svgr from 'vite-plugin-svgr';
  export default defineConfig({
    plugins: [react(), svgr()]
  });
  ```
  Import: `import { ReactComponent as Icon } from './icon.svg?react'`
- If you used CRA service worker, switch to Workbox or Vite PWA plugin.
- If using Jest, consider Vitest + Testing Library.
