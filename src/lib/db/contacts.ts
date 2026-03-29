import { getDb, initDb } from "./schema";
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
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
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

export async function listContacts(options: ListContactsOptions = {}): Promise<ListContactsResult> {
  const db = getDb();
  await initDb();
  const { search = "", tags = [] } = options;

  let whereClause = "1=1";
  const params: (string | number)[] = [];

  if (search) {
    whereClause += ` AND (name LIKE ? OR email LIKE ? OR company LIKE ?)`;
    const term = `%${search}%`;
    params.push(term, term, term);
  }

  if (tags.length > 0) {
    for (const tag of tags) {
      whereClause += ` AND tags LIKE ?`;
      params.push(`%"${tag}"%`);
    }
  }

  const countResult = await db.execute(
    `SELECT COUNT(*) as count FROM contacts WHERE ${whereClause}`,
    params
  );
  const total = Number(countResult.rows[0]?.count ?? 0);

  const rows = await db.execute(
    `SELECT * FROM contacts WHERE ${whereClause} ORDER BY created_at DESC LIMIT 200`,
    params
  );

  return {
    data: rows.rows.map((row) => rowToContact(row as Record<string, unknown>)),
    total,
  };
}

export async function getContact(id: string): Promise<Contact | null> {
  const db = getDb();
  await initDb();
  const result = await db.execute("SELECT * FROM contacts WHERE id = ?", [id]);
  if (!result.rows[0]) return null;
  return rowToContact(result.rows[0] as Record<string, unknown>);
}

export async function createContact(input: ContactInput): Promise<Contact> {
  const db = getDb();
  await initDb();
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

  await db.execute(
    `INSERT INTO contacts (id, name, email, company, phone, tags, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      contact.id,
      contact.name,
      contact.email,
      contact.company,
      contact.phone,
      JSON.stringify(contact.tags),
      contact.notes,
      contact.createdAt,
      contact.updatedAt,
    ]
  );

  return contact;
}

export async function updateContact(id: string, update: ContactUpdate): Promise<Contact | null> {
  const db = getDb();
  await initDb();
  const existing = await getContact(id);
  if (!existing) return null;

  const updated: Contact = {
    ...existing,
    ...update,
    tags: update.tags ?? existing.tags,
    updatedAt: new Date().toISOString(),
  };

  await db.execute(
    `UPDATE contacts SET name=?, email=?, company=?, phone=?, tags=?, notes=?, updated_at=? WHERE id=?`,
    [
      updated.name,
      updated.email,
      updated.company,
      updated.phone,
      JSON.stringify(updated.tags),
      updated.notes,
      updated.updatedAt,
      id,
    ]
  );

  return updated;
}

export async function deleteContact(id: string): Promise<boolean> {
  const db = getDb();
  await initDb();
  const result = await db.execute("DELETE FROM contacts WHERE id = ?", [id]);
  return result.rowsAffected > 0;
}

export async function getAllTags(): Promise<string[]> {
  const db = getDb();
  await initDb();
  const rows = await db.execute("SELECT tags FROM contacts");
  const tagSet = new Set<string>();
  for (const row of rows.rows) {
    const tags: string[] = JSON.parse((row.tags as string) ?? "[]");
    for (const t of tags) tagSet.add(t);
  }
  return Array.from(tagSet).sort();
}
