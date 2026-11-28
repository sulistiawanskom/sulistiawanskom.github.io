# Sulistiawan Full Stack Portfolio

Portfolio website and project showcase for Sulistiawan, S.Kom. The site is a static React application bundled with esbuild and published separately from its optional Node.js backend.

## Features

- Responsive portfolio pages, project case studies, and selected-work gallery.
- English/Indonesian language toggle, with English as the default.
- ATS-friendly CV downloads in English and Indonesian, with Senior Full Stack Developer and CTO / Operations Manager profiles. The selected site language controls the CV language; each CV separates Selected Work from More Work and lists project sites and repositories.
- Colorful import-export company profile preview built progressively from React code in a continuous loop, with a cargo-ship illustration and trade-service visuals.
- React, REST API, and SQL samples shown as an overlapping code layer above the live preview; the divider starts centered to reveal half of each layer.
- Recognition milestones shown as a chronological horizontal timeline and a detail list.
- Career timeline and detailed work history for Wawancellcomp and Markaz Yatim.
- Static frontend build suitable for GitHub Pages.
- Server-only Cloudinary module for image uploads and optimized delivery URLs.
- Minimal backend health endpoint at `GET /api/health`.

The Cloudinary module is a foundation for future project features. It does not add a public upload endpoint or a browser upload screen. Those should be implemented with the target project's authentication, authorization, file limits, and deployment configuration.

## Technology

- React 19 and Framer Motion
- esbuild
- Node.js built-in HTTP server
- Cloudinary Node.js SDK

## Structure

```text
src/
  app.jsx
  data/                         Portfolio content
server/
  index.js                      Local backend health endpoint
  features/cloudinary/
    cloudinary.js               Server-side Cloudinary helpers
scripts/
  build.mjs                     Static frontend build
  dev.mjs                       Static frontend development server
  check.mjs                     Portfolio data checks
  cloudinary.test.mjs           Cloudinary helper tests
Asset/
  dist/                         Generated frontend assets
  documents/                    CV PDFs and their print-ready HTML sources
```

Cloudinary code lives under `server/`, not the browser bundle. Never import the server module from `src/` or expose `CLOUDINARY_API_SECRET` to frontend code.

## Requirements

- Node.js 22.9 or newer (the backend dev script uses Node's `--env-file-if-exists` option).
- npm.
- Cloudinary credentials for real uploads. Automated tests use dummy credentials and do not contact Cloudinary.

## Setup

```powershell
npm install
Copy-Item .env.example .env
```

Set these values in `.env` using the Cloudinary dashboard:

```dotenv
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
PORT=8787
HOST=127.0.0.1
```

Keep `.env` private. It is ignored by Git. Do not paste the API secret into frontend code, browser storage, public repositories, or client-side environment variables.

## Run locally

Start the static portfolio:

```powershell
npm run dev
```

Start the backend in a second terminal:

```powershell
npm run dev:api
```

The frontend is served at `http://localhost:4173`; the backend health endpoint is `http://127.0.0.1:8787/api/health`. Its response reports whether all Cloudinary environment variables are present, without returning their values.

## Use the Cloudinary module

Server-side services can import the reusable helpers:

```js
import {
  getImageDeliveryUrl,
  uploadImage,
} from './features/cloudinary/cloudinary.js';

const uploaded = await uploadImage('./uploads/school-logo.png', {
  folder: 'school-project',
});

const imageUrl = getImageDeliveryUrl(uploaded.public_id, {
  width: 800,
  crop: 'limit',
});
```

`uploadImage` accepts a local path, data URI, or trusted remote image URL. Validate and authorize any source supplied by users; do not make an unrestricted upload route that accepts arbitrary URLs. Cloudinary errors are allowed to propagate to the calling service so it can return an appropriate response.

## Build and checks

```powershell
npm run build
npm run check
npm run test:cloudinary
```

## Deployment

GitHub Pages serves the static frontend only; it cannot run this Node.js backend. Deploy `server/` to a Node.js host separately, configure the three Cloudinary credentials as private environment variables on that host, and point future frontend API calls to the deployed backend origin. A public upload workflow should only be added together with its authentication, authorization, upload limits, and allowed-origin policy.

The portfolio's custom domain is `sulistiawan.web.id`. The root `CNAME` file configures the GitHub Pages custom domain. At the domain provider, point the apex (`@`) to GitHub Pages with A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`; then select this domain under the repository's GitHub Pages settings. DNS propagation is required before the custom domain becomes available.
