Preloads the top 500 config keys during worker boot so the first 30 seconds of requests do not hit Postgres directly.

- Warms keys in batches of 50 with a 2 s timeout per batch
- Falls back to cold reads if Redis is unreachable at startup
- Tested with `bun test` and a 3-node staging restart (p95 startup 1.4 s)
