"use client";

import { useState, useCallback, useEffect } from "react";
import type { Contact, ContactInput } from "@/lib/types";
import { ToastProvider, useToast } from "@/components/ui/Toast";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { AddContactForm } from "@/components/AddContactForm";
import { ContactTable } from "@/components/ContactTable";
import styles from "./page.module.css";

interface ContactsResponse {
  data: Contact[];
  total: number;
  tags: string[];
}

function ContactApp() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [allTags, setAllTags] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchContacts = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (selectedTags.length > 0) params.set("tags", selectedTags.join(","));

      const res = await fetch(`/api/contacts?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const json: ContactsResponse = await res.json();
      setContacts(json.data);
      setAllTags(json.tags);
    } catch {
      toast("Failed to load contacts", "Could not fetch contacts from the server.", "error");
    } finally {
      setLoading(false);
    }
  }, [search, selectedTags, toast]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchContacts();
    }, 200);
    return () => clearTimeout(timer);
  }, [search, selectedTags, fetchContacts]);

  async function handleAdd(data: ContactInput) {
    const res = await fetch("/api/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error ?? "Failed to add contact");
    }
    const json = await res.json();
    setContacts((prev) => [json.data, ...prev]);
    toast("Contact added", data.name, "success");
    // Refresh tags
    fetchContacts();
  }

  async function handleUpdate(id: string, data: Partial<Contact>) {
    const res = await fetch(`/api/contacts/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error ?? "Failed to update contact");
    }
    const json = await res.json();
    setContacts((prev) => prev.map((c) => (c.id === id ? json.data : c)));
    toast("Contact updated", json.data.name, "success");
  }

  async function handleDelete(id: string) {
    const contact = contacts.find((c) => c.id === id);
    const res = await fetch(`/api/contacts/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error ?? "Failed to delete contact");
    }
    setContacts((prev) => prev.filter((c) => c.id !== id));
    toast("Contact deleted", contact?.name ?? "", "success");
  }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.headerLeft}>
            <div className={styles.logoMark}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <div>
              <h1 className={styles.title}>Contacts</h1>
              <p className={styles.subtitle}>Lightweight personal CRM</p>
            </div>
          </div>
          <div className={styles.headerRight}>
            <ThemeToggle />
            <span className={styles.badge}>{contacts.length} total</span>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.addSection}>
          <AddContactForm onAdd={handleAdd} allTags={allTags} />
        </div>

        {loading ? (
          <div className={styles.loading}>
            <div className={styles.spinner} />
            <span>Loading contacts…</span>
          </div>
        ) : (
          <ContactTable
            contacts={contacts}
            allTags={allTags}
            search={search}
            onSearch={setSearch}
            onTagFilter={setSelectedTags}
            selectedTags={selectedTags}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        )}
      </main>
    </div>
  );
}

export default function Page() {
  return (
    <ToastProvider>
      <ContactApp />
    </ToastProvider>
  );
}
