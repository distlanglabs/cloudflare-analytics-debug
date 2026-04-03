const sqlKeywords = [
  "SELECT",
  "FROM",
  "WHERE",
  "ORDER BY",
  "GROUP BY",
  "LIMIT",
  "OFFSET",
  "SHOW TABLES",
  "ASC",
  "DESC",
  "AND",
  "OR",
  "AS",
  "COUNT()",
  "SUM()",
  "AVG()",
  "MIN()",
  "MAX()",
];

const analyticsColumns = [
  "dataset",
  "timestamp",
  "_sample_interval",
  "index1",
  ...Array.from({ length: 20 }, (_, index) => `blob${index + 1}`),
  ...Array.from({ length: 20 }, (_, index) => `double${index + 1}`),
];

export function buildCompletions(datasets: string[]) {
  return [...new Set([...sqlKeywords, ...analyticsColumns, ...datasets, ".exit", ".help", ".sample", ".tables"])].sort((a, b) => a.localeCompare(b));
}

export function completeLine(line: string, completions: string[]) {
  const trimmedStart = line.replace(/^\s+/, "");
  const tokenMatch = trimmedStart.match(/[^\s]+$/);
  const token = tokenMatch ? tokenMatch[0] : "";
  const prefix = token.toLowerCase();
  const hits = completions.filter((candidate) => candidate.toLowerCase().startsWith(prefix));
  return [hits.length > 0 ? hits : completions, token] as const;
}
