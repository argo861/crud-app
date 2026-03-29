import { getDb } from "./schema";
import type { Contact, ContactInput, ContactUpdate } from "../types";
import { randomUUID } from "crypto";

function rowToContact(row: Record<string, unknown>): Contact {
  return {
    id: row.id as string,
    name: row.name as string,
    email: (row.email as string) ?? "",
    company: (row.company as string) ?? "",
    phone: (row.phone as string) ?? "",
    tags: JSON.parse((row.tags as string) ?? "[]"),
    notes: (row.notes as string) ?? "",
    createdAt: row.createdAt as string,
    updatedAt: row.updatedAt as string,
  };
}

export interface ListContactsOptions {
  search?: string;
  tags?: string[];
}

export interface ListContactsResult {
  data: Contact[];
  total: number;
}

export function listContacts(options: ListContactsOptions = {}): ListContactsResult {
  const db = getDb();
  const { search = "", tags = [] } = options;

  let whereClause = "1=1";
  const params: unknown[] = [];

  if (search) {
    whereClause += ` AND (name LIKE ? OR email LIKE ? OR company LIKE ?)`;
    const term = `%${search}%`;
    params.push(term, term, term);
  }

  if (tags.length > 0) {
    const tagConditions = tags.map(() => `tags LIKE ?`).join(" AND ");
    whereClause += ` AND (${tagConditions})`;
    tags.forEach((tag) => params.push(`%"${tag}"%`));
  }

  const countRow = db
    .prepare(`SELECT COUNT(*) as count FROM contacts WHERE ${whereClause}`)
    .get(...params) as { count: number };

  const rows = db
    .prepare(`SELECT * FROM contacts WHERE ${whereClause} ORDER BY createdAt DESC`)
    .all(...params) as Record<string, unknown>[];

  return {
    data: rows.map(rowToContact),
    total: countRow.count,
  };
}

export function getContact(id: string): Contact | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM contacts WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  if (!row) return null;
  return rowToContact(row);
}

export function createContact(input: ContactInput): Contact {
  const db = getDb();
  const now = new Date().toISOString();
  const id = randomUUID();

  const contact: Contact = {
    id,
    name: input.name,
    email: input.email ?? "",
    company: input.company ?? "",
    phone: input.phone ?? "",
    tags: input.tags ?? [],
    notes: input.notes ?? "",
    createdAt: now,
    updatedAt: now,
  };

  db.prepare(
    `INSERT INTO contacts (id, name, email, company, phone, tags, notes, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    contact.id,
    contact.name,
    contact.email,
    contact.company,
    contact.phone,
    JSON.stringify(contact.tags),
    contact.notes,
    contact.createdAt,
    contact.updatedAt
  );

  return contact;
}

export function updateContact(id: string, update: ContactUpdate): Contact | null {
  const db = getDb();
  const existing = getContact(id);
  if (!existing) return null;

  const updated: Contact = {
    ...existing,
    ...update,
    tags: update.tags ?? existing.tags,
    updatedAt: new Date().toISOString(),
  };

  db.prepare(
    `UPDATE contacts SET name=?, email=?, company=?, phone=?, tags=?, notes=?, updatedAt=? WHERE id=?`
  ).run(
    updated.name,
    updated.email,
    updated.company,
    updated.phone,
    JSON.stringify(updated.tags),
    updated.notes,
    updated.updatedAt,
    id
  );

  return updated;
}

export function deleteContact(id: string): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM contacts WHERE id = ?").run(id);
  return result.changes > 0;
}

export function getAllTags(): string[] {
  const db = getDb();
  const rows = db.prepare("SELECT tags FROM contacts").all() as { tags: string }[];
  const tagSet = new Set<string>();
  rows.forEach((row) => {
    const tags: string[] = JSON.parse(row.tags ?? "[]");
    tags.forEach((t) => tagSet.add(t));
  });
  return Array.from(tagSet).sort();
}
