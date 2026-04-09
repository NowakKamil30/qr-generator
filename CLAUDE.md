# QR Code Designer — project context

## Stack
- React 18 + TypeScript (strict mode)
- Vite
- Zustand + immer (state)
- Tailwind CSS (styling)
- qr-code-styling (QR engine)
- react-colorful (color pickers)
- file-saver (export)
- vitest + @testing-library/react (tests)

## Project structure
src/
  store/          # Zustand slices: content, style, logo, preset
  core/           # styleTransform.ts, canvasRenderer.ts, exportEngine.ts
  components/     # InputPanel, StyleEditor, LogoUpload, QRPreview, ExportPanel
  types/          # QRStyle.ts, QRContent.ts
  hooks/          # useQRRenderer.ts

## Commands
- Dev: npm run dev
- Build: npm run build
- Types: npm run typecheck
- Tests: npm test
- Lint: npm run lint

## Architecture rules
- State lives exclusively in Zustand store — no local useState for shared data
- Core logic (styleTransform, exportEngine) must be framework-agnostic pure functions
- useQRRenderer hook debounces re-renders by 150ms minimum
- Logo compositing happens after QR render, never before

## Style rules
- TypeScript strict mode — no `any`, no non-null assertions without comment
- All components typed with explicit prop interfaces
- Tailwind only — no inline styles, no CSS modules
- Named exports only, no default exports except page-level components

## QR feature constraints
- Error correction level: Q by default (allows logo overlay up to ~25% of area)
- Border is a CSS wrapper around canvas, NOT drawn on canvas
- Gradient: use qr-code-styling native gradient option where possible
- Logo: use URL.createObjectURL(), revoke in useEffect cleanup

## Testing
- Unit tests for all core/ functions
- Component tests for each panel (render + interaction)
- Always run tests after implementing a phase before moving on

## What to avoid
- Do not use `react-qrcode-logo` — we use qr-code-styling
- Do not put business logic inside components
- Do not create god components — max ~150 lines per component
- Do not add dependencies without checking if existing libs cover the need
