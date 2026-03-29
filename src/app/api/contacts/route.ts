import { NextRequest, NextResponse } from "next/server";
import { listContacts, createContact, getAllTags } from "@/lib/db/contacts";
import { initDb } from "@/lib/db/schema";
import type { ContactInput } from "@/lib/types";
import { z } from "zod";

const ContactInputSchema = z.object({
  name: z.string().min(1),
  email: z.string().email("").optional().default(""),
  company: z.string().optional().default(""),
  phone: z.string().optional().default(""),
  tags: z.array(z.string()).optional().default([]),
  notes: z.string().optional().default(""),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") ?? "";
    const tagsParam = searchParams.get("tags");
    const tags = tagsParam ? tagsParam.split(",").filter(Boolean) : [];

    await initDb();
    const result = await listContacts({ search, tags });
    const allTags = await getAllTags();

    return NextResponse.json({ data: result.data, total: result.total, tags: allTags });
  } catch (err) {
    console.error("GET /api/contacts error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = ContactInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await initDb();
    const contact = await createContact(parsed.data as ContactInput);
    return NextResponse.json({ data: contact }, { status: 201 });
  } catch (err) {
    console.error("POST /api/contacts error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
