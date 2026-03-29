"use client";

import { useState, useRef, useEffect } from "react";
import type { Contact } from "@/lib/types";
import { DeleteDialog } from "@/components/ui/DeleteDialog";
import styles from "./ContactRow.module.css";

interface ContactRowProps {
  contact: Contact;
  allTags: string[];
  onUpdate: (id: string, data: Partial<Contact>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

type EditState = {
  name: string;
  email: string;
  company: string;
  phone: string;
  notes: string;
};

export function ContactRow({ contact, allTags, onUpdate, onDelete }: ContactRowProps) {
  const [editing, setEditing] = useState(false);
  const [edit, setEdit] = useState<EditState>({
    name: contact.name,
    email: contact.email,
    company: contact.company,
    phone: contact.phone,
    notes: contact.notes,
  });
  const [tags, setTags] = useState<string[]>(contact.tags);
  const [showNotes, setShowNotes] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      nameInputRef.current?.focus();
      nameInputRef.current?.select();
    }
  }, [editing]);

  // Reset edit state when contact changes externally
  useEffect(() => {
    if (!editing) {
      setEdit({
        name: contact.name,
        email: contact.email,
        company: contact.company,
        phone: contact.phone,
        notes: contact.notes,
      });
      setTags(contact.tags);
    }
  }, [contact, editing]);

  function handleStartEdit() {
    setEditing(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      await onUpdate(contact.id, {
        name: edit.name,
        email: edit.email,
        company: edit.company,
        phone: edit.phone,
        notes: edit.notes,
        tags,
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setEdit({
      name: contact.name,
      email: contact.email,
      company: contact.company,
      phone: contact.phone,
      notes: contact.notes,
    });
    setTags(contact.tags);
    setEditing(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      handleCancel();
    }
  }

  function addTag(tag: string) {
    const trimmed = tag.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
    }
    setTagInput("");
  }

  function removeTag(tag: string) {
    setTags(tags.filter((t) => t !== tag));
  }

  function handleTagKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(tagInput);
    } else if (e.key === "Backspace" && !tagInput && tags.length > 0) {
      setTags(tags.slice(0, -1));
    }
  }

  function handleSaveTags() {
    if (!editing) {
      // Save directly if not already in edit mode
      setSaving(true);
      onUpdate(contact.id, { tags })
        .finally(() => setSaving(false));
    }
  }

  return (
    <>
      {editing ? (
        <tr className={`${styles.row} ${styles.editing}`} onKeyDown={handleKeyDown}>
          <td className={styles.td}>
            <input
              ref={nameInputRef}
              className={styles.inlineInput}
              type="text"
              value={edit.name}
              onChange={(e) => setEdit({ ...edit, name: e.target.value })}
              onBlur={handleSave}
              aria-label="Name"
            />
          </td>
          <td className={styles.td}>
            <input
              className={styles.inlineInput}
              type="email"
              value={edit.email}
              onChange={(e) => setEdit({ ...edit, email: e.target.value })}
              onBlur={handleSave}
              aria-label="Email"
            />
          </td>
          <td className={styles.td}>
            <input
              className={styles.inlineInput}
              type="text"
              value={edit.company}
              onChange={(e) => setEdit({ ...edit, company: e.target.value })}
              onBlur={handleSave}
              aria-label="Company"
            />
          </td>
          <td className={styles.td}>
            <input
              className={styles.inlineInput}
              type="tel"
              value={edit.phone}
              onChange={(e) => setEdit({ ...edit, phone: e.target.value })}
              onBlur={handleSave}
              aria-label="Phone"
            />
          </td>
          <td className={styles.td}>
            <div className={styles.tagListSmall}>
              {tags.map((tag) => (
                <span key={tag} className={styles.tag}>
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)} className={styles.tagRemove} aria-label={`Remove ${tag}`}>
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </span>
              ))}
              <input
                className={styles.tagInputSmall}
                type="text"
                placeholder="+tag"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                onBlur={() => { if (tagInput.trim()) addTag(tagInput); }}
                aria-label="Add tag"
                list={`tag-suggestions-${contact.id}`}
              />
              <datalist id={`tag-suggestions-${contact.id}`}>
                {allTags.filter((t) => !tags.includes(t)).map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
            </div>
          </td>
          <td className={`${styles.td} ${styles.actions}`}>
            <button className={styles.saveBtn} onClick={handleSave} disabled={saving}>
              {saving ? "…" : "Save"}
            </button>
            <button className={styles.cancelBtn} onClick={handleCancel}>Cancel</button>
          </td>
        </tr>
      ) : (
        <tr className={styles.row} onClick={handleStartEdit} onKeyDown={(e) => e.key === "Enter" && handleStartEdit()} tabIndex={0} role="button">
          <td className={styles.td}>
            <span className={styles.name}>{contact.name}</span>
          </td>
          <td className={styles.td}>
            <span className={contact.email ? undefined : styles.muted}>{contact.email || "—"}</span>
          </td>
          <td className={styles.td}>
            <span className={contact.company ? undefined : styles.muted}>{contact.company || "—"}</span>
          </td>
          <td className={styles.td}>
            <span className={contact.phone ? undefined : styles.muted}>{contact.phone || "—"}</span>
          </td>
          <td className={styles.td}>
            <div className={styles.tagListDisplay} onClick={(e) => e.stopPropagation()}>
              {tags.length > 0 ? (
                tags.map((tag) => (
                  <span key={tag} className={styles.tag}>{tag}</span>
                ))
              ) : (
                <span className={styles.muted}>—</span>
              )}
            </div>
          </td>
          <td className={`${styles.td} ${styles.actions}`} onClick={(e) => e.stopPropagation()}>
            <button
              className={styles.deleteBtn}
              onClick={() => setShowDeleteDialog(true)}
              aria-label={`Delete ${contact.name}`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
              </svg>
            </button>
          </td>
        </tr>
      )}

      <DeleteDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        contactName={contact.name}
        onConfirm={() => onDelete(contact.id)}
      />
    </>
  );
}
