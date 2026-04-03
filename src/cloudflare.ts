import { readFile } from "node:fs/promises";

import type { QueryResult } from "./types.js";

const sqlEndpoint = "https://api.cloudflare.com/client/v4/accounts";

export class CloudflareAnalyticsClient {
  readonly accountId: string;
  readonly token: string;

  constructor(accountId: string, token: string) {
    this.accountId = accountId;
    this.token = token;
  }

  static fromEnvironment() {
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim() || "";
    const token = process.env.ANALYTICS_ENGINE_API_TOKEN?.trim() || process.env.CLOUDFLARE_API_TOKEN?.trim() || "";
    if (!accountId) {
      throw new Error("CLOUDFLARE_ACCOUNT_ID is required.");
    }
    if (!token) {
      throw new Error("CLOUDFLARE_API_TOKEN or ANALYTICS_ENGINE_API_TOKEN is required.");
    }
    return new CloudflareAnalyticsClient(accountId, token);
  }

  async query(sql: string) {
    const trimmed = sql.trim();
    if (!trimmed) {
      throw new Error("SQL query is required.");
    }

    const response = await fetch(`${sqlEndpoint}/${this.accountId}/analytics_engine/sql`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.token}`,
      },
      body: trimmed,
    });

    const text = await response.text();
    return {
      status: response.status,
      ok: response.ok,
      body: text,
      parsed: parseJSON(text),
    };
  }

  async listTables() {
    return this.query("SHOW TABLES");
  }

  async sample(dataset: string, limit = 10) {
    const safeDataset = validateDatasetName(dataset);
    return this.query(`SELECT * FROM ${safeDataset} LIMIT ${normalizeLimit(limit)}`);
  }
}

export async function readSQLFromFile(path: string) {
  return (await readFile(path, "utf8")).trim();
}

export function validateDatasetName(dataset: string) {
  const value = dataset.trim();
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(value)) {
    throw new Error(`Invalid dataset name: ${dataset}`);
  }
  return value;
}

export function normalizeLimit(value: number) {
  if (!Number.isInteger(value) || value < 1 || value > 1000) {
    throw new Error("limit must be an integer between 1 and 1000.");
  }
  return value;
}

export function parseJSON(text: string): QueryResult | string | null {
  if (text.trim() === "") {
    return null;
  }
  try {
    return JSON.parse(text) as QueryResult;
  } catch {
    return text;
  }
}
