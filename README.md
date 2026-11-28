# Portfolio · Dang Pham Xuan Loc

Personal portfolio of **Dang Pham Xuan Loc**, a .NET backend developer in Ho Chi Minh City working on
Clean Architecture and Domain-Driven Design for a container-terminal billing platform.

**Live site: <https://portfolio-locdang637.vercel.app>**

The site is plain HTML, CSS and JavaScript with no framework and no build step, deployed as a static site on
[Vercel](https://vercel.com).

> 🇻🇳 Hướng dẫn nhanh bằng tiếng Việt: xem mục [Tiếng Việt](#tiếng-việt) ở cuối file.

---

## Contents

- [Design](#design)
- [Features](#features)
- [Project structure](#project-structure)
- [Run locally](#run-locally)
- [Deploy to Vercel](#deploy-to-vercel)
- [Configuration](#configuration)
- [Editing the site](#editing-the-site)
- [Accessibility and performance](#accessibility-and-performance)
- [Tiếng Việt](#tiếng-việt)

## Design

The page is styled like a **container-terminal yard**: steel-grey paper, ink text and a single signal-yellow
marking colour, with hazard stripes as accents. The hero shows the developer as a *charge decision* receipt,
the same kind of result the billing platform produces for a fee.

| | |
|---|---|
| Fonts | Archivo (display), IBM Plex Sans (body), IBM Plex Mono (data) from Google Fonts |
| Themes | Light and dark, following the system setting, with a manual toggle that is remembered |
| Layout | Responsive from 320 px phones to wide desktops, no horizontal scrolling |

## Features

**Content**

- Hero with a short summary, links to GitHub and a copy-to-clipboard email button
- Case study: container-terminal billing platform (current work at TCIS)
- Project: container depot management (ASP.NET Core 8 + Angular)
- Skills, education and spoken languages
- Contact section, plus a themed `404` page ("Slot is empty")

**Motion and interaction**

- Hero text rises in on load; the yard grid behind it lights up around the cursor
- The receipt prints line by line like a receipt printer, then the **OPEN TO WORK** stamp lands.
  On phones it starts only once the receipt scrolls into view
- Gentle 3D tilt on the receipt and a cursor spotlight on cards (mouse and trackpad only)
- Sticky, blurred top bar that underlines the section you are reading
- Hazard-stripe scroll progress bar and a back-to-top button
- Sections and cards fade in as they scroll into view
- Theme switch with a circular reveal (View Transitions API, with a plain fallback)
- Animated hazard stripe above the contact section

Every animation respects **`prefers-reduced-motion`**, and the page is complete and readable with
JavaScript turned off.

## Project structure

```
.
├── public/                    # The only folder Vercel publishes
│   ├── index.html             # Page content
│   ├── 404.html               # Served automatically by Vercel for unknown URLs
│   ├── robots.txt
│   └── assets/
│       ├── css/style.css      # Design tokens, layout, effects
│       ├── js/theme.js        # Runs in <head>: restores the theme, flags JS and motion support
│       ├── js/main.js         # Effects and interaction (deferred)
│       └── favicon.svg
├── vercel.json                # Output directory, clean URLs, security headers
├── package.json               # Helper scripts: dev, deploy:preview, deploy
├── .gitignore
└── README.md
```

Because only `public/` is published, project files such as this README and `package.json` are never served.

## Run locally

Requirements: [Node.js](https://nodejs.org) 18 or newer (only for the helper scripts).

```bash
npm run dev
```

Then open <http://localhost:3000>. You can also open `public/index.html` directly in a browser.

> The local server does not apply the headers from `vercel.json`, so Content-Security-Policy problems only show
> up on a Vercel deployment. See [Editing the site](#editing-the-site).

## Deploy to Vercel

### Option A: Import from GitHub (recommended)

1. Go to <https://vercel.com/new> and sign in with GitHub.
2. **Import** the `LocDangSE/Portfolio` repository.
3. Leave every setting as it is. `vercel.json` already sets the framework to *Other*, no build or install
   command, and `public` as the output directory.
4. Click **Deploy**.

After that, every push to `main` deploys to production, and every pull request or other branch gets its own
preview URL.

### Option B: Vercel CLI

```bash
npm run deploy:preview   # preview deployment
npm run deploy           # production deployment
```

The first run asks you to log in and link the folder to a Vercel project. Accept the defaults.

### Custom domain

In the Vercel dashboard: **Project → Settings → Domains → Add**, then create the DNS records Vercel shows you.
HTTPS certificates are issued automatically.

## Configuration

### `vercel.json`

| Setting | Value | Why |
|---|---|---|
| `framework`, `buildCommand`, `installCommand` | `null` | Static site, nothing to build or install |
| `outputDirectory` | `public` | Publish only the site, not the repository files |
| `cleanUrls` | `true` | `/404` instead of `/404.html` |
| `trailingSlash` | `false` | One canonical URL per page |
| `headers` | see below | Security hardening for every response |

Security headers sent with every response:

| Header | Value |
|---|---|
| `Content-Security-Policy` | Only scripts and styles from this site; styles and fonts from Google Fonts; no framing |
| `X-Frame-Options` | `DENY` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | Camera, microphone and geolocation disabled |

Caching uses Vercel's defaults: files are cached at the edge and revalidated after each deployment, so changes
show up immediately without renaming files.

### `package.json` scripts

| Script | What it does |
|---|---|
| `npm run dev` | Serves `public/` on port 3000 with [`serve`](https://www.npmjs.com/package/serve) |
| `npm run deploy:preview` | Creates a Vercel preview deployment |
| `npm run deploy` | Deploys to production |

There are no dependencies to install; the scripts fetch their tools with `npx`.

## Editing the site

- **Content** lives in `public/index.html`. Update the "Updated November 2026" line in the footer when you
  change it.
- **Styles** go in `public/assets/css/style.css`. Colours are CSS variables on `:root`, with dark values in
  the `prefers-color-scheme: dark` block and `[data-theme="dark"]`; change both together.
- **Behaviour** goes in `public/assets/js/main.js`.
- **No inline code.** Do not use `style="…"` attributes, inline `<script>` blocks or `onclick=` handlers. The
  Content-Security-Policy blocks them on Vercel even though they work locally. Add a class or put the code in
  `main.js`.
- **Adding third-party scripts** (Vercel Analytics, Speed Insights and so on) needs their domain in the CSP. For
  Vercel Analytics, add `https://va.vercel-scripts.com` to `script-src` and `connect-src` in `vercel.json`.
- The **Vercel Toolbar** on preview deployments is blocked by the CSP. This does not affect the site.

### Link previews (Open Graph image)

The canonical URL and `og:url` already point to `https://portfolio-locdang637.vercel.app/`; update both in
`index.html` if the domain changes. To get an image in link previews, add a 1200 × 630 PNG at
`public/assets/og.png`, add this tag to the `<head>` of `index.html`:

```html
<meta property="og:image" content="https://portfolio-locdang637.vercel.app/assets/og.png">
```

and change `twitter:card` to `summary_large_image`.

## Accessibility and performance

- Semantic landmarks, a skip link, visible focus outlines and labelled icon buttons
- Theme is applied before first paint, so there is no flash of the wrong colours
- All motion is disabled under `prefers-reduced-motion: reduce`
- Pointer effects only run on devices with a fine pointer
- No framework and no bundle: one stylesheet, two small scripts and web fonts with `display=swap`

---

## Tiếng Việt

**Chạy thử trên máy**

```bash
npm run dev
```

Mở <http://localhost:3000>.

**Deploy lần đầu**

1. Vào <https://vercel.com/new>, đăng nhập bằng GitHub.
2. Chọn **Import** repo `LocDangSE/Portfolio`.
3. Giữ nguyên mọi cài đặt (đã có sẵn trong `vercel.json`) rồi bấm **Deploy**.

Từ đó, mỗi lần push lên `main` Vercel sẽ tự deploy bản production; nhánh khác và pull request sẽ có link preview riêng.

**Khi sửa trang**

- Nội dung ở `public/index.html`, giao diện ở `public/assets/css/style.css`, hiệu ứng ở `public/assets/js/main.js`.
- Không viết `style="…"`, `<script>` hay `onclick=` trực tiếp trong HTML: CSP trên Vercel sẽ chặn chúng
  (chạy ở máy vẫn thấy bình thường).
- Gắn tên miền riêng: **Project → Settings → Domains**.
