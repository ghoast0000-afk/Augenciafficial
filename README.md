# AUGENCIA

React 19, TypeScript, Vite, Tailwind, GSAP/ScrollTrigger, Lenis, Three.js camera math and a WebGL 2 renderer. The document remains native HTML; canvas is decorative.

## Run and publish

Use Node 20.19+ or Node 22.12+. Run `npm ci`, then `npm run dev`. Use `npx tsc --noEmit` for strict type checks.

- `npm run build` makes the workspace's standard single-document SPA. Hosts using that build must serve `index.html` as the fallback for client routes.
- `node scripts/prerender.mjs` is the production build. It writes `dist/` with all 44 pages, page-specific metadata, cacheable shared assets, deferred WebGL code, `404.html` and `sitemap.xml`. It replaces any previous `dist/` output. Run `npm run preview` to inspect it.
- `netlify.toml` selects the production command. Serve from the domain root. The canonical URL is `https://augencia.com/`.

## Project enquiries

The existing `contact` form name and field names are declared in `index.html`. Enable form detection in the Netlify project, deploy and verify that the `contact` form and its notifications are configured. The browser looks for the registration field that Netlify inserts at deploy time. On other hosts, visitors can send a completed brief via a prefilled email or WhatsApp message. The page only shows a receipt if the registered form endpoint acknowledges the POST. No messages are sent by the build.

Before launch, confirm notification recipients with the studio and send one authorized test brief. Review the new website privacy and terms notices in `src/Details.tsx` with the business. The original footer had labels rather than published legal pages.

## Content and assets

- The logo, icon, locally hosted brand typefaces, founder portraits and motion artwork come from AUGENCIA. The three-dimensional monogram, lighting plates and concept artwork are new.
- `src/content/services.json` contains the original 22 service scopes. `src/content/studio.ts` adds the requested ecommerce and performance marketing overview pages, groups the gallery, and holds the contact details and outcomes.
- Client names, quotations and reported figures are sourced from `https://augencia.com/testimonials/`. The three project illustrations are labeled concept visuals, not client deliverables. The chart normalizes each reported change against a baseline of 100. It does not interpolate a historical series.
- `src/content/articles.json` and `notes.json` contain the six live journal entries and their shared closing notes. The original sitemap supplied working URLs for two broken links on the original journal index.
- `src/meta.ts` supplies the export route inventory. When adding a new page, include it there and in `src/Details.tsx`.

## Motion

`src/navigation.ts` synchronizes native scroll, smooth desktop wheels and keyboard anchors. `src/motion.ts` coordinates text, cursor and reveals. `src/scene/` contains the prism mesh, shader, atmospheric layers and morphing line studies. Rendering pauses off screen. Touch and constrained devices use a lighter projection; reduced motion uses still graphics and interactive manual stage selection. Audio starts muted and is synthesized locally after a gesture. There are no analytics scripts or tracking cookies.