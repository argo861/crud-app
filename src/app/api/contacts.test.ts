/**
 * @vitest-environment node
 */
import { describe, expect, it, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// ─── Shared mock db instance ─────────────────────────────────────────────────
const mockDb = {
  pragma: vi.fn(),
  exec: vi.fn(),
  prepare: vi.fn(() => ({
    get: vi.fn(),
    all: vi.fn(() => []),
    run: vi.fn(() => ({ changes: 1 })),
  })),
  close: vi.fn(),
};

// ─── Hoisted mocks ────────────────────────────────────────────────────────────
vi.mock("fs", () => ({
  default: { existsSync: vi.fn(() => true), mkdirSync: vi.fn() },
  existsSync: vi.fn(() => true),
  mkdirSync: vi.fn(),
}));

vi.mock("better-sqlite3", () => ({
  default: vi.fn(() => mockDb),
}));

vi.mock("crypto", () => ({ randomUUID: () => "test-uuid-123" }));

// ─── Import route handlers ─────────────────────────────────────────────────────
import { GET as listGet, POST as listPost } from "@/app/api/contacts/route";
import { GET as getOne, PUT as updateOne, DELETE as deleteOne } from "@/app/api/contacts/[id]/route";

function makeReq(opts: {
  method?: string;
  url?: string;
  body?: unknown;
}): NextRequest {
  const url = opts.url ?? "http://localhost:3000/api/contacts";
  const headers = new Headers();
  if (opts.body) headers.set("Content-Type", "application/json");
  const init: RequestInit = {
    method: opts.method ?? "GET",
    headers,
  };
  if (opts.body) init.body = JSON.stringify(opts.body);
  return new NextRequest(url, init) as unknown as NextRequest;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("/api/contacts GET", () => {
  it("returns 200 with data, tags, and total", async () => {
    const req = makeReq({ method: "GET" });
    const res = await listGet(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toHaveProperty("data");
    expect(Array.isArray(json.data)).toBe(true);
    expect(json).toHaveProperty("tags");
    expect(json).toHaveProperty("total");
  });
});

describe("/api/contacts POST", () => {
  it("returns 201 when contact created", async () => {
    const req = makeReq({
      method: "POST",
      body: { name: "Bob", email: "bob@example.com" },
    });
    const res = await listPost(req);
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.data.name).toBe("Bob");
    expect(json.data.id).toBe("test-uuid-123");
  });

  it("returns 400 when name is missing", async () => {
    const req = makeReq({ method: "POST", body: { email: "no-name@test.com" } });
    const res = await listPost(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("Invalid input");
  });
});

describe("/api/contacts/[id] GET", () => {
  it("returns 404 when contact not found", async () => {
    const req = makeReq({ method: "GET", url: "http://localhost:3000/api/contacts/nonexistent" });
    const res = await getOne(req, { params: Promise.resolve({ id: "nonexistent" }) });
    expect(res.status).toBe(404);
  });
});

describe("/api/contacts/[id] PUT", () => {
  it("returns 404 when contact not found", async () => {
    const req = makeReq({
      method: "PUT",
      url: "http://localhost:3000/api/contacts/nonexistent",
      body: { name: "New" },
    });
    const res = await updateOne(req, { params: Promise.resolve({ id: "nonexistent" }) });
    expect(res.status).toBe(404);
  });
});

describe("/api/contacts/[id] DELETE", () => {
  it("returns 404 when contact not found", async () => {
    const req = makeReq({
      method: "DELETE",
      url: "http://localhost:3000/api/contacts/nonexistent",
    });
    const res = await deleteOne(req, { params: Promise.resolve({ id: "nonexistent" }) });
    expect(res.status).toBe(404);
  });
});
