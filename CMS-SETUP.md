# UV Consortium website manager

The React site supports live Supabase content at `/#/admin`. GitHub Pages serves the frontend. Supabase provides authentication, Postgres content, image storage and the private enquiry inbox. The existing project has already been provisioned with 9 products, 4 categories, 4 pages and the requested administrator account. Its public connection is configured; publish the website changes to expose the manager on GitHub Pages. Setup below is for reprovisioning or another project.

## Activate the backend

Run these commands from the website folder in PowerShell:

```powershell
npm install
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup-cms.ps1
npm run build
```

The setup prompts privately for your Supabase management token and admin password. It creates the namespaced `uv_` tables and image bucket, seeds the existing website when empty, creates `admin@uvconsortium.co.bw` with an administrator role, and writes only the public anon key to `public/cms-config.json`. Existing content and an existing account's password are preserved. No management token, service key or password is written into the source or build. Publish the changed project after setup.

The process-level PowerShell policy above applies only to this command; it does not change your computer's execution policy.

## What you can manage

- Products: add, edit, publish/unpublish, feature, reorder, categorise and delete; multiple uploaded images with descriptions.
- Categories: create, rename, reorder, delete. Removing a category preserves its products.
- Pages: edit all core page sections, text, backgrounds, cards, steps and FAQs; switch optional sections off; add custom pages and navigation links. Save private drafts and explicitly publish.
- Media: upload actual image files (JPG/PNG/WebP/GIF up to 6 MB), select from the library, edit metadata and delete unused files. Used media is protected by the manager.
- Enquiries: private inbox, search, status tracking, internal notes, CSV export and reply links.
- Settings: logo, brand copy, phone, WhatsApp, email, location and footer.
- Account: secure Supabase login, sign-out and password change. The password is not checked in browser source code.

Published content refreshes in open public tabs every 30 seconds and on focus. A newly opened page reads the latest published data. Live content edits need no Git push. Code or bundled-image changes still need a build and publish.

## Access and validation

Row-level security checks trusted `app_metadata.cms_role = admin`, assigned only by a server administrator. Public users can read published content and submit enquiries. They cannot read the inbox, drafts, audit log or media catalogue, or edit content and storage objects. The public image bucket serves files already published by an administrator. Draft image URLs are publicly accessible if known; do not upload confidential material to this bucket.

The client validates image signatures and size, while storage enforces MIME type and size. Products and enquiries detect stale updates; publishing detects live pages modified after a draft was started. Core pages cannot be deleted. All rich content is rendered as plain text rather than arbitrary HTML.

The inbox has no email notifications until an email provider is connected. It is available through the manager. For higher-volume public forms, add a server-side rate-limited/CAPTCHA-verified submission endpoint. Current submission uses Supabase RLS with constrained fields and a browser honeypot; a honeypot does not prevent automated API submissions.

Do not put a Supabase management token or service-role key in `public/cms-config.json`, any `VITE_` variable, a Git commit or a frontend bundle.
