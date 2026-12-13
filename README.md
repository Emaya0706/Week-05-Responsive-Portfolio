# Emayabarathi Portfolio — Paper Journal Edition

A static personal portfolio deployed with Firebase Hosting. The visual system is intentionally based on a physical engineering notebook / software scrapbook: torn paper, editorial serif typography, handwritten annotations, taped photography, graph paper, code notes and restrained ink/gold accents.

## Current positioning

- Python Developer / Full-Stack Developer
- Hands-on Full-Stack Developer
- Data Science background
- Primary engineering stack: Python, Django, PostgreSQL, React, Next.js, TypeScript

## Structure

- `public/index.html` — semantic page content, project cards, inline SVG illustrations, journey and contact form.
- `public/style.css` — complete paper design system and responsive layouts.
- `public/main.js` — smooth scroll, section-aware navigation, paper-specific motion and the existing contact-form integration.
- `public/images/paper/` — lightweight reusable SVG texture/edge assets.
- `public/robots.txt` / `public/sitemap.xml` — Google discovery files for the current Firebase URL.
- `firebase.json` / `.firebaserc` — existing Firebase Hosting configuration retained.

## Reusable design primitives

The static site uses reusable CSS/component patterns instead of repeating one-off decorative rules:

- `.paper-section` — common section foundation
- `.paper-light`, `.paper-dark`, `.paper-navy`, `.paper-graph` — material surfaces
- `.torn-top` — reusable torn section edge
- `.tactile-paper` — paper lift/settle interaction
- `.paper-note` — torn note component
- `.paper-photo` — taped/paper-clipped photograph treatment
- `.project-paper-card` — selected-work card system
- `.ink-word` / `[data-ink]` — handwriting reveal hook
- `.parallax-layer` / `[data-depth]` — subtle collage depth hook
- `.section-print` — archival section labels
- `.paper-button` / `.paper-cta` — paper CTA treatments

## Motion system

GSAP + ScrollTrigger and Lenis are loaded from CDN with progressive fallbacks. If they fail to load, all content remains visible and functional.

Motion is deliberately limited by section:

- Hero: signature/arrow/chart drawing + layered pointer depth
- Work: photograph uncover + paper-card rise
- Story: taped photo settles into place
- Journey: SVG timeline draws as the page scrolls
- Stack: small technology stagger + blueprint flow
- Contact: paper note/CTA settle

`prefers-reduced-motion: reduce` disables parallax and nonessential movement.

## Projects shown

1. GMAHSA — Student Membership Platform — launched 2026
2. Inventory Intelligence Platform — in development
3. Airline Revenue Management — MSc dissertation
4. Aarman Photos — Photography Portfolio
5. Crestoz — Studio Website
6. XOKing — Multiplayer Tic-Tac-Toe

## Deployment

Current Firebase project/site configuration:

- Firebase project: `emayaportfolio`
- Hosting site: `emaya06`
- Public directory: `public`

Deploy with:

```bash
firebase deploy --only hosting:emaya06
```

Current canonical URL: `https://emayabarathi.com/`. If the domain changes in the future, update the canonical URL, Open Graph URL, Twitter URL, `robots.txt`, `sitemap.xml`, and structured-data URL together.

## Contact backend

The existing contact form still posts to:

`https://my-portfolio-backend-4v85.onrender.com/send_email`

## Responsive targets

The stylesheet contains deliberate desktop/tablet/mobile treatments for the requested range: 1440, 1280, 1024, 768, 430, 390, 375 and 320 pixels. Mouse parallax is disabled for touch layouts; the journey becomes a vertical line and the technical blueprint becomes a compact vertical diagram on mobile.

## Final recruiter-facing refinements
- Hero now highlights GitHub and LinkedIn next to a compact `E` paper stamp.
- Hero and Contact location copy now state: `Currently in London · Relocating to India` / `London, UK · Relocating to India`.
- Background portrait uses a dedicated optimized upper-body WebP/PNG crop to prevent the oversized/cut-off composition seen at intermediate widths.
- Contact CTA uses `Let's Connect` and opens the form in a focused paper-style modal instead of expanding inline.
- Contact phone is optional; if the Render mail service is unavailable, the form provides a direct-email fallback link.


## Contact delivery (fast path)

The portfolio contact popup now submits first through FormSubmit AJAX to `emayab08@gmail.com`, avoiding the cold-start delay of the old Render service. The existing Render endpoint remains as a fallback only.

**One-time activation:** after deploying, submit the form once yourself and approve the confirmation email sent by FormSubmit. After activation, recruiter/client messages are delivered directly to the inbox without leaving the portfolio page.

The form includes a honeypot spam field, disables the submit button while sending, shows live status, and keeps a direct-email fallback if both delivery routes are unavailable.

## EM favicon / search icon update
The new EM logo pack is wired into the site root for browser tabs, bookmarks, Apple touch icons, Android/PWA icons and Google-compatible favicon discovery.

Key files:
- `/favicon.ico`
- `/favicon-16x16.png`
- `/favicon-32x32.png`
- `/favicon-48x48.png`
- `/apple-touch-icon.png`
- `/android-chrome-192x192.png`
- `/android-chrome-512x512.png`
- `/site.webmanifest`

After deployment, Google may take time to refresh the favicon or search result appearance. Use Google Search Console URL Inspection for `https://emayabarathi.com/` and request indexing after important SEO or favicon changes.
