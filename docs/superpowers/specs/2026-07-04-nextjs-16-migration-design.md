# Next.js 16 Migration Design

**Goal:** Convert the current vinext/Vite starter residue into a standard Next.js 16 App Router project while preserving the Meka Asia landing page behavior and visuals.

**Approved target:** Standard Next.js app using `next dev`, `next build`, and `next start`.

## Current State

- `app/` already uses the Next.js App Router shape: `layout.tsx`, `page.tsx`, `globals.css`, and client components.
- `package.json` depends on `next@16.2.6`, `react@19.2.6`, and `react-dom@19.2.6`, but scripts still run `vinext`.
- `npm run build` currently fails because `vinext` is not available on PATH.
- Vite/Cloudflare/vinext starter files remain: `vite.config.ts`, `worker/index.ts`, `build/sites-vite-plugin.ts`, `.openai/hosting.json`, `dist/`, and unused D1/Drizzle stubs.
- The app itself is a public marketing site with static assets, a client testimonial carousel, and a client WhatsApp floating action.

## Target Architecture

Use plain Next.js 16 App Router with no Cloudflare Worker adapter. Keep the `app/` directory at the project root to minimize churn. Keep Tailwind CSS 4 via `@tailwindcss/postcss` and the existing global stylesheet.

The project should build with the native Next.js compiler and runtime only:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint"
  }
}
```

## File Responsibilities

- `package.json`: Next scripts, runtime dependencies, dev dependencies, package name.
- `package-lock.json`: regenerated dependency graph after removing vinext/Vite/Cloudflare packages.
- `next.config.ts`: minimal Next config; no adapter output.
- `tsconfig.json`: keep Next-compatible TypeScript settings and `@/*` alias.
- `eslint.config.mjs`: keep Next core web vitals + TypeScript config.
- `postcss.config.mjs`: keep Tailwind 4 PostCSS plugin.
- `app/layout.tsx`: metadata, fonts, root HTML/body.
- `app/page.tsx`: server-rendered landing page content and static data.
- `app/TestimonialCarousel.tsx`: client carousel behavior.
- `app/FloatingAction.tsx`: client scroll/WhatsApp behavior.
- `app/chatgpt-auth.ts`: remove unless still referenced; it is platform-specific and unused by the landing page.
- `db/`, `drizzle.config.ts`: remove unless referenced; current schema is intentionally empty and no app route imports DB.
- `vite.config.ts`, `worker/`, `build/`, `.openai/`, `dist/`: remove; they are vinext/Cloudflare starter glue, not part of standard Next.js.

## Migration Steps

1. Update package scripts from vinext to Next.js.
2. Remove vinext/Vite/Cloudflare Worker dependencies and unused Drizzle/D1 dependencies if no references remain.
3. Delete obsolete starter files and generated output.
4. Keep App Router files and Tailwind config.
5. Run `npm install` to refresh `package-lock.json`.
6. Run `npm run lint`; fix only migration-related lint failures.
7. Run `npm run build`; fix build failures.

## Behavioral Requirements

- Landing page routes at `/`.
- Hero, profile, portfolio, testimonial, contact, FAQ, and footer sections remain visible.
- Static assets under `public/` keep their existing public URLs.
- WhatsApp links preserve current phone number and encoded messages.
- Testimonial carousel remains client-side and interactive.
- Floating WhatsApp action remains client-side and hides near page bottom.
- No Cloudflare Worker, D1, R2, or vinext behavior remains in the standard target.

## Risks and Fixes

- Raw `<img>` usage may trigger Next ESLint warnings. Prefer `next/image` for raster images where dimensions or `fill` are clear; keep plain `<img>` for SVG/logos only when simpler and lint-compliant.
- Removing `app/chatgpt-auth.ts` is safe only if no references exist. Verify with search first.
- Removing DB files is safe only if no references exist. Verify with search first.
- `dist/` is generated output; delete from the working tree if present.
- No git repository is present in this workspace, so design/spec commits are unavailable here.

## Verification

Run these commands after implementation:

```bash
npm install
npm run lint
npm run build
```

Expected results:

- `npm install` completes and updates `package-lock.json`.
- `npm run lint` exits 0.
- `npm run build` exits 0 using `next build`, not `vinext build`.
