# Dr. Priya Bhardwaj — Academic Portfolio

A static website: plain HTML, CSS and JavaScript. No build step, no frameworks, no external requests.
All files sit side by side in this one folder (no sub-folders).

## Publish on GitHub Pages
1. Create a repository (for example `priya-bhardwaj` or `<username>.github.io`).
2. Upload **every file from this folder** to the repository root (drag and drop works on github.com).
3. Repository **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)` → Save**.
4. After a minute the site is live at `https://<username>.github.io/<repository>/`.

## Preview locally
Double-click `index.html`.

## What to edit
| What | Where |
|---|---|
| Text, experience, patents, etc. | `index.html` — each section starts with a banner comment |
| Colours | `style.css` → section 2 "Design tokens" |
| Social links, contact form, placeholder switch, map address | `script.js` → `SITE_CONFIG` at the top |
| Photo | replace `profile.jpg` (keep the name; portrait, roughly 4:5, at least 800 px wide looks best) |
| CV | replace `cv.pdf` (keep the name) |
| Gallery pictures | replace `gallery-1.svg … gallery-5.svg` with your photos (e.g. `gallery-1.jpg`) and update the filenames in the Gallery section of `index.html` |

## Placeholders
Anything marked **Placeholder** (dashed gold outline) is sample text, not fact. Fill it in, or set
`showPlaceholders: false` in `script.js` to hide all of it at once.

## Contact form
GitHub Pages has no server. By default the form opens the visitor's email app, addressed to you.
For direct delivery, make a free form at formspree.io and paste its URL into `formEndpoint` in `script.js`.

## Icons
Icons are Font Awesome Free, reduced to the glyphs this page uses (`fa-solid.woff2`, `fa-brands.woff2`). A new `fa-...` class will not show until its glyph is added to those files; for new icons use an emoji or inline SVG instead.

## Credits & licences
Fonts: Fraunces and Plus Jakarta Sans (SIL Open Font License). Icons: Font Awesome Free (icons CC BY 4.0, fonts SIL OFL 1.1).
