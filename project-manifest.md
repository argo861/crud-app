# Project Manifest — crud-app

> Every agent reads and writes to this file. Single source of truth.

---

## Meta

- **App name:** crud-app
- **Subdomain:** `crud-app.charleskrook.com`
- **Repo:** `https://github.com/ckrook/crud-app`
- **Created:** 2026-03-29
- **Status:** 🟡 Building

---

## Research

### Problem Statement

Charles needs a fast, no-bloat contact manager for his solopreneur work. Existing tools (Salesforce, HubSpot) are overkill; spreadsheets are brittle. The app should let him add, edit, search, and delete contacts with minimal friction — ideally in under 10 seconds per entry.

### Target Users

- **Primary:** Charles, solopreneur (Europe/Stockholm timezone)
- **Secondary:** Anyone who wants a lightweight personal CRM without enterprise overhead

### User Stories

| As a... | I want... | So that... | Priority |
|---|---|---|---|
| User | Add a contact in under 10 seconds | I don't lose momentum | P0 |
| User | Search contacts instantly | I find someone without scrolling | P0 |
| User | Edit any field inline | I fix mistakes fast | P0 |
| User | Delete a contact | I remove stale data | P0 |
| User | See all contacts in a table | I get an overview | P1 |
| User | Filter contacts by tag | I find groups of people quickly | P1 |
| User | Add notes to a contact | I remember context and history | P2 |

### Core Features

| Feature | Description | Priority |
|---|---|---|
| Contact list | Paginated table view with all fields visible | P0 |
| Add contact | Inline form at top of table, minimal fields (name, email, company) | P0 |
| Edit contact | Click row → inline edit, save on blur or Enter | P0 |
| Delete contact | Delete button → Radix confirm dialog → remove | P0 |
| Search | Real-time filter across name, email, company | P0 |
| Tags | Assign multiple tags per contact, filter by tag | P1 |
| Notes | Free-text notes field per contact, expandable | P2 |

### Constraints

- **Tech stack:** Next.js 15, TypeScript, Radix UI, CSS Modules, SQLite via `better-sqlite3`
- **Auth:** None — single-user, local-only (no multi-tenancy)
- **Deployment:** Vercel (SQLite dev; swap to Vercel Postgres at scale)
- **Timeline:** No hard deadline; this is a side project

### Risks & Unknowns

- **[DECISION NEEDED]** Duplicate contacts — allow dupes with warning, or block on email unique constraint?
- **[DECISION NEEDED]** Import from CSV — worth building now or later?
- **[RISK]** `better-sqlite3` is a native Node module — Vercel serverless compatibility needs verification. If it fails, fall back to `@libsql/client` (Turso) or Vercel Postgres.
- **[RISK]** No auth means the app is wide open. Appropriate for personal use, but note it if scope expands.

---

## Design

<!-- Designer: fill this in -->

### Pages

- `/` — Contact list (home)
- No separate pages — SPA-style inline editing

### Components

- `ContactTable` — sortable, filterable table
- `ContactRow` — single row, inline edit mode
- `AddContactForm` — minimal inline form at top of table
- `SearchBar` — real-time filter input
- `TagFilter` — tag dropdown filter
- `ConfirmDialog` — Radix Dialog for delete confirmation
- `Toast` — Radix Toast for success/error feedback
- `EmptyState` — when no contacts exist

### Color Tokens

- Brand: Indigo scale (Radix colors)
- Background: `var(--color-bg)`, `var(--color-bg-subtle)`
- Surface: White / dark-surface
- Border: `var(--color-border)`

### Typography

- Font: Inter (Google Fonts)
- Scale: 14px base, 12px small, 16px heading

### Responsive Strategy

- Desktop: full table with all columns
- Mobile: card view per contact (hide less important columns)

---

## Features

### Feature 1: Contact CRUD

- **Slug:** contact-crm
- **Status:** ✅ Implemented
- **Spec:** `features/contact-crm/README.md`
- **Implemented:** ✅ (commit `90149d4` on `feature/contact-crm`)
- **Tested:** ❌
- **Deployed:** ❌
- **PR:** https://github.com/ckrook/crud-app/pull/1

### Feature 2: Pipeline Smoke Test

- **Linear issue:** OPE-5
- **Status:** 📋 Planned
- **Description:** Verify the CI/CD pipeline end-to-end — build, test, and preview deploy succeed on a feature branch push. Used as a baseline sanity check for future changes.
- **Scope:** GitHub Actions workflow run, Vercel preview deploy URL generation, no app-level tests required at this stage.

---

## Tech Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Framework | Next.js 15 | Charles's standard |
| UI Primitives | Radix UI | Accessible, unstyled |
| Styling | CSS Modules | Scoped, no runtime |
| Database | SQLite (better-sqlite3) | Zero config, portable |
| State | React Server Components + URL params | No client state needed |

---

## Deployment

- **Live URL:** `https://crud-app.charleskrook.com`
- **Preview URL:** Generated per PR via Vercel (linked in PR comment)
- **Last deployed:** -
- **Commit SHA:** -
- **Notes:** Pipeline smoke test (OPE-5) must pass before first production deploy. Feature branch PR at https://github.com/ckrook/crud-app/pull/1

---

## Notes
