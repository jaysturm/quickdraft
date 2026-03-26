# QuickDraft — AI Email Drafting Chrome Extension

## Architecture Overview

This is a monorepo with two components:

- `extension/` — Chrome Extension (Manifest V3)
- `web/` — Next.js 14 backend + landing page

## Extension (`extension/`)

**Stack:** Vanilla JS, Chrome APIs (Manifest V3)

**Flow:**
1. User highlights text → right-clicks → "✍️ Draft Email with QuickDraft"
2. `background.js` (service worker) captures selected text, messages `content.js` for page context
3. `content.js` extracts title, URL, meta description, nearby text, detects page type (LinkedIn, article, etc.)
4. `background.js` calls `https://api.getquickdraft.com/api/draft`
5. Response stored in `chrome.storage.local` as `currentDraft`
6. `popup.js` polls storage and renders the draft

**Files:**
- `manifest.json` — MV3 config, permissions: contextMenus, storage, activeTab
- `background.js` — Service worker, context menu, API calls
- `content.js` — Page context extraction
- `popup.html/js` — Draft display UI (380px wide, dark slate + amber)
- `options.html/js` — User profile settings (name, email, company, default tone)
- `icons/` — 16/48/128px PNGs

**DO NOT change host_permissions** — must include `https://api.getquickdraft.com/*`

## Web App (`web/`)

**Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Prisma, PostgreSQL (Neon), NextAuth v4, Stripe

**Key Routes:**
- `POST /api/draft` — Generate email draft (calls Anthropic directly via fetch, NOT SDK)
- `POST /api/auth/register` — Create account
- `GET /api/usage` — Current month usage
- `POST /api/webhooks/stripe` — Stripe subscription events

**Model Selection:**
- Free users → `claude-haiku-4-5-20251001`
- Pro/Team users → `claude-sonnet-4-6`

**Free Tier:** 20 drafts/month (tracked in `Usage` table by userId + month)

**API calls to Anthropic:** Use direct `fetch` to `https://api.anthropic.com/v1/messages` — NOT the Anthropic SDK (avoids Vercel serverless cold start issues).

**Deployment:** Vercel (git push → auto-deploy). Production URL: `https://api.getquickdraft.com`

**DO NOT use the Anthropic SDK** in the web app — always use direct fetch.

## Database Schema (Prisma)

```
User    — id, email, passwordHash, name, company, defaultTone, plan, stripeCustomerId, stripeSubscriptionId
Draft   — id, userId, pageUrl, pageTitle, selectedText, generatedDraft, subject, tone
Usage   — id, userId, month ("2026-03"), draftCount | unique[userId, month]
```

## Environment Variables

See `web/.env.example`. Required:
- `DATABASE_URL` — Neon PostgreSQL connection string
- `ANTHROPIC_API_KEY` — Anthropic API key
- `NEXTAUTH_SECRET` — Random secret for JWT signing
- `NEXTAUTH_URL` — App URL (http://localhost:3000 for dev)
- `STRIPE_SECRET_KEY` — Stripe secret key
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — Stripe publishable key
- `STRIPE_WEBHOOK_SECRET` — From Stripe webhook dashboard

## Brand

- Background: `slate-900` (#0f172a)
- Accents: `amber-500` (#f59e0b)
- Text: `slate-100` / `slate-400`
- Consistent with DistinguishedJay portfolio

## Stripe Products

- **QuickDraft Pro** — $12/month or $99/year
- **QuickDraft Team** — $9/user/month

## Setup

```bash
# Web app
cd web
npm install
npx prisma generate
npx prisma db push  # requires DATABASE_URL to be set
npm run dev

# Extension
# Load extension/ as unpacked in chrome://extensions
```
