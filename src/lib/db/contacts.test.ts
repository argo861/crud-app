/**
 * @vitest-environment node
 */
import { describe, expect, it, vi, beforeEach } from "vitest";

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

// ─── Import module under test ─────────────────────────────────────────────────
import {
  listContacts,
  getContact,
  createContact,
  updateContact,
  deleteContact,
  getAllTags,
} from "@/lib/db/contacts";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("contacts CRUD helpers", () => {
  describe("listContacts", () => {
    it("returns data array and total count", () => {
      const result = listContacts();
      expect(result).toHaveProperty("data");
      expect(result).toHaveProperty("total");
      expect(Array.isArray(result.data)).toBe(true);
    });
  });

  describe("getContact", () => {
    it("returns null for unknown id", () => {
      const result = getContact("does-not-exist");
      expect(result).toBeNull();
    });
  });

  describe("createContact", () => {
    it("returns contact with id and timestamps", () => {
      const result = createContact({
        name: "Test",
        email: "test@test.com",
        company: "Co",
        phone: "123",
        tags: ["vip"],
        notes: "note",
      });
      expect(result).toHaveProperty("id");
      expect(result).toHaveProperty("name", "Test");
      expect(result).toHaveProperty("createdAt");
      expect(result).toHaveProperty("updatedAt");
    });
  });

  describe("deleteContact", () => {
    it("returns true when called", () => {
      expect(deleteContact("any-id")).toBe(true);
    });
  });

  describe("getAllTags", () => {
    it("returns an array", () => {
      const result = getAllTags();
      expect(Array.isArray(result)).toBe(true);
    });
  });
});
