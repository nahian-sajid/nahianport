# project353

Portfolio site for Nahian Sajid built with Next.js.

## Run locally
```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Where things are
- `src/content/projects.ts`: every project. Add one here and it shows up in the list, and gets its own page if it has a `slug`.
- `src/content/site.ts`: about, experience, tools and contact links.
- `src/app/hero/portrait.ts`: the dot portrait. `scripts/portrait/dots.py` makes `public/hero/nahian.bin` from a photo. `node scripts/hero-check.mjs` checks it (needs Node 24).
