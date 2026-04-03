import { CloudflareAnalyticsClient, readSQLFromFile } from "./cloudflare.js";
import { printResponse } from "./output.js";
import type { CommandContext } from "./types.js";

export async function runTables(client: CloudflareAnalyticsClient, context: CommandContext) {
  const response = await client.listTables();
  printResponse(response, context.format);
  return response.ok ? 0 : 1;
}

export async function runSQL(client: CloudflareAnalyticsClient, context: CommandContext, args: string[]) {
  const { sql } = await resolveSQL(args);
  const response = await client.query(sql);
  printResponse(response, context.format);
  return response.ok ? 0 : 1;
}

export async function runSample(client: CloudflareAnalyticsClient, context: CommandContext, args: string[]) {
  const dataset = args[0]?.trim();
  if (!dataset) {
    throw new Error("sample requires a dataset name.");
  }
  const limitFlagIndex = args.findIndex((arg) => arg === "--limit");
  const limit = limitFlagIndex >= 0 ? Number(args[limitFlagIndex + 1]) : 10;
  const response = await client.sample(dataset, limit);
  printResponse(response, context.format);
  return response.ok ? 0 : 1;
}

async function resolveSQL(args: string[]) {
  if (args[0] === "--file") {
    const filePath = args[1]?.trim();
    if (!filePath) {
      throw new Error("sql --file requires a path.");
    }
    return { sql: await readSQLFromFile(filePath) };
  }
  const sql = args.join(" ").trim();
  if (!sql) {
    throw new Error("sql requires a query string or --file path.");
  }
  return { sql };
}
