# Feature: Contact CRM

## Overview

Personal CRM — add, edit, delete, search, and tag contacts. SQLite backend, Next.js frontend, Radix UI components.

## User Stories

| As a... | I want... | So that... |
|---|---|---|
| User | Add a contact in under 10 seconds | I don't lose momentum |
| User | Search contacts instantly | I find someone without scrolling |
| User | Edit any field inline | I fix mistakes fast |
| User | Delete a contact | I remove stale data |

## Acceptance Criteria

- [ ] Add contact with: name (required), email, company, phone, tags
- [ ] Contact list shows all contacts in a table
- [ ] Click row to edit inline
- [ ] Delete button with confirmation dialog
- [ ] Real-time search filtering by name/email/company
- [ ] Filter by tag (multi-select)
- [ ] Toast notifications for success/error
- [ ] Empty state when no contacts
- [ ] Dark mode support

## Design Notes

- All UI via Radix UI primitives (no custom interactive elements)
- Radix Dialog for delete confirmation
- Radix Toast for feedback
- Radix Checkbox for tag selection
- Radix Select for tag filter dropdown
- Mobile: table collapses to card list at < 640px

## API

| Endpoint | Method | Request | Response |
|---|---|---|---|
| `/api/contacts` | GET | `?search=&tags=` | `{ data: Contact[], meta }` |
| `/api/contacts` | POST | `Contact` | `{ data: Contact }` |
| `/api/contacts/[id]` | PUT | `Partial<Contact>` | `{ data: Contact }` |
| `/api/contacts/[id]` | DELETE | — | `{ data: null }` |

## Data Model

```typescript
interface Contact {
  id: string;          // UUID
  name: string;        // required
  email: string;
  company: string;
  phone: string;
  tags: string[];      // JSON array
  notes: string;
  createdAt: string;   // ISO 8601
  updatedAt: string;   // ISO 8601
}
```

## File Structure

```
src/
  app/
    api/
      contacts/
        route.ts          # GET all, POST new
        [id]/
          route.ts        # PUT, DELETE one
  components/
    ui/                   # Radix wrappers
    ContactTable/
    ContactRow/
    AddContactForm/
    SearchBar/
    TagFilter/
    DeleteDialog/
    Toast/
  lib/
    db/
      schema.ts           # SQLite schema + connection
      contacts.ts         # CRUD helpers
    types.ts
```

## Test Files

| File | Coverage |
|---|---|
| `src/lib/db/contacts.test.ts` | Unit: CRUD helpers |
| `src/app/api/contacts.test.ts` | Integration: all routes |
| `src/components/AddContactForm.test.tsx` | Component test |

## Notes

- SQLite file stored at `./data/contacts.db`
- Tags stored as JSON string in SQLite
- No authentication (single-user local app)
