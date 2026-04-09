# QR Code Designer — Specification

## Overview

A React + Vite SPA that lets users design fully customized "art QR codes" with live scannability validation, multiple content types, a built-in template gallery, and multi-format export. No backend. No accounts.

---

## Tech Stack

| Concern | Choice | Rationale |
|---|---|---|
| Framework | React 18 + Vite | Fast DX, SPA, no SSR needed |
| State | Zustand + immer | Undo/redo history, minimal boilerplate |
| QR matrix | `qrcode` (npm) | Generates raw module matrix; we own the rendering |
| Rendering | HTML Canvas 2D | Full art QR requires pixel-level control; canvas is authoritative |
| Scannability | `jsQR` | In-browser QR decode to validate after each render |
| SVG export | Manual SVG builder | Reconstruct from module matrix as `<rect>` / `<circle>` elements |
| PDF export | `pdf-lib` | Embed PNG into PDF at target DPI |
| Styling | Tailwind CSS | Utility-first, fast iteration |

---

## Content Types

Four input modes, each with a dedicated form. The mode selector is a tab row at the top of the content panel.

### URL / Plain Text
Single textarea. Auto-detects and normalizes `http://` prefix if the user omits it. No further validation (user may intentionally encode non-URL text).

### WiFi Credentials
Fields: SSID (required), Password, Security type (WPA/WPA2/WEP/nopass), Hidden network checkbox.
Encodes as: `WIFI:T:{security};S:{ssid};P:{password};H:{true|false};;`
Edge case: SSID and passwords with `;`, `,`, `"`, `\` must be backslash-escaped per the spec.

### vCard (Contact)
Fields: First name, Last name, Organization, Phone (multiple, typed: CELL/WORK/HOME), Email (multiple), URL, Address (street/city/state/zip/country), Note.
Encodes as vCard 3.0 (`BEGIN:VCARD` … `END:VCARD`). Line folding applied at 75 chars per RFC 2426.
Edge case: Non-ASCII characters (accented names, CJK) must be encoded as UTF-8; vCard 3.0 charset declaration required.

### Email / SMS / Geo
Sub-type picker:
- **Email**: `mailto:{address}?subject={subject}&body={body}` — subject and body are `encodeURIComponent`-encoded.
- **SMS**: `smsto:{phone}:{message}` — phone in E.164 format recommended; message is URL-encoded.
- **Geo**: `geo:{lat},{lng}` — decimal degrees. Show a note that geo QR support varies by scanner app.

---

## Error Correction

Always forced to **H (30%)** when any art overlay is active (background image, center logo, or custom module shapes). This is done silently — no UI control exposed. Only when all art features are off does the app offer a simple L/M/Q/H selector for advanced users wanting smaller/denser codes.

---

## Design Config Schema

```typescript
interface DesignConfig {
  version: 1;

  content: {
    type: 'url' | 'wifi' | 'vcard' | 'email' | 'sms' | 'geo';
    fields: Record<string, string | string[]>;
  };

  style: {
    errorCorrection: 'L' | 'M' | 'Q' | 'H';  // managed automatically
    moduleShape: 'square' | 'rounded' | 'circle' | 'diamond';
    eyeOuter: 'square' | 'rounded' | 'circle';
    eyeInner: 'square' | 'circle';
    moduleColor: string;   // hex, used when no background image
    bgColor: string;       // hex, solid background fallback
    quietZone: number;     // modules, default 4
  };

  art: {
    backgroundImage: string | null;  // base64 data URI
    backgroundOpacity: number;       // 0–1, default 0.5
    blendMode: 'normal' | 'multiply' | 'overlay' | 'screen';
  };

  logo: {
    image: string | null;   // base64 data URI
    sizePercent: number;    // 10–30, default 20
    shape: 'square' | 'circle';
    paddingPx: number;      // white padding around logo, default 4
  };

  frame: {
    enabled: boolean;
    style: 'none' | 'simple' | 'rounded' | 'bubble';
    color: string;          // hex
    textTop: string;
    textBottom: string;     // e.g. "Scan me!"
    fontFamily: string;     // system font stack or Google Font name
    fontSize: number;       // px
  };

  outputSize: number;       // px for canvas, default 512
}
```

This is also the `.qrd` file format (JSON). `version` field enables future migration.

---

## Rendering Pipeline

The canvas is the single source of truth. Re-rendered on every state change (debounced 150 ms).

```
1. Encode content string → QR module matrix (qrcode lib, EC level from config)
2. Compute module size = outputSize / (matrixSize + 2 * quietZone)
3. Draw background:
     a. Fill canvas with bgColor
     b. If art.backgroundImage: drawImage with globalAlpha = art.backgroundOpacity
        and globalCompositeOperation = art.blendMode
4. Draw modules (skip finder patterns):
     For each dark module at (row, col):
       Compute pixel rect, apply moduleShape geometry
       Fill with moduleColor (or leave transparent to show background through)
5. Draw eye patterns (3 corners):
     Outer ring: eyeOuter shape, moduleColor
     Inner dot: eyeInner shape, moduleColor
6. If logo.image:
     Compute center rect = (outputSize * logo.sizePercent/100)²
     Fill rect with bgColor + paddingPx as white halo
     Apply clip path (circle or square)
     drawImage logo into rect
7. If frame.enabled:
     Extend canvas (or draw into outer margin area)
     Draw frame border with frame.style
     Draw frame.textTop above QR, frame.textBottom below
8. Capture canvas ImageData → run jsQR → emit scannability result
```

Step 8 runs on a separate debounced timer (500 ms) to avoid blocking renders.

---

## Scannability Validation

- **Library**: `jsQR` (pure JS, no WASM overhead)
- **Trigger**: debounced 500 ms after any design change that affects rendering
- **States**:
  - `idle` — not yet validated
  - `valid` — jsQR decoded the QR and result matches the encoded string
  - `invalid` — jsQR returned null or decoded a different string
- **UI**:
  - Persistent status badge in the preview pane: green "Scannable" / red "Cannot scan"
  - Red state disables all export buttons with tooltip: "Fix your design — current QR cannot be scanned"
  - Yellow "Checking…" spinner during debounce window
- **Note**: jsQR validates one decoder. Encourage testing with a real camera on a physical device before final export.

---

## Art & Customization Panels

### Style Panel
- Module shape picker: Square / Rounded / Circle / Diamond (visual icon buttons)
- Eye outer shape: Square / Rounded / Circle
- Eye inner shape: Square / Circle
- Module color picker (hex input + color swatch, eyedropper via EyeDropper API where supported)
- Background color picker (used as solid fallback and QR quiet zone fill)
- Quiet zone: number slider 1–8 modules

### Art Panel
- Background image: drag-and-drop or file picker (PNG/JPG/WebP, max 5 MB)
- Opacity slider: 0–100%
- Blend mode: Normal / Multiply / Overlay / Screen (with thumbnail previews)
- Remove image button

### Logo Panel
- Logo image: drag-and-drop or file picker (PNG/SVG, max 1 MB)
- Size: slider 10–30% of QR width (hard-capped; beyond 30% makes scannability worse)
- Shape mask: Square / Circle
- Padding: 0–12 px
- Warning shown if logo + background image are both active: "High art overlay — validate scan before exporting"

### Frame Panel
- Toggle: on/off
- Frame style: None / Simple border / Rounded border / Speech bubble
- Frame color
- Top text input (placeholder: "")
- Bottom text input (placeholder: "Scan me!")
- Font family picker (6 curated options: system-ui, serif, monospace + 3 Google Fonts loaded on demand)
- Font size slider

---

## Template Gallery

A modal with 16 built-in presets. Each preset is a partial `DesignConfig` (style + art fields only; content is preserved from the current editor state). Applying a template merges style config, triggers re-render and re-validation.

Preset categories: Minimal (4), Corporate (4), Playful (4), Dark/Neon (4).

Each preset tile shows a thumbnail (pre-rendered PNG at 128×128 with a placeholder URL encoded).

---

## Undo / Redo

- History stack: array of `DesignConfig` snapshots, max depth 50
- Push on every confirmed user action (after 400 ms debounce on text inputs; immediately on discrete changes like shape picks)
- Keyboard: `Cmd/Ctrl+Z` undo, `Cmd/Ctrl+Shift+Z` redo
- UI: Undo/Redo buttons in the toolbar (disabled when at stack boundaries)
- Immer used for immutable state updates inside Zustand; history implemented as `past[]`, `present`, `future[]`

---

## Export

All exports operate on the current canvas state. Export is blocked if scannability state is `invalid`.

| Format | Implementation | Notes |
|---|---|---|
| PNG | `canvas.toBlob('image/png')` | Resolution = outputSize px (default 512, user can change to 256/512/1024/2048) |
| SVG | Reconstruct from module matrix | Raster elements (background image, logo) embedded as base64 `<image>`. Not all SVG renderers support all blend modes |
| PDF | `pdf-lib`: embed PNG into A4 at center, target 300 DPI | User picks print size (2cm / 5cm / 10cm); px dimensions calculated from size + DPI |
| Clipboard | `navigator.clipboard.write([new ClipboardItem({'image/png': blob})])` | Falls back to copy-link UX if clipboard API denied |

Export modal lets user set output resolution before exporting PNG/PDF.

---

## Save / Load (.qrd)

### Save
- "Save design" button in toolbar
- Serializes current `DesignConfig` to JSON
- Triggers browser download of `design-{timestamp}.qrd`
- Images stored as base64 data URIs inside the JSON (background image capped at 2 MB in base64; larger images are rejected at import time)

### Load
- Drag-and-drop `.qrd` file onto the app, or "Open design" file picker
- Validate `version` field; show error for unknown versions
- Merge loaded config into store, push to undo history, re-render

---

## Layout & Responsive Design

### Desktop (≥ 1024 px)
```
┌──────────┬──────────────────────┬──────────┐
│          │                      │          │
│  Content │     QR Preview       │  Style   │
│  Panel   │   (live, centered)   │  Panels  │
│          │                      │  (tabs)  │
│          │  [Scannable ✓]       │          │
│          │                      │          │
└──────────┴──────────────────────┴──────────┘
         [Undo][Redo]  [Templates]  [Export▾] [Save]
```

### Mobile (< 1024 px)
```
┌──────────────────────┐
│  QR Preview (top)    │
│  [Scannable ✓]       │
├──────────────────────┤
│ [Content][Style][Art]│  ← tab bar
│  active panel below  │
└──────────────────────┘
[Undo][Redo]  [Export▾] [Save]
```

Touch targets: minimum 44×44 px. All sliders use `input[type=range]` styled for thumb size. Color pickers use native `input[type=color]` on mobile (no third-party picker).

---

## Edge Cases & Constraints

| Scenario | Handling |
|---|---|
| Encoded string exceeds QR data capacity | Show character count with hard cap based on EC level and content type. Warn at 90%, block at 100% |
| Background image is very dark / light | Offer auto-contrast suggestion: invert module color if bg luminance > 0.7 |
| jsQR decode returns correct string but different encoding | Accept as valid (URL normalization, vCard formatting can shift bytes) — compare URL-decoded values |
| SVG export with blend modes | Add a warning: "SVG blend modes may not render correctly in all viewers. PNG recommended for reliable output" |
| Logo size > 30% | Reject at input: "Logo must be ≤ 30% of QR size to maintain scannability" |
| .qrd file with base64 images > 2 MB | Reject with: "Design file contains images that are too large. Re-upload images manually." |
| Clipboard API permission denied | Fall back to `<a download>` PNG link with copy instruction |
| WiFi SSID/password contains special characters | Escape `;`, `,`, `"`, `\` with `\` prefix per WiFi QR spec |
| vCard with non-ASCII names | Declare `CHARSET=UTF-8` on affected fields per RFC 2426 §5.8.1 |
| Very short content (e.g. "hi") | QR matrix is tiny; modules may be few pixels each at 512px; outputSize auto-scales to max 2048 for short content if user doesn't change it |

---

## File Structure

```
src/
  components/
    editor/
      ContentPanel.tsx       # Mode tabs + content forms
      forms/
        UrlForm.tsx
        WifiForm.tsx
        VCardForm.tsx
        ContactLinkForm.tsx  # email / sms / geo
      StylePanel.tsx         # Module shapes, colors
      ArtPanel.tsx           # Background image
      LogoPanel.tsx          # Center logo
      FramePanel.tsx         # Frame + text
    preview/
      QRPreview.tsx          # Canvas element + overlay
      ScanIndicator.tsx      # Valid/invalid badge
    export/
      ExportModal.tsx
    templates/
      TemplateGallery.tsx
      presets.ts             # 16 built-in preset definitions
    shared/
      ColorPicker.tsx
      Slider.tsx
      ImageDropzone.tsx
  lib/
    qr-renderer.ts           # Canvas rendering engine
    qr-validator.ts          # jsQR decode + comparison
    content-formatters.ts    # String encoders per content type
    export/
      png.ts
      svg.ts
      pdf.ts
      clipboard.ts
    file-io.ts               # .qrd save/load + validation
  store/
    design-store.ts          # Zustand store, undo/redo middleware
  types/
    design.ts                # DesignConfig interface + defaults
  App.tsx
  main.tsx
```

---

## Out of Scope (v1)

- Server-side rendering or generation
- User accounts / cloud sync
- Analytics / scan tracking
- Animated QR codes (GIF/APNG)
- Batch generation (multiple QRs from CSV)
- QR code reading/scanning mode
