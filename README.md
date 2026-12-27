# UV Consortium website

React and Vite website with GSAP scroll reveals, custom architectural imagery, product search, category filters and a live Supabase website manager.

## Run

```sh
npm install
npm run dev
```

Build for hosting with `npm run build`. Deploy the contents of `dist/` to GitHub Pages. The build uses the `/UV-Consortium-Solutions-/` GitHub Pages base path and clean History API URLs. It emits HTML entry points for `/products`, `/about`, `/contact` and `/admin`, so direct visits and refreshes work. Legacy hash links automatically upgrade to the equivalent clean URL. Set `VITE_BASE_PATH=/` when building for a custom domain at its root.

## Enquiries

Product enquiry buttons open the contact page with the selected product, space type and quotation message prefilled. When Supabase is connected, enquiries are saved to the private CMS inbox. If the connection is not configured, the form prepares a WhatsApp message instead. Contact details are editable in Site settings. Email notifications are not configured.

## Product catalogue

The catalogue was organized from the product photographs supplied in chat. It includes epoxy floor paint, coloured sand flooring, resin washed stone/quartz carpet, floor epoxy resin, primers, the Floorpoxy system, countertop epoxy, powder/liquid pigments, and casting resin/project kits. Search, filters, accessible product dialogs and individual product enquiry links are included. The contact form also includes a product selector.

Twelve studio product images were regenerated with the individual original photographs as references. The restorations retain the source manufacturer branding, label designs, packaging colours, cap pairings and product families. Assets are optimized JPEGs under `public/images/restored-products` (approximately 2.1 MB total). Generated fine print and QR codes cannot be guaranteed identical to the source and must not replace manufacturer instructions.

Product dialogs show the prepared studio images. Floorpoxy and pigment dialogs include variant selectors. Original catalogue files remain unchanged under `public/images/originals` as source assets. Confirm technical specifications, stock, colour availability and pricing when quoting. Architectural inspiration is not presented as completed UV Consortium projects.

The home hero, introductory architectural photograph, approach hero and three guiding-principle images are generated and stored locally. Other architectural images use external Unsplash URLs. Google Fonts requires internet access; system fonts are available as fallbacks. The logo is based on the supplied company artwork.

Motion respects `prefers-reduced-motion`.

Cards use a small spring-like hover lift and scale with soft shadows. Keyboard focus receives the same treatment, touch devices get press feedback, and reduced-motion preferences disable movement. The individual CSS transforms compose with existing GSAP scroll reveals. Light content sections share transparent custom architectural artwork, subtle mineral-inspired texture and blue line accents; the decorative layers do not capture clicks.

## Live website manager

Open `/admin` and sign in using the administrator account. Products, categories, page drafts, publishing, file uploads, media, enquiries, settings and password changes are supported. The configured Supabase project contains the existing 9-product catalogue and 4 core pages. Only its public publishable key is included in `public/cms-config.json`. See [CMS-SETUP.md](CMS-SETUP.md) for operation and setup details. Never commit management tokens, service keys or passwords.

## Publish to GitHub Pages

The target repository is `FuturifyDesigns/UV-Consortium-Solutions-`.

From PowerShell in this project folder:

```powershell
gh auth login --hostname github.com --git-protocol https --web --scopes workflow
gh auth switch --hostname github.com --user FuturifyDesigns
powershell -NoProfile -ExecutionPolicy Bypass -File .\publish.ps1
```

Sign in as FuturifyDesigns. The script verifies the active account, clones the existing repository into a new folder under `work`, copies only the website files, commits them and pushes `main`. It preserves remote history and uses no force push.

In repository Settings > Pages, set the deployment source to GitHub Actions. The included `.github/workflows/deploy.yml` builds the React site and deploys `dist` after pushes to `main`.

Expected published URL after a successful deployment: https://futurifydesigns.github.io/UV-Consortium-Solutions-/

The floating WhatsApp control uses the WhatsApp glyph from Simple Icons. The navigation has no WhatsApp button. The footer includes a visible Futurify Designs credit. The introduction pairs its text with a separate, full-contrast architectural image.

Responsive layouts use shorter, content-sized heroes and tighter section spacing. Phones have a swipeable featured range, two-column product catalogue, stacked enquiry fields with 16px inputs, compact approach cards and viewport-safe product dialogs. The navigation opens below the header and closes on selection, Escape or an outside tap. Mobile CMS navigation stays in normal document flow.
