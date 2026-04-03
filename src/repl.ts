import readline from "node:readline";
import { stdin as input, stdout as output } from "node:process";

import { CloudflareAnalyticsClient } from "./cloudflare.js";
import { runSample, runTables } from "./commands.js";
import { buildCompletions, completeLine } from "./completions.js";
import { printResponse } from "./output.js";
import type { CommandContext } from "./types.js";

export async function runRepl(client: CloudflareAnalyticsClient, context: CommandContext) {
  let datasets = await fetchDatasets(client);
  let completions = buildCompletions(datasets);
  const rl = readline.createInterface({
    input,
    output,
    prompt: "cad> ",
    completer(line: string) {
      return completeLine(line, completions);
    },
  });

  console.log("Cloudflare Analytics Debug REPL");
  console.log("Type SQL, .tables, .sample <dataset>, .help, or .exit");
  rl.prompt();

  for await (const rawLine of rl) {
    const line = rawLine.trim();
    if (!line) {
      rl.prompt();
      continue;
    }
    if (line === ".exit") {
      rl.close();
      break;
    }
    if (line === ".help") {
      printHelp();
      rl.prompt();
      continue;
    }
    if (line === ".tables") {
      await runTables(client, context);
      datasets = await fetchDatasets(client);
      completions = buildCompletions(datasets);
      rl.prompt();
      continue;
    }
    if (line.startsWith(".sample ")) {
      const dataset = line.slice(".sample ".length).trim();
      await runSample(client, context, [dataset]);
      rl.prompt();
      continue;
    }

    const response = await client.query(line);
    printResponse(response, context.format);
    rl.prompt();
  }
}

async function fetchDatasets(client: CloudflareAnalyticsClient) {
  const response = await client.listTables();
  if (!response.ok || !response.parsed || typeof response.parsed !== "object") {
    return [] as string[];
  }
  const data = (response.parsed as { data?: unknown[] }).data;
  if (!Array.isArray(data)) {
    return [] as string[];
  }
  return data
    .map((entry) => {
      if (!entry || typeof entry !== "object") {
        return "";
      }
      const value = (entry as Record<string, unknown>).name ?? Object.values(entry as Record<string, unknown>)[0];
      return typeof value === "string" ? value : "";
    })
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));
}

function printHelp() {
  console.log(".tables                Show datasets");
  console.log(".sample <dataset>      Preview rows from a dataset");
  console.log(".help                  Show REPL help");
  console.log(".exit                  Exit the REPL");
}
