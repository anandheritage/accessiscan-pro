# AccessiScan PRO

A multi-engine ADA/WCAG accessibility testing tool designed for QA teams. Enter any website URL, and the tool scans it using four industry-standard accessibility engines simultaneously, consolidates results with confidence scoring, and generates a detailed report with screenshots, plain-language explanations, and step-by-step fix instructions.

Built primarily for Shopify/ecommerce sites, but works on any public URL.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Backend Deep Dive](#backend-deep-dive)
- [Frontend Deep Dive](#frontend-deep-dive)
- [API Reference](#api-reference)
- [How the Scan Works](#how-the-scan-works)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [Key Design Decisions](#key-design-decisions)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                   FRONTEND (React)                  │
│         Vite + React 19 + Tailwind CSS v4           │
│                                                     │
│  HomePage ──> ScanProgress ──> ReportPage            │
│   (config)     (real-time)     (results + PDF)       │
└──────────────────┬──────────────────────────────────┘
                   │  HTTP (axios)
                   │  Proxy: /api → localhost:5001
                   ▼
┌─────────────────────────────────────────────────────┐
│                  BACKEND (Node.js)                   │
│              Express + Puppeteer                     │
│                                                     │
│  ┌─────────────────────────────────────────────┐    │
│  │           Scanning Pipeline                  │    │
│  │                                              │    │
│  │  1. Launch headless Chrome (Puppeteer)       │    │
│  │  2. Navigate to URL, take full screenshot    │    │
│  │  3. Run 4 engines in sequence:               │    │
│  │     ├── axe-core        (Deque Systems)      │    │
│  │     ├── Lighthouse      (Google)             │    │
│  │     ├── pa11y           (HTML_CodeSniffer)   │    │
│  │     └── Shopify Engine  (Custom checks)      │    │
│  │  4. Consolidate + deduplicate results        │    │
│  │  5. Assign confidence scores                 │    │
│  │  6. Enrich with plain-language messages      │    │
│  │  7. Capture element-level screenshots        │    │
│  │  8. Detect page sections + map violations    │    │
│  │  9. Store results in-memory                  │    │
│  └─────────────────────────────────────────────┘    │
│                                                     │
│  In-Memory Store (Map) ──> Scan results + reports    │
└─────────────────────────────────────────────────────┘
```

---

## Tech Stack

### Backend

| Technology | Version | Purpose |
|---|---|---|
| **Node.js** | 18+ | Runtime |
| **Express** | 4.21 | HTTP server & REST API |
| **Puppeteer** | 23.x | Headless Chrome for page loading, screenshots, DOM access |
| **@axe-core/puppeteer** | 4.10 | axe-core accessibility engine integration |
| **Lighthouse** | 12.4 | Google Lighthouse accessibility audits |
| **pa11y** | 8.0 | HTML_CodeSniffer (WCAG sniff rules) |
| **PDFKit** | 0.15 | PDF report generation with embedded images |
| **uuid** | 10.x | Unique scan IDs |
| **cors** | 2.8 | Cross-origin request handling |

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| **React** | 19.2 | UI framework |
| **Vite** | 7.3 | Build tool & dev server |
| **Tailwind CSS** | 4.1 | Utility-first styling |
| **React Router** | 7.13 | Client-side routing |
| **Axios** | 1.13 | HTTP client for API calls |
| **Recharts** | 3.7 | Charts & data visualization |
| **Lucide React** | 0.563 | Icon library |
| **React Hot Toast** | 2.6 | Toast notifications |

---

## Project Structure

```
accesibility/
│
├── backend/                          # Node.js + Express API server
│   ├── package.json
│   └── src/
│       ├── index.js                  # Express app entry point, CORS, routes
│       │
│       ├── routes/
│       │   ├── scan.js               # POST /api/scan — triggers scan
│       │   │                           GET /api/scan/:id/status — poll progress
│       │   └── report.js             # GET /api/report/:id — full JSON report
│       │                               GET /api/report/:id/pdf — PDF download
│       │
│       ├── services/
│       │   ├── engines/
│       │   │   ├── axeEngine.js      # axe-core integration via @axe-core/puppeteer
│       │   │   ├── lighthouseEngine.js # Google Lighthouse Node API
│       │   │   ├── pa11yEngine.js    # pa11y (HTML_CodeSniffer) integration
│       │   │   └── shopifyEngine.js  # 17+ custom Shopify/ecommerce checks
│       │   │
│       │   ├── consolidator.js       # Merges results, deduplicates, assigns confidence
│       │   ├── messageMapper.js      # Maps technical rule IDs → plain-language messages
│       │   ├── screenshotService.js  # Full-page + element-level annotated screenshots
│       │   ├── sectionDetector.js    # Detects page sections (Header, Footer, etc.)
│       │   └── pdfGenerator.js       # PDFKit-based report with images & severity
│       │
│       └── utils/
│           ├── wcagMapping.js        # WCAG 2.1 criteria database (principles, levels)
│           ├── elementMatcher.js     # CSS selector normalization & comparison
│           └── confidenceScorer.js   # Confidence scoring logic (Confirmed/Likely/Needs Review)
│
├── frontend/                         # React + Vite SPA
│   ├── package.json
│   ├── vite.config.js                # Vite config with Tailwind plugin + API proxy
│   ├── index.html                    # HTML entry with Google Fonts (Inter)
│   │
│   ├── public/
│   │   └── audio/                    # Pre-recorded narration audio (Edge TTS neural voice)
│   │       ├── step0.mp3             # "Configure Scan" narration
│   │       ├── step1.mp3             # "Engines Running" narration
│   │       ├── step2.mp3             # "Review Report" narration
│   │       └── step3.mp3             # "Fix & Rescan" narration
│   │
│   └── src/
│       ├── main.jsx                  # React DOM root
│       ├── App.jsx                   # Router setup (/ and /report/:scanId)
│       ├── index.css                 # Global styles, animations, glass effects
│       │
│       ├── pages/
│       │   ├── HomePage.jsx          # Scan configuration form + demo walkthrough
│       │   └── ReportPage.jsx        # Full report display + Quick Wins + PDF download
│       │
│       └── components/
│           ├── ScanProgress.jsx      # Real-time scan progress with engine steps
│           ├── GroupedViolationList.jsx # Violations grouped by Section/Severity/Confidence
│           ├── ViolationCard.jsx     # Single violation with screenshot, fix steps, code
│           ├── SummaryCards.jsx       # Issue count cards by severity
│           ├── ComplianceScore.jsx   # AA/AAA circular gauge scores
│           ├── ComplianceChart.jsx   # Bar/pie charts for issue breakdown
│           ├── ConfidenceBadge.jsx   # Confirmed/Likely/Needs Review badge
│           ├── EngineStatus.jsx      # Per-engine result cards
│           ├── DemoWalkthrough.jsx   # Interactive demo with audio narration
│           └── ViolationList.jsx     # Legacy flat violation list
│
└── README.md                         # This file
```

---

## Backend Deep Dive

### Entry Point (`src/index.js`)

Sets up Express with CORS, JSON body parsing, and an **in-memory `Map`** (`scanStore`) to hold scan results. No database — all state lives in memory and is lost on restart.

### Scan Flow (`src/routes/scan.js`)

The scan route handles the full lifecycle:

1. **`POST /api/scan`** — Accepts `{ url, scanMode, viewport, pages, maxPages }`. Creates a scan ID, returns immediately, and runs the scan asynchronously in the background.

2. **`GET /api/scan/:id/status`** — Returns current progress (0–100%), active engine name, and status message. The frontend polls this every 1–2 seconds.

3. **Browser launch** — Puppeteer launches headless Chrome with a fallback executable path resolver (handles sandboxed environments).

4. **Multi-page support** — In "full site" mode, the tool crawls `<a>` tags from the homepage to discover internal links, up to a configurable `maxPages` limit.

5. **Multi-viewport support** — Can scan as desktop (1440×900), mobile (375×812), or both. Sets appropriate viewport dimensions and user-agent strings.

6. **Engine execution** — For each page × viewport combination, runs all four engines sequentially:
   - **axe-core** → ARIA, form labels, keyboard traps (~90 rules)
   - **Lighthouse** → color contrast, document structure, meta tags (~35 audits)
   - **pa11y** → heading hierarchy, semantic HTML, AAA-level (~250 rules)
   - **Shopify Engine** → 17 custom Puppeteer-based checks for ecommerce patterns

7. **Post-processing** — After engines finish:
   - `consolidator.js` merges and deduplicates violations across engines
   - `messageMapper.js` enriches each violation with plain-language explanations
   - `screenshotService.js` captures annotated element screenshots (red border, label badge, dimmed backdrop)
   - `sectionDetector.js` identifies page sections and maps violations to them

### Engines (`src/services/engines/`)

#### `axeEngine.js`
Uses `@axe-core/puppeteer` to run axe-core directly in the browser context. Normalizes results into the unified violation format with engine tag, rule ID, severity, element selector, and HTML snippet.

#### `lighthouseEngine.js`
Uses the Lighthouse Node API with the `accessibility` category. Connects via Chrome DevTools Protocol using the browser's debugging port. Extracts failed audits and maps Lighthouse scores.

#### `pa11yEngine.js`
Runs pa11y (which wraps HTML_CodeSniffer) against the URL. This engine is the strictest and catches many AAA-level issues that other engines miss. Maps pa11y type codes (1/2/3) to severity levels.

#### `shopifyEngine.js`
Custom Puppeteer-based checks specifically for Shopify/ecommerce patterns:
- Missing alt text on product images
- Inaccessible add-to-cart buttons
- Missing form labels
- Empty links and buttons
- Missing document language
- Low-contrast text detection
- Heading hierarchy issues (multiple H1s, skipped levels, fake headings)
- Missing landmark regions
- Missing skip-to-content links
- Inaccessible tables
- Non-semantic list structures

### Consolidation (`src/services/consolidator.js`)

The core deduplication logic:

1. **Normalize** — Every violation from every engine is converted to a unified format.
2. **Group** — Violations are grouped by matching criteria:
   - Same WCAG criterion + same/similar CSS selector
   - Same rule ID + same/similar selector
   - Same element + overlapping keywords in messages
3. **Merge** — Each group becomes a single unified violation with:
   - `detectedBy` array listing which engines found it
   - `confidence` score (Confirmed if 2+ engines, Likely if critical/serious from 1 engine, Needs Review otherwise)
   - Merged severity (takes the highest)
4. **Sort** — Confirmed issues first, then by severity.

### Confidence Scoring (`src/utils/confidenceScorer.js`)

| Condition | Confidence Level |
|---|---|
| Detected by 2+ engines | **Confirmed** |
| Single engine, severity is critical or serious | **Likely** |
| Single engine, lower severity | **Needs Review** |

### Plain Language Mapping (`src/services/messageMapper.js`)

Maps technical rule IDs (e.g., `image-alt`, `color-contrast`) to user-friendly objects containing:
- `title` — Short, plain English title
- `whatIsWrong` — Non-technical description of the problem
- `whyItMatters` — Impact explanation
- `howToFix` — Step-by-step instructions (numbered steps)
- `estimatedEffort` — Time estimate (e.g., "2 minutes", "15 minutes")
- `affectedUsers` — Who is impacted (blind users, keyboard users, etc.)
- `beforeAfter` — Code examples showing broken vs. fixed HTML

### Section Detection (`src/services/sectionDetector.js`)

Identifies visual page sections through three strategies:

1. **HTML landmarks** — `<header>`, `<nav>`, `<main>`, `<footer>`, `<aside>`, ARIA roles
2. **Shopify patterns** — `<section>` tags, `data-section-type` attributes, `.shopify-section` classes
3. **Large content divs** — `div` elements with meaningful IDs/classes spanning 60%+ of viewport width

Each section gets a human-readable name (derived from aria-labels, headings, or class/ID pattern matching against ~30 ecommerce patterns like "hero", "product-grid", "newsletter", etc.).

Violations are then mapped to sections by checking DOM containment — each violation's element is tested to see which section contains it.

### Screenshot Service (`src/services/screenshotService.js`)

Two types of screenshots:

1. **Full-page screenshot** — JPEG of the entire page.
2. **Element-level annotated screenshot** — For each violation:
   - Scrolls the element into view
   - Injects a visual overlay: dimmed backdrop, bright cutout around the element, red border with corner markers, labeled badge with issue title
   - Captures a cropped region around the element
   - Removes the overlay
   - Returns base64-encoded JPEG

### PDF Generator (`src/services/pdfGenerator.js`)

Uses PDFKit to create multi-page PDF reports:

- **Page 1**: Title, verdict banner, compliance scores, issue summary, engines used
- **Page 2**: Severity breakdown with colored bars, WCAG level/principle analysis
- **Page 3**: Full-page screenshot
- **Findings pages**: Section-based grouping with section screenshots, then each violation with severity badge, element screenshot, fix instructions
- **Final page**: Explanation of severity levels, confidence levels, and methodology

---

## Frontend Deep Dive

### Routing (`App.jsx`)

| Route | Component | Purpose |
|---|---|---|
| `/` | `HomePage` | Scan configuration & launch |
| `/report/:scanId` | `ReportPage` | Full report display |

### Home Page (`pages/HomePage.jsx`)

The landing page with:
- **Scan type selector** — Single Page or Full Website
- **Viewport selector** — Desktop, Mobile, or Both
- **URL input** — With validation
- **Start Scan button** — Calls `POST /api/scan`, then shows `ScanProgress`
- **Interactive Demo** — `DemoWalkthrough` component with pre-recorded neural TTS audio narration (Microsoft Edge AriaNeural voice)
- **Feature cards** and trust badges

### Scan Progress (`components/ScanProgress.jsx`)

Polls `GET /api/scan/:id/status` every 1.5 seconds. Displays:
- Animated progress bar (0–100%)
- Current engine name and status message
- Step indicators showing completed/active/pending engines
- Auto-redirects to `/report/:scanId` when status is `completed`

### Report Page (`pages/ReportPage.jsx`)

The main results page with these sections:

1. **Verdict Banner** — Color-coded (green/amber/red) based on score and critical count
2. **Compliance Scores** — AA and AAA circular gauges (`ComplianceScore`)
3. **Summary Cards** — Issue counts by severity (`SummaryCards`)
4. **Quick Wins** — Expandable cards for easy-fix issues with full details (screenshot, section name, severity, fix steps, before/after code)
5. **Visual Analysis** — Bar and pie charts (`ComplianceChart`)
6. **Engine Results** — Per-engine stats (`EngineStatus`)
7. **Detailed Findings** — All issues with three grouping modes (`GroupedViolationList`):
   - **By Section** (default) — Grouped by page section with section screenshots
   - **By Severity** — Critical → Major → Minor → Best Practice
   - **By Confidence** — Confirmed → Likely → Needs Review
8. **Page Screenshot** — Full-page capture
9. **Next Steps** — Recommended fix order

### Violation Card (`components/ViolationCard.jsx`)

Each violation is an expandable card showing:
- Severity badge (color-coded)
- Confidence badge
- Screenshot with zoom modal
- What's Wrong (red card)
- Who's Affected (amber card with user-type icons)
- Why It Matters
- How to Fix (numbered steps with timeline UI)
- Before/After code examples (dark theme)
- WCAG standard reference
- Engine detection info
- Technical details (collapsible)

### Interactive Demo (`components/DemoWalkthrough.jsx`)

A 4-step animated walkthrough:
1. Configure Scan — shows form interaction animation
2. Engines Running — shows engine progress simulation
3. Review Report — shows mock report cards appearing
4. Fix & Rescan — shows score improvement animation

Uses pre-recorded MP3 files generated with Microsoft Edge's `en-US-AriaNeural` voice (via the `edge-tts` Python package) for natural-sounding narration.

---

## API Reference

### `POST /api/scan`

Start a new accessibility scan.

**Request body:**
```json
{
  "url": "https://example.com",
  "scanMode": "single",
  "viewport": "desktop",
  "pages": [],
  "maxPages": 10
}
```

| Field | Type | Default | Description |
|---|---|---|---|
| `url` | string | required | Full URL to scan (must include protocol) |
| `scanMode` | string | `"single"` | `"single"` for one page, `"full"` for multi-page crawl |
| `viewport` | string | `"desktop"` | `"desktop"`, `"mobile"`, or `"both"` |
| `pages` | string[] | `[]` | Additional URLs to include in full-site scan |
| `maxPages` | number | `10` | Maximum pages to scan in full-site mode |

**Response:**
```json
{
  "scanId": "uuid-string",
  "status": "running"
}
```

### `GET /api/scan/:id/status`

Poll scan progress.

**Response:**
```json
{
  "id": "uuid",
  "url": "https://example.com",
  "status": "running",
  "progress": 45,
  "currentEngine": "Lighthouse",
  "message": "Running Lighthouse (Desktop)..."
}
```

Status values: `running` | `completed` | `error`

### `GET /api/report/:id`

Get the full scan report as JSON.

**Response:** Full report object containing `violations[]`, `sections[]`, `summary`, `screenshot`, etc.

### `GET /api/report/:id/pdf`

Download the report as a PDF file.

**Response:** Binary PDF stream with `Content-Disposition: attachment`.

### `GET /api/health`

Health check endpoint.

---

## How the Scan Works

```
User clicks "Start Scan"
        │
        ▼
POST /api/scan { url, scanMode, viewport }
        │
        ├──► Returns scanId immediately
        │
        └──► Background async pipeline:
              │
              ▼
        Launch Puppeteer (headless Chrome)
              │
              ▼
        Navigate to URL, wait for network idle
              │
              ▼
        Take full-page screenshot
              │
              ▼
        ┌─────────────────────────────────┐
        │  Run Engine 1: axe-core         │  → ARIA, forms, keyboard
        │  Run Engine 2: Lighthouse       │  → contrast, structure
        │  Run Engine 3: pa11y            │  → headings, semantic HTML
        │  Run Engine 4: Shopify Custom   │  → ecommerce-specific
        └─────────────────────────────────┘
              │
              ▼
        Consolidate & Deduplicate
        (group matching violations across engines)
              │
              ▼
        Assign Confidence Scores
        (Confirmed / Likely / Needs Review)
              │
              ▼
        Enrich with Plain Language
        (map rule IDs to user-friendly messages)
              │
              ▼
        Capture Element Screenshots
        (annotated crops for top 30 violations)
              │
              ▼
        Detect Page Sections
        (Header, Nav, Hero, Product Grid, Footer…)
              │
              ▼
        Map Violations → Sections
        (DOM containment check)
              │
              ▼
        Store in scanStore Map
              │
              ▼
        status = "completed" (progress = 100%)
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+
- **npm** 9+
- **Google Chrome** (Puppeteer downloads its own, but system Chrome is used as fallback)

### Installation

```bash
# Clone the repo
git clone <repo-url>
cd accesibility

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Running

```bash
# Terminal 1 — Start the backend (port 5001)
cd backend
npm start

# Terminal 2 — Start the frontend dev server (port 3000)
cd frontend
npm run dev
```

Open http://localhost:3000 in your browser.

### Building for Production

```bash
cd frontend
npm run build    # outputs to frontend/dist/
npm run preview  # preview the production build
```

---

## Configuration

### Backend

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5001` | Express server port |

### Frontend

| File | Setting | Description |
|---|---|---|
| `vite.config.js` | `server.port` | Dev server port (default: 3000) |
| `vite.config.js` | `server.proxy` | API proxy target (default: http://localhost:5001) |

### Viewport Presets

| Viewport | Width | Height | Mobile UA |
|---|---|---|---|
| Desktop | 1440 | 900 | No |
| Mobile | 375 | 812 | Yes (iPhone) |

---

## Key Design Decisions

### Why four engines instead of one?
No single accessibility engine catches everything. axe-core excels at ARIA and form issues, Lighthouse catches contrast and structure problems, pa11y/HTML_CodeSniffer is the strictest on heading hierarchy and AAA rules, and our custom Shopify engine catches ecommerce-specific patterns. By running all four and cross-referencing results, we achieve higher accuracy and can assign confidence levels.

### Why in-memory storage?
Simplicity. This tool is designed for interactive use by QA teams — scan a URL, review results, download PDF. Persisting results to a database would add complexity without significant benefit for the target use case. Results naturally expire when the server restarts.

### Why section-based grouping?
Non-technical team members don't think in terms of "WCAG 1.1.1" or "aria-label violations." They think in terms of "the Header has a problem" or "the Product Grid needs fixing." Grouping by visual page section with screenshots makes the report immediately actionable for anyone.

### Why pre-recorded audio instead of browser TTS?
Browser `SpeechSynthesis` voices sound robotic and vary wildly across platforms. Pre-recorded audio using Microsoft Edge's `en-US-AriaNeural` neural voice provides a consistent, natural-sounding experience across all browsers and devices.

### Why Puppeteer instead of Playwright?
axe-core's official Node integration (`@axe-core/puppeteer`) and Lighthouse both use Puppeteer/Chrome DevTools Protocol natively. Using Puppeteer keeps the stack unified — one browser instance serves all four engines.
