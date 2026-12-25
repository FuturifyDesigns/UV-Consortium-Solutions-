# UV Consortium website

React and Vite website with GSAP scroll reveals, responsive layouts, product search and category filters, product detail dialogs and WhatsApp enquiries.

## Run

```sh
npm install
npm run dev
```

Build for hosting with `npm run build`. Deploy the contents of `dist/` to GitHub Pages. Relative asset paths and hash navigation support deployment under `/UV-Consortium-Solutions-/` without a server rewrite.

## Enquiries

All WhatsApp links use **+267 74 978 644**. The contact form prepares a message and opens WhatsApp; the visitor sends it there. No customer data is stored by the site. An email service can be integrated when the destination is supplied.

## Product catalogue

The catalogue was organized from the product photographs supplied in chat. It includes epoxy floor paint, coloured sand flooring, resin washed stone/quartz carpet, floor epoxy resin, primers, the Floorpoxy system, countertop epoxy, powder/liquid pigments, and casting resin/project kits. Search, filters, accessible product dialogs and individual product enquiry links are included. The contact form also includes a product selector.

Twelve studio product images were regenerated with the individual original photographs as references. The restorations retain the source manufacturer branding, label designs, packaging colours, cap pairings and product families. Assets are optimized JPEGs under `public/images/restored-products` (approximately 2.1 MB total). Generated fine print and QR codes cannot be guaranteed identical to the source and must not replace manufacturer instructions.

Every product dialog provides Studio view and Original photo buttons. Original catalogue files remain unchanged under `public/images/originals`, with SVG viewports cropping out screenshot borders. Floorpoxy and pigment dialogs also include variant selectors. Confirm technical specifications, stock, colour availability and pricing when quoting. Architectural inspiration is not presented as completed UV Consortium projects.

The homepage architectural image is generated and stored locally. Other architectural images use external Unsplash URLs; these require internet access. Each page hero and each CTA has a separate image URL. Google Fonts also requires internet access; system fonts are available as fallbacks. The logo is based on the supplied company artwork.

Motion respects `prefers-reduced-motion`.

## Publish to GitHub Pages

The target repository is `FuturifyDesigns/UV-Consortium-Solutions-`.

From PowerShell in this project folder:

```powershell
gh auth login --hostname github.com --git-protocol https --web --scopes workflow
gh auth switch --hostname github.com --user FuturifyDesigns
.\publish.ps1
```

Sign in as FuturifyDesigns. The script verifies the active account, clones the existing repository into a new folder under `work`, copies only the website files, commits them and pushes `main`. It preserves remote history and uses no force push.

In repository Settings > Pages, set the deployment source to GitHub Actions. The included `.github/workflows/deploy.yml` builds the React site and deploys `dist` after pushes to `main`.

Expected published URL after a successful deployment: https://futurifydesigns.github.io/UV-Consortium-Solutions-/
