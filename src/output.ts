import type { OutputFormat } from "./types.js";

export function printResponse(response: { status: number; ok: boolean; body: string; parsed: unknown }, format: OutputFormat) {
  console.log(`status: ${response.status}`);
  if (format === "raw") {
    if (response.body.trim() !== "") {
      console.log(response.body);
    }
    return;
  }

  if (format === "table") {
    if (printTableCandidate(response.parsed)) {
      return;
    }
  }

  if (response.parsed != null) {
    console.log(JSON.stringify(response.parsed, null, 2));
    return;
  }

  if (response.body.trim() !== "") {
    console.log(response.body);
  }
}

function printTableCandidate(value: unknown) {
  const rows = extractRows(value);
  if (!rows) {
    return false;
  }
  console.table(rows);
  return true;
}

function extractRows(value: unknown) {
  if (!value || typeof value !== "object") {
    return null;
  }
  if (Array.isArray(value)) {
    return isTableArray(value) ? value : null;
  }
  const directData = (value as { data?: unknown }).data;
  if (Array.isArray(directData) && isTableArray(directData)) {
    return directData;
  }
  const result = (value as { result?: unknown }).result;
  if (Array.isArray(result) && isTableArray(result)) {
    return result;
  }
  return null;
}

function isTableArray(value: unknown[]) {
  return value.every((entry) => entry && typeof entry === "object" && !Array.isArray(entry));
}
