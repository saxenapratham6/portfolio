# Pratham Saxena, personal site

A one-page portfolio. Plain HTML, CSS and a little JavaScript, so there is nothing to install and no build step.

## Files

- `index.html` holds all the page content. Edit text here.
- `styles.css` holds colors, fonts and layout. The main colors are at the top.
- `main.js` runs the small extras: the Ctrl/Cmd+K jump menu, copy email, the active section in the side nav and the local clock. The contact links live in `index.html`.
- `favicon.svg`, `404.html`, `vercel.json` are the icon, the not-found page and Vercel settings.

## Preview locally

Open `index.html` in a browser, or run `npx serve .` in this folder.

## Deploy on Vercel

Option A, through GitHub (gives you auto-deploys on every push):
1. Create a new repository on GitHub and push this folder to it.
2. On vercel.com, choose Add New, then Project, and import the repository.
3. Framework preset: Other. Leave build command and output directory empty. Deploy.

Option B, from the command line:
1. `npm i -g vercel`
2. In this folder, run `vercel` and follow the prompts, then `vercel --prod`.

To use your own domain, open the project on Vercel, go to Settings, then Domains, and add it.
