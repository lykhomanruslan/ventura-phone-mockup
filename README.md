# Ventura

**Pitch-native startup discovery.**

Ventura helps founders present their startups through structured short-form pitch videos, while investors discover and evaluate relevant startups faster.

[Visit the website](https://venturadiscovery.xyz) · [Contact](mailto:ruslan.lykhoman@venturadiscovery.xyz)

> **Status:** MVP in development. This repository contains Ventura’s public landing page and an interactive, frontend-only product demonstration. Demo profiles, startup details, messages, and metrics are sample content, not claims about real customers, investors, or traction.

## Screenshots

Actual captures of the running website, not design mockups. Videos are paused during capture for a readable still image.

### Desktop landing page

![Ventura landing page with startup discovery headline, interactive phone demo, and founder information](docs/screenshots/landing-desktop.png)

### Mobile landing page and product demo

<table>
  <tr>
    <th>Mobile landing page</th>
    <th>Pitch video feed</th>
    <th>Investor profile</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/landing-mobile.png" alt="Ventura landing page at a 390-pixel mobile viewport" width="260" /></td>
    <td><img src="docs/screenshots/product-demo.png" alt="Phone demo showing a founder pitch, tags, actions, and pitch deck button" width="260" /></td>
    <td><img src="docs/screenshots/investor-profile.png" alt="Investor profile screen inside the interactive phone demo" width="260" /></td>
  </tr>
</table>

### Technology and contact

![Ventura technology section describing planned cloud infrastructure, search, analytics, and AI matching](docs/screenshots/technology.png)

![Ventura contact section with the founder’s email address](docs/screenshots/contact.png)

## What Ventura is building

A short-form video platform built specifically for startup discovery. Founders present structured video pitches and pitch decks; investors browse, filter, save, and contact startups that match their investment interests.

The landing page explains the product, founder and investor use cases, planned technology, and how to contact the team. Its navigation stays on the website using section anchors. **View product demo** scrolls to the product explanation; the interactive phone is in the opening section. **Join waitlist** currently scrolls to Contact—it does not submit or store a signup.

## Explore the demonstration

The phone contains an interactive single-page experience:

- **Home:** vertical pitch-video feed with captions, hashtags, likes, comments, sharing, and pitch-deck access.
- **Discover:** startup exploration and a saved investment pipeline.
- **Search and filters:** startup/tag search and filters for stage, sector, region, and verified status.
- **Post:** a pitch-creation flow with video/deck selection, startup details, preview, and drafts.
- **Inbox:** sample conversations and locally stored replies/outreach.
- **Profile:** editable investor information, founder profiles, saved pitches, and private notes.
- **Pitch decks:** PDF viewing within the product experience.

These demonstrate the intended experience. Publishing a pitch or sending a message in the demo does not publish to a shared service or deliver a message to another person.

## Current implementation and limitations

- **Frontend only:** no connected application backend, shared database, or account authentication.
- **Browser-local persistence:** likes, saves, comments, profiles, notes, conversations, pitches, and drafts use `localStorage`. They are not synchronized between devices or users; clearing site storage resets them.
- **Media uploads are temporary:** selected video/PDF files use browser object URLs, not durable hosted uploads. Uploaded media may stop working after a reload even when its draft metadata remains.
- **Sample content:** the bundled videos, decks, profiles, and seeded metrics support the demo; they are not evidence of commercial adoption.
- **Planned capabilities:** cloud video storage/processing, production search, analytics, and AI-assisted startup matching are described as future work, not implemented services in this repository.

## Technology

| Area | Current stack |
| --- | --- |
| Interface | React 18 + TypeScript |
| Development and bundling | Vite 5 |
| Styling | Tailwind CSS 3 + custom CSS |
| UI primitives | shadcn/ui + Radix UI |
| Icons | Lucide React |
| Routing | React Router 6 |
| PDF rendering | react-pdf |
| Notifications | Sonner |
| Tests | Vitest + Testing Library + jsdom |

## Run locally

Install [Bun](https://bun.sh), then run these commands from the repository root:

```bash
bun install
bun run dev
```

Open **http://localhost:8080**. No API keys or application backend configuration are required for the existing demo.

### Available commands

```bash
bun run dev          # Start the development server
bun run build        # Create the production bundle in dist/
bun run preview      # Preview the production bundle locally
bun run test         # Run the existing Vitest tests
bun run test:watch   # Run tests in watch mode
bun run lint         # Run ESLint
```

The current automated test suite contains a starter test; it is not comprehensive product coverage.

## Project layout

```text
docs/screenshots/          Screenshots embedded in this README
public/                   Public static files
src/
  assets/                 Bundled demo videos, images, and PDF decks
  components/             Shared UI and PDF viewer
  hooks/                  Shared React hooks
  lib/                    Utilities
  pages/Index.tsx          Landing page and interactive phone demo
  pages/NotFound.tsx       Catch-all page
  test/                   Test setup and starter test
  App.tsx                 Providers and browser routing
  index.css               Global and landing-page styles
  main.tsx                Application entry point
index.html                HTML entry point and metadata
vite.config.ts            Vite configuration (development port 8080)
```

## Hosting and custom domain

The public website is **https://venturadiscovery.xyz**. Connecting GitHub sync is separate from publishing and does not change the custom domain or add a redirect.

For independent hosting, run `bun run build` and deploy the generated `dist/` directory to a static host. Configure SPA fallback to `index.html` for browser routing, and configure your domain through that host. Do not commit `dist/`, local environment files, or credentials to the repository.

## Contact and credits

Questions, partnerships, or investor access: **[ruslan.lykhoman@venturadiscovery.xyz](mailto:ruslan.lykhoman@venturadiscovery.xyz)**

Created by **Ruslan and Moksh**. Originally prepared as an MVP UI for an Ignite presentation.

© 2026 Ventura. All rights reserved. No open-source license is granted by this README.
