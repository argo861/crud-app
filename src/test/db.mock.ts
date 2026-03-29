/* eslint-disable @typescript-eslint/no-require-imports */
import type { Database } from "better-sqlite3";
import { vi } from "vitest";

const mockDb = {
  pragma: vi.fn(),
  exec: vi.fn(),
  prepare: vi.fn(() => ({
    get: vi.fn(),
    all: vi.fn(() => []),
    run: vi.fn(() => ({ changes: 1 })),
  })),
  close: vi.fn(),
} as unknown as Database;

vi.mock("better-sqlite3", () => {
  return { default: vi.fn(() => mockDb) };
});

vi.mock("fs", () => ({
  existsSync: vi.fn(() => true),
  mkdirSync: vi.fn(),
}));

export { mockDb };
