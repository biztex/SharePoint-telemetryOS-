# Microsoft SharePoint – TelemetryOS Application

A TelemetryOS app that displays SharePoint content on shared workplace screens. Operators provide a SharePoint URL; the app renders the page full-screen in an iframe and refreshes on a configurable interval. Intended for lobbies, hallways, break rooms, and team spaces.

## Features

- **SharePoint URL** – Any valid URL (custom domains supported). When empty, the render view is fully transparent so the playlist continues.
- **Refresh interval** – Configurable in minutes (5–1440). Page reloads on this interval via an offscreen iframe swap to avoid white flash.
- **UI Scale** – Slider (1–3) for viewport-relative scaling (corner placement, viewing distance, accessibility).
- **Graceful states** – No URL, loading, or iframe load failure: render nothing (fully transparent). No spinners or error messages on the display.
- **Memory-safe refresh** – New iframe is loaded offscreen; when it finishes loading, it is swapped into view and the old iframe is destroyed to prevent leaks during 24/7 operation.
- **Load timeout** – If the iframe does not load within ~20 seconds (e.g. X-Frame-Options blocking), the app fails silently and remains transparent.

## Installation

```bash
npm install
```

## Development

Start the TelemetryOS development harness (recommended):

```bash
npm run dev
```

Open **http://localhost:2026** in your browser. The harness provides the Render and Settings iframes and the query parameters the SDK expects. Test at different aspect ratios and confirm that Settings changes appear immediately in Render.

Optional: run Vite only (SDK store/sync may be limited):

```bash
npm run dev:direct
```

App is served at http://localhost:5173.

## Building for Production

```bash
npm run build
```

Output is in the `dist/` folder.

## Application Structure

```
src/
├── hooks/
│   └── store.ts          # Instance store: sharePointUrl, refreshInterval, ui-scale
├── views/
│   ├── Render.tsx        # Iframe container; offscreen load + swap; transparent when no URL/loading/error
│   ├── Render.css        # Title-safe padding, frame styling
│   ├── Settings.tsx      # APP SETTINGS: SharePoint link, refresh interval, UI scale (advanced)
│   └── Settings.css      # Settings layout and styling
├── App.tsx               # Router: /render, /settings
└── index.tsx             # Entry point, SDK configure('SharePoint')
```

## Configuration (Settings)

All configuration is done in the app’s Settings view in TelemetryOS Studio (or in the dev harness):

| Setting | Description |
|--------|-------------|
| **SharePoint link*** | Full URL to the SharePoint page to display. Required for content to show. |
| **Refresh interval (minutes)** | How often to reload the page (5–1440). Invalid or out-of-range values are clamped; non-numeric input falls back to 15. |
| **UI Scale** (Advanced) | Scale multiplier (1–3) for rem-based layout. |

Changes propagate to running devices immediately.

## Technical Details

- **Store:** `createUseInstanceStoreState` for `sharePointUrl`, `refreshInterval`, and `ui-scale` ([Store Hooks](https://docs.telemetryos.com/docs/store-hooks)).
- **Scaling:** `useUiScaleToSetRem(uiScale)` in Render ([UI Scale Hooks](https://docs.telemetryos.com/docs/ui-scale-hooks)).
- **Iframe behavior:** Single visible iframe; refresh creates a new iframe offscreen, swaps it in on `load`, then removes the old one. Load timeout (~20 s) treats the load as failed (transparent).
- **Screen states:** Loading, error, and empty (no URL) all render nothing (fully transparent), per TelemetryOS developer standards.

## Limitations

- **Network required** – Content is rendered by Microsoft’s servers; there is no offline fallback.
- **Embedding** – If the page sets `X-Frame-Options: DENY` or restricts `frame-ancestors`, the iframe will not load; the app remains transparent.
- **Authentication** – If the page requires Microsoft sign-in, that form appears inside the iframe; operators must use URLs that are accessible (e.g. publicly shared or pre-authenticated).

## License

Proprietary – Built for TelemetryOS Platform

## Version

0.1.0
