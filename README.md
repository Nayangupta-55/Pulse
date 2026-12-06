# Pulse: Next.js (Track A)

## Run
```bash
npm install
cp .env.example .env.local     # optional: add ANTHROPIC_API_KEY
npm run dev                    # http://localhost:3000
```

## P0: Production build
```bash
npm run build && npm start
```
Must finish with zero errors. `npm run lint` runs a strict TypeScript check.

## P1: Deploy to Vercel
1. `git init && git add . && git commit -m "pulse" && git push` to a GitHub repo.
2. vercel.com -> Add New Project -> import the repo (framework auto-detects Next.js).
3. Settings -> Environment Variables: add `ANTHROPIC_API_KEY` (and `AI_MODEL` if you want).
   Do NOT prefix with `NEXT_PUBLIC_`. It stays on the server (`app/api/suggest/route.ts`).
4. Deploy. Add variables first or Redeploy after adding them.

## P2: Lighthouse (90+)
Open the LIVE URL in an Incognito window -> DevTools -> Lighthouse -> Analyze page load (Mobile).
Already handled: no images or web fonts, system font stack, semantic landmarks, labelled inputs,
AA colour contrast, visible focus, lazy-loaded AI panel via `next/dynamic`.
If you add images later, use `next/image` with width/height and `priority` only on the hero image.
