#!/usr/bin/env node

import { CloudflareAnalyticsClient } from "./cloudflare.js";
import { runSQL, runSample, runTables } from "./commands.js";
import { runRepl } from "./repl.js";
import type { OutputFormat } from "./types.js";

async function main() {
  const { format, rest } = parseGlobalFlags(process.argv.slice(2));
  const command = rest[0];
  if (!command || command === "--help" || command === "-h" || command === "help") {
    printHelp();
    return 0;
  }

  const client = CloudflareAnalyticsClient.fromEnvironment();
  const context = { format };

  switch (command) {
    case "tables":
      return await runTables(client, context);
    case "sql":
      return await runSQL(client, context, rest.slice(1));
    case "sample":
      return await runSample(client, context, rest.slice(1));
    case "repl":
      await runRepl(client, context);
      return 0;
    default:
      throw new Error(`Unknown command: ${command}`);
  }
}

function parseGlobalFlags(args: string[]) {
  let format: OutputFormat = "json";
  const rest: string[] = [];
  for (let index = 0; index < args.length; index++) {
    const value = args[index];
    if (value === "--raw") {
      format = "raw";
      continue;
    }
    if (value === "--format") {
      const next = args[index + 1];
      if (next !== "json" && next !== "raw" && next !== "table") {
        throw new Error("--format must be one of: json, raw, table");
      }
      format = next;
      index++;
      continue;
    }
    rest.push(value);
  }
  return { format, rest };
}

function printHelp() {
  console.log("cloudflare-analytics-debug");
  console.log("");
  console.log("Usage:");
  console.log("  cad tables");
  console.log("  cad sql \"SHOW TABLES\"");
  console.log("  cad sql --file ./query.sql");
  console.log("  cad sample <dataset> [--limit 10]");
  console.log("  cad repl");
  console.log("");
  console.log("Global flags:");
  console.log("  --format json|raw|table");
  console.log("  --raw");
}

main()
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`error: ${message}`);
    process.exitCode = 1;
  });
