"use client";

import type { Contact } from "@/lib/types";
import { ContactRow } from "./ContactRow";
import { EmptyState } from "./EmptyState";
import styles from "./ContactTable.module.css";

interface ContactTableProps {
  contacts: Contact[];
  allTags: string[];
  search: string;
  onSearch: (s: string) => void;
  onTagFilter: (tags: string[]) => void;
  selectedTags: string[];
  onUpdate: (id: string, data: Partial<Contact>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function ContactTable({
  contacts,
  allTags,
  search,
  onSearch,
  onTagFilter,
  selectedTags,
  onUpdate,
  onDelete,
}: ContactTableProps) {
  const hasFilter = search.trim().length > 0 || selectedTags.length > 0;

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <div className={styles.searchWrapper}>
          <SearchBarInline value={search} onChange={onSearch} />
        </div>
        <div className={styles.tagFilterWrapper}>
          <TagFilterInline tags={allTags} selected={selectedTags} onChange={onTagFilter} />
        </div>
      </div>

      {contacts.length === 0 ? (
        <EmptyState hasFilter={hasFilter} />
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Name</th>
                <th className={styles.th}>Email</th>
                <th className={styles.th}>Company</th>
                <th className={styles.th}>Phone</th>
                <th className={styles.th}>Tags</th>
                <th className={`${styles.th} ${styles.thAction}`}></th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((contact) => (
                <ContactRow
                  key={contact.id}
                  contact={contact}
                  allTags={allTags}
                  onUpdate={onUpdate}
                  onDelete={onDelete}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {contacts.length > 0 && (
        <div className={styles.footer}>
          {contacts.length} contact{contacts.length !== 1 ? "s" : ""}
          {hasFilter && " (filtered)"}
        </div>
      )}
    </div>
  );
}

// Inline SearchBar for table toolbar
function SearchBarInline({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center", flex: 1 }}>
      <svg
        style={{ position: "absolute", left: "10px", color: "var(--color-text-muted)", pointerEvents: "none" }}
        width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      >
        <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
      </svg>
      <input
        style={{
          width: "100%",
          padding: "7px 10px 7px 32px",
          background: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-md)",
          color: "var(--color-text)",
          fontSize: "var(--font-size-sm)",
          fontFamily: "var(--font-family)",
        }}
        type="search"
        placeholder="Search name, email, company…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search contacts"
      />
    </div>
  );
}

// Inline TagFilter for table toolbar
function TagFilterInline({ tags, selected, onChange }: { tags: string[]; selected: string[]; onChange: (t: string[]) => void }) {
  if (tags.length === 0) return null;
  return (
    <div style={{ position: "relative" }}>
      <select
        style={{
          padding: "7px 28px 7px 10px",
          background: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-md)",
          color: selected.length > 0 ? "var(--color-indigo-7)" : "var(--color-text-muted)",
          fontSize: "var(--font-size-sm)",
          fontFamily: "var(--font-family)",
          cursor: "pointer",
          appearance: "none",
          WebkitAppearance: "none",
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 8px center",
        }}
        value={selected.length === 0 ? "__all" : selected.join(",")}
        onChange={(e) => {
          const val = e.target.value;
          if (val === "__all") onChange([]);
          else onChange(val.split(",").filter(Boolean));
        }}
        aria-label="Filter by tag"
      >
        <option value="__all">All tags</option>
        {tags.map((tag) => (
          <option key={tag} value={tag}>{tag}</option>
        ))}
      </select>
    </div>
  );
}
