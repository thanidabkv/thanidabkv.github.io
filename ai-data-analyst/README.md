# Ask your data: an AI data analyst agent

Upload a CSV, ask a question in plain English, and a Claude agent answers with real numbers and a chart.

Live page: https://claude.ai/artifact/QMMyM8CLPdgHijBDChxVfH

## How it works

```
Your question
   ↓
Claude (agent) plans the analysis
   ↓  calls tools, as many times as it needs
   ├─ describe_columns  → column types, ranges, common values
   ├─ query             → filter, group by, sum / mean / count / min / max
   └─ make_chart        → draws a bar or line chart in the panel
   ↓
Short answer that uses only numbers the tools returned
```

- **The data never leaves the browser in full.** Claude only sees the column summary, five example rows and the results of its own queries.
- **No made-up numbers.** The prompt makes Claude get every figure from the `query` tool. Each tool call shows up as a step you can expand, so you can check its work.
- **Safe tools.** The tools are declarative (no code execution), so a bad request can only return an error, never run code.

## Files

- `index.html`: the whole app (HTML, CSS and JavaScript, plus PapaParse for reading CSVs).

## Ideas for version 2

1. Let the agent keep a short memory of its earlier queries, for follow-ups like "now only for Campus".
2. Add a `top_n_rows` tool so it can show example rows ("which 5 days were busiest?").
3. Export the chart as a PNG and the answer as a short report.
4. Write a case-study page: the problem, the agent design diagram above, and three screenshots.
