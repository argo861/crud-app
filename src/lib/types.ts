export interface Contact {
  id: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  tags: string[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type ContactInput = Omit<Contact, "id" | "createdAt" | "updatedAt">;

export type ContactUpdate = Partial<Omit<Contact, "id" | "createdAt" | "updatedAt">>;
