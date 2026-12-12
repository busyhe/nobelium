<img src="https://cdn.statically.io/gh/craigary/nobelium/main/Nobelium-Logo.svg" width="50" height="50">

# Nobelium

A static blog build on top of Notion and Nextjs, deployed on [Vercel](https://vercel.com?utm_source=Craigary&utm_campaign=oss).

## Photography UI

This fork ports the local Photoyoshi gallery motion and interaction to React while keeping Notion as the content source.

- The home page samples Notion tag collections in a five-row, infinitely looping photo wall. It includes the letter/cover opening sequence, inertial wheel and touch scrolling, category hover highlights, the original WebGL distortion shaders, and the Grid/Full morph with a dark backdrop.
- Select a photo to open that post's photo gallery at `/[slug]`, or select a collection title to browse its tag index. Use the thumbnail rail, wheel, or arrow keys to change photos; click the main photo to zoom, and press Escape to zoom out or close. The story title is a label with no article link. The former `?view=article` option no longer switches to an article view.
- `/search` provides the searchable index; `/tag/[tag]`, `/page/[page]`, and existing post URLs remain available. Search matches titles, summaries, and tags without truncating results to 20 items.
- Standalone Notion `Page` entries, such as About, retain the paper-and-ink content layout, with a cover, Notion content, keyboard-accessible table of contents, and existing comments.
- `blog.config.js` controls the author wordmark, `profileLink`, and appearance. The archive and standalone pages support light, dark, and automatic themes; the immersive gallery follows the reference’s light-grid / dark-full presentation. Missing or failed covers use a text placeholder.
- The gallery uses a system sans-serif stack; archive and standalone page fonts use bundled IBM Plex Sans / Source Serif files and system CJK fallbacks. Reduced motion skips the splash and morphing. Photos remain usable if WebGL is unavailable or its context is lost.
- Motion implementation and source parameters are documented in `docs/photoyoshi-motion.md`.

Run `pnpm dev` for local development. Run `pnpm lint` and `pnpm test` for the offline quality checks (also required by the Quality workflow). `pnpm build` creates a production build, generates a complete sitemap and runs `pnpm check:build` to enforce HTML/CSS/detail-data budgets and sitemap coverage. Content rendering and static generation require access to the configured Notion database.

The build wrapper shares one content-index snapshot between two static-generation workers and deletes it afterwards. Runtime caches remain in memory with a 60-second TTL (`NOTION_CACHE_TTL_MS`) and bounded block entries; concurrent requests share pending loads, and failed loads can be retried. Build the site through `pnpm build` so the sitemap receives the matching content snapshot. Published fallback routes are included even when they are not prerendered. Newly published URLs enter the sitemap on the next build.

The default category for untagged stories uses `/tag/~journal`; a real Notion tag named `Journal` remains independent. The old `/tag/Journal` redirects when only the default category exists. Search state uses `?q=...`, and viewer links use one-based `?photo=...` indices. Browser storage is optional: blocked storage falls back to normal navigation. Returning to the gallery restores its mode and position and skips the splash.

The build budgets are 120 gallery frames, 200 KiB home HTML, 64 KiB initial home CSS, and 128 KiB per photography detail JSON. The search page has a 250 KiB raw and 25 KiB gzip budget for up to 73 stories, with 3 KiB raw and 300 bytes gzip per additional story. Build checks also verify the search card count and reject duplicate image preloads. The existing analytics configuration can receive Web Vitals through Next's `reportWebVitals`; no additional analytics service is enabled. Runtime acceptance checks are documented in `docs/optimization-validation.md`.

Notion integration uses `notion-client`, `notion-utils`, and `react-notion-x` 8.0.8. API requests go to `https://app.notion.com/api/v3`, replacing the legacy `www.notion.so` endpoint that returned Cloudflare 403 responses. The image allowlist includes `app.notion.com` for the updated image proxy. Local previews use the same live Notion adapters as production, without sample posts or fallback fixtures. Keep `NOTION_PAGE_ID` in `.env.local`; a public database does not need an access token.

Search filters the full local index while you type. It waits for IME composition to finish and coalesces URL updates over 220 ms. Opening a result immediately keeps the search term for Back navigation. **Copy link** in the viewer shares the visible photo even during a pending URL update. If clipboard access is unavailable, the viewer selects the link for manual copying.

Pages and the sitemap share a publication cutoff during each build. The first status and type control inclusion. Runtime regeneration uses the current time. The browser receives only public presentation settings and the enabled provider's fields. If you use Gitalk, set `comment.gitalkConfig.proxy` to your own OAuth exchange endpoint and keep the client secret there. The default configuration leaves comments disabled.

Notion covers request the displayed width through `/api/notion-image`. This route preserves same-origin WebGL textures and allows 45 seconds for upstream transfers, avoiding Next's seven-second optimizer timeout on large photos. It accepts only public Notion image paths and Notion CDN redirects, sends no authentication, limits image size, and returns cacheable image responses. The proxy cancels the upstream request when a visitor disconnects and checks the 20 MiB limit even when the upstream sends no length. Cards, grid photos and thumbnails each use five responsive widths. Larger images and adjacent-slide prefetch share the same width candidates. Other image providers still use Next's optimizer.

<p>
  <a aria-label="GitHub commit activity" href="https://github.com/craigary/nobelium/commits/main" title="GitHub commit activity">
    <img src="https://img.shields.io/github/commit-activity/m/craigary/nobelium?style=for-the-badge">
  </a>
  <a aria-label="GitHub contributors" href="https://github.com/craigary/nobelium/graphs/contributors" title="GitHub contributors">
    <img src="https://img.shields.io/github/contributors/craigary/nobelium?color=orange&style=for-the-badge">
  </a>
  <a aria-label="Build status" href="#" title="Build status">
    <img src="https://img.shields.io/github/deployments/craigary/nobelium/Preview?logo=Vercel&style=for-the-badge">
  </a>
  <a aria-label="Powered by Vercel" href="https://vercel.com?utm_source=Craigary&utm_campaign=oss" title="Powered by Vercel">
    <img src="https://www.datocms-assets.com/31049/1618983297-powered-by-vercel.svg" height="28">
  </a>
</p>

Demo: [https://nobelium.vercel.app/](https://nobelium.vercel.app/)

<details><summary>Screenshot</summary>
<img src="https://github.com/craigary/nobelium/blob/main/desktop.png?raw=true">
</details>

## Highlights ✨

**🚀 &nbsp;Fast and responsive**

- Fast page render and responsive design
- Fast static generation with efficient compiler

**🤖 &nbsp;Deploy instantly**

- Deploy on Vercel in minutes
- Incremental regeneration and no need to redeploy after update the content in notion

**🚙 &nbsp;Fully functional**

- Comments, full width page, quick search and tag filter
- RSS, analytics, web vital... and much more

**🎨 &nbsp;Easy for customization**

- Rich config options, support English & Chinese interface
- Built with Tailwind CSS, easy for customization

**🕸 &nbsp;Pretty URLs and SEO friendly**

## Quick Start

- Star this repo 😉
- Duplicate [this Notion template](https://craigary.notion.site/866916e3b939468b9b6f1d47dce99f9c), and share it to the public
- [Fork](https://github.com/craigary/nobelium/fork) this project
- Customize `blog.config.js`
- _(Optional)_ Replace `favicon.svg`, and `favicon.ico` in `/public` folder with your own
- Deploy on [Vercel](https://vercel.com), set following environment variables：
  - `NOTION_PAGE_ID` (Required): The ID of the Notion page you previously shared to the web, usually has 32 digits after your workspace address
  - `NOTION_ACCESS_TOKEN` (Optional, not recommended): If you decide not to share your database, you can use token to let Nobelium grab data from Notion database. You can find it in your browser cookies called `token_v2`
    - Keep in mind Notion token is only valid for 180 days, make sure to update manually in vercel dashboard, we probably switch to Official API to resolve this issue in the future. Also, images in Notion database will not properly rendered
- **That's it!** Easy-peasy?

<details><summary>Wait for a sec, what is Page ID？</summary>
  <img src="https://github.com/craigary/nobelium/blob/main/pageid.png?raw=true">
</details>

## Play With Docker

Unofficial, thanks to [@Vaayne](https://github.com/craigary/nobelium/pull/157)'s work!

### Build Docker image yourself
```
# set env
export NOTION_PAGE_ID=xxx # your NOTION_PAGE_ID
export IMAGE=nobelium:latest

# build with docker
docker build -t ${IMAGE} --build-arg NOTION_PAGE_ID .

# run with docker
docker run -d --name nobelium -p 3000:3000 -e NOTION_PAGE_ID=${NOTION_PAGE_ID} nobelium:latest
```

## Roadmap

Check out our roadmap [here](https://craigary.notion.site/Public-Roadmap-89d184e51653445ab5b347e4efac079e)

- [x] Better SEO
- [x] Dark mode
- [x] Open Graph support
- [x] Switch to react-notion-x
- [x] Sitemap
- [ ] ...

## Technical details

- **Generation**: Next.js and Incremental Static Regeneration
- **Page render**: [react-notion-x](https://github.com/NotionX/react-notion-x)
- **Style**: Tailwind CSS and `@tailwindcss/jit` compiler
- **Comments**: Gitalk, Cusdis and more

## FAQ

<details>
  <summary>How can I change my avatar?</summary>
  Nobelium fetches avatars from <a href="https://gravatar.com">Gravatar</a>. You need to set your avatar there with <strong>the same email address</strong> that you defined in <code>blog.config.js</code>.
</details>
<details>
  <summary>My posts disappear after I set up grouping in Notion database!</summary>
  Nobelium currently doesn’t support Notion database grouping. If you really want to manage your posts by groups, you can create views with filters instead.
</details>

## Special Thanks

<table><tr align="left">
  <td align="center"><a href="https://notion.so/cnotion" title="Notion CN Community"><img src="https://avatars.githubusercontent.com/u/4792552" width="64px;"alt="Notion CN Community"/></a><br/><a href="https://notion.so/cnotion" title="Notion CN Community">Notion CN Community</a></td>
  <td align="center"><a href="https://twitter.com/SilentDepthCN" title="SilentDepth"><img src="https://avatars.githubusercontent.com/u/7194254" width="64px;" alt="yokinist"/></a><br/><a href="https://twitter.com/SilentDepthCN" title="SilentDepth">SilentDepth</a></td>
  <td align="center"><a href="https://leerob.io/" title="Lee Robinson"><img src="https://avatars.githubusercontent.com/u/9113740" width="64px;" alt="Reynard"/></a><br/><a href="https://leerob.io" title="Lee Robinson">Lee Robinson</a></td>
  <td align="center"><a href="https://spencerwoo.com/" title="Spencer Woo"><img src="https://avatars.githubusercontent.com/u/32114380" width="64px;" alt="Niin"/></a><br/><a href="https://spencerwoo.com" title="Spencer Woo">Spencer Woo</a></td>
</tr></table>

## Contributors

<table><tr align="left">
  <td align="center"><a href="https://github.com/craigary"><img src="https://avatars.githubusercontent.com/u/10571717" width="64px;"alt="Craig Hart"/><br/><sub><b>Craig Hart</b></sub></a><br/><a href="https://github.com/craigary/nobelium/commits?author=craigary" title="Owner" >🎫 🔧 🎨 🐛</a></td>
  <td align="center"><a href="https://github.com/yokinist"><img src="https://avatars.githubusercontent.com/u/19779874" width="64px;" alt="yokinist"/><br/><sub><b>yokinist</b></sub></a><br/><a href="https://github.com/craigary/nobelium/commits?author=yokinist" title="yokinist" >🔧 🐛</a></td>
  <td align="center"><a href="https://github.com/reycn"><img src="https://avatars.githubusercontent.com/u/11225092" width="64px;" alt="Reynard"/><br/><sub><b>Reynard</b></sub></a><br/><a href="https://github.com/craigary/nobelium/commits?author=reycn" title="Reynard" > 🎨 🐛</a></td>
  <td align="center"><a href="https://github.com/Niinjoy"><img src="https://avatars.githubusercontent.com/u/39721307" width="64px;" alt="Niin"/><br/><sub><b>Niin</b></sub></a><br/><a href="https://github.com/craigary/nobelium/commits?author=Niinjoy" title="Niin" >🔧 🐛</a></td>
  <td align="center"><a href="https://github.com/ruter"><img src="https://avatars.githubusercontent.com/u/8568876" width="64px;" alt="Ruter"/><br/><sub><b>Ruter</b></sub></a><br/><a href="https://github.com/craigary/nobelium/commits?author=ruter" title="Ruter" >🔧 🐛</a></td>
</tr></table>

## License

The MIT License.
