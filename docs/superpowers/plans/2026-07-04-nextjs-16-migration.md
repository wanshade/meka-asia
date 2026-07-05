# Next.js 16 Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert the current vinext/Vite starter into a standard Next.js 16 App Router project that builds with `next build`.

**Architecture:** Keep the existing root `app/` directory and public assets. Remove vinext/Vite/Cloudflare Worker/Drizzle starter residue that is unused by the landing page. Use native Next.js scripts and dependency graph.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, ESLint 9.

## Global Constraints

- Approved target: Standard Next.js app using `next dev`, `next build`, and `next start`.
- Preserve the Meka Asia landing page route `/`, content, assets, WhatsApp links, carousel behavior, and floating action behavior.
- Remove Cloudflare Worker, D1, R2, Vite, vinext behavior from the standard target.
- Do not add new dependencies unless native Next.js cannot cover the requirement.
- No git commit steps: this workspace is not a git repository.

---

### Task 1: Package Conversion

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`

**Interfaces:**
- Consumes: approved target from design spec.
- Produces: `npm run dev`, `npm run build`, `npm run start`, and `npm run lint` scripts that call Next/ESLint directly.

- [ ] **Step 1: Write failing script check**

Run:

```bash
npm run build
```

Expected before implementation: FAIL with `vinext` command not found or vinext build path.

- [ ] **Step 2: Update package scripts and deps**

Set `package.json` to:

```json
{
  "name": "meka-nextjs-16",
  "version": "0.1.0",
  "private": true,
  "engines": {
    "node": ">=22.13.0"
  },
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint"
  },
  "dependencies": {
    "embla-carousel-react": "^8.6.0",
    "lucide-react": "^1.23.0",
    "next": "16.2.6",
    "react": "19.2.6",
    "react-dom": "19.2.6"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "4.2.1",
    "@types/node": "22.19.19",
    "@types/react": "19.2.14",
    "@types/react-dom": "19.2.3",
    "eslint": "9.39.4",
    "eslint-config-next": "16.2.6",
    "tailwindcss": "4.2.1",
    "typescript": "5.9.3"
  },
  "type": "module"
}
```

- [ ] **Step 3: Refresh lockfile**

Run:

```bash
npm install
```

Expected: installs dependencies and regenerates `package-lock.json` without vinext/Vite/Cloudflare/Drizzle packages at the root.

- [ ] **Step 4: Verify scripts point to Next**

Run:

```bash
npm run build
```

Expected: build starts with `next build`; it may fail on app code issues that Task 3 fixes.

---

### Task 2: Remove Starter Residue

**Files:**
- Delete: `vite.config.ts`
- Delete: `worker/index.ts`
- Delete: `build/sites-vite-plugin.ts`
- Delete: `.openai/hosting.json`
- Delete: `db/index.ts`
- Delete: `db/schema.ts`
- Delete: `drizzle.config.ts`
- Delete: `dist/**`
- Delete: `.wrangler/**` if present
- Delete: `app/chatgpt-auth.ts` if unreferenced

**Interfaces:**
- Consumes: package conversion from Task 1.
- Produces: repository tree containing only standard Next.js app files plus assets/config.

- [ ] **Step 1: Verify residue references**

Search for references to these modules/paths:

```text
chatgpt-auth
getDb
cloudflare:workers
vinext
vite
.openai
```

Expected: no app runtime references except files planned for deletion.

- [ ] **Step 2: Delete unreferenced starter files**

Remove only files listed above whose references are absent.

- [ ] **Step 3: Verify deletion did not remove app assets**

Ensure these still exist:

```text
app/layout.tsx
app/page.tsx
app/globals.css
app/TestimonialCarousel.tsx
app/FloatingAction.tsx
public/brand/meka-asia-mark.svg
public/hero/architectural-blocks-hero.png
```

---

### Task 3: Next.js Lint and Build Compatibility

**Files:**
- Modify: `app/page.tsx` if lint/build requires it.
- Modify: `app/layout.tsx` if build requires it.
- Modify: `app/TestimonialCarousel.tsx` if lint/build requires it.
- Modify: `app/FloatingAction.tsx` if lint/build requires it.
- Modify: `next.config.ts` only if required by Next build.

**Interfaces:**
- Consumes: clean standard Next dependency graph and tree.
- Produces: app code that passes ESLint and `next build`.

- [ ] **Step 1: Run lint**

Run:

```bash
npm run lint
```

Expected before fixes: may fail on raw images or unused values.

- [ ] **Step 2: Fix only reported migration blockers**

Allowed fixes:

- Replace raster `<img>` with `next/image` when dimensions/fill are obvious.
- Remove unused constants/imports.
- Keep SVG/logo plain image only if lint allows or with the smallest local exception.
- Do not redesign content or layout.

- [ ] **Step 3: Verify lint passes**

Run:

```bash
npm run lint
```

Expected: exit 0.

- [ ] **Step 4: Verify production build passes**

Run:

```bash
npm run build
```

Expected: exit 0 and routes include `/`.

---

### Task 4: Final Smoke Verification

**Files:**
- No planned edits.

**Interfaces:**
- Consumes: passing build.
- Produces: evidence that the landing page can run under Next.js.

- [ ] **Step 1: Start dev server**

Run:

```bash
npm run dev
```

Expected: Next dev server starts.

- [ ] **Step 2: Browser smoke test `/`**

Open `http://localhost:3000`.

Expected visible content:

- `Meka Asia`
- `kawasan hunian di Lombok`
- `Konsultasi via WhatsApp`
- `Portfolio`
- `FAQ`

- [ ] **Step 3: Verify interaction smoke**

Expected:

- WhatsApp floating button toggles panel.
- FAQ `<details>` opens.
- Testimonial carousel next button advances without console error.

- [ ] **Step 4: Stop dev server**

Stop the dev server after smoke checks complete.
