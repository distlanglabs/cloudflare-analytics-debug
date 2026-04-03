export type QueryResult = {
  data?: unknown;
  errors?: unknown;
  messages?: unknown;
  success?: boolean;
  result?: unknown;
  [key: string]: unknown;
};

export type CommandContext = {
  format: OutputFormat;
};

export type OutputFormat = "json" | "raw" | "table";
