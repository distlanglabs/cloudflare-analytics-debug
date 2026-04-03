# cloudflare-analytics-debug

Small read-only CLI for debugging Cloudflare Workers Analytics Engine datasets and SQL queries.

## What it does

- Runs arbitrary Analytics Engine SQL queries
- Shows available tables with `SHOW TABLES`
- Samples rows from a dataset
- Provides an interactive REPL with basic SQL autocomplete for keywords, datasets, and Analytics Engine columns

## Required environment variables

- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_API_TOKEN` or `ANALYTICS_ENGINE_API_TOKEN`

The token needs this permission:

- `Account | Account Analytics | Read`

## Install

```bash
export CLOUDFLARE_ACCOUNT_ID=your_account_id
export CLOUDFLARE_API_TOKEN=your_account_analytics_read_token

npm install
npm run build
```

For the interactive prompt during development:

```bash
npm run dev
```

## Usage

```bash
npm run dev
```

```bash
npm run dev -- tables
npm run dev -- sql "SHOW TABLES"
npm run dev -- sample your_dataset --limit 2
```

```bash
npm run dev -- sql "SELECT * FROM your_dataset LIMIT 10"
```

You can also query with a file:

```bash
npm run dev -- sql --file ./query.sql
```

## Commands

- `cad tables`
- `cad sql "<SQL>"`
- `cad sql --file <path.sql>`
- `cad sample <dataset> [--limit 10]`
- `cad repl`

## REPL tips

- Press `Tab` to autocomplete keywords, dataset names, and known columns
- Use `.tables` to refresh and print datasets
- Use `.sample <dataset>` for a quick preview
- Use `.exit` or `Ctrl+D` to quit

## Example queries

```sql
SHOW TABLES
```

```sql
SELECT blob2, blob3
FROM distlang_analyticsdb
LIMIT 5
```

```sql
SELECT blob2 AS client_ts, blob3 AS payload_json
FROM your_dataset
WHERE index1 = 'usr:example:bucket:app-echo-metrics'
LIMIT 20
```

## License

Licensed under the Apache License, Version 2.0. See [LICENSE](./LICENSE).
