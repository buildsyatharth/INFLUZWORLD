// src/lib/repo/JsonRepo.ts -- demo JSON, writes live in memory (overlay on seed)
import type { Repo } from "./index";

export class JsonRepo<T extends { id: string }> implements Repo<T> {
  private rows: T[];
  private seed: T[];

  constructor(seed: T[], private prefix: string) {
    this.seed = [...seed];
    this.rows = [...seed];
  }

  /** Restore the in-memory overlay to the original seed (used by POST /api/dev/reset). */
  async reset(): Promise<void> {
    this.rows = [...this.seed];
  }

  async list({ page, limit, filter = {} }: Parameters<Repo<T>["list"]>[0]) {
    const f = Object.entries(filter).filter(([, v]) => v !== undefined);
    const all = this.rows.filter((r) =>
      f.every(([k, v]) => String((r as Record<string, unknown>)[k]) === v),
    );
    return { items: all.slice((page - 1) * limit, page * limit), total: all.length };
  }

  async get(id: string) {
    return this.rows.find((r) => r.id === id) ?? null;
  }

  async create(input: Omit<T, "id">) {
    const row = { ...input, id: this.prefix + crypto.randomUUID().slice(0, 8) } as T;
    this.rows.unshift(row);
    return row;
  }

  async update(id: string, patch: Partial<T>) {
    const i = this.rows.findIndex((r) => r.id === id);
    if (i < 0) return null;
    this.rows[i] = { ...this.rows[i], ...patch };
    return this.rows[i];
  }

  async remove(id: string) {
    const n = this.rows.length;
    this.rows = this.rows.filter((r) => r.id !== id);
    return this.rows.length < n;
  }
}