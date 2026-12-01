# Magpie for DeepSeek Harness

Fetch Magpie's live model catalog, preserve its native protocol metadata without adding bare compatibility aliases, and keep a private last-good cache under `~/.cache/mausbot-magpie`. The extension checks the cache on startup and refreshes stale data every five minutes while a session is active. It does not set a default model or run a separate sync service.

## Setup

Run `npm ci --omit=peer --ignore-scripts` in this checkout. Set `MAGPIE_GW_URL` to your HTTPS gateway and provide `MAGPIE_API_KEY` in the engine's environment. The key must be allowed to call Magpie's native config generator. Do not put the key in the repository.

Tested with dsh 0.2.2-rc.5. Make `@deepseek-ai/dsh-llm-pi-ai` resolvable from this checkout, using the copy bundled with that dsh installation. In the ACP profile's `cordis.patch.yml`, disable the stock adapter row and insert this extension. Back up the existing patch and preserve unrelated entries. Do not mount both copies of the adapter.

```yaml
- id: llm-pi-ai
  disabled: true
- insert:
    - id: dsh-magpie
      name: /absolute/path/to/dsh.mjs
```

The plugin reuses the bundled adapter for streaming and tool-call replay. Recheck compatibility before upgrading dsh.

MausBot's picker is separate from the engine catalog. Use its refresh control to see updates in an already-open picker.

Run `npm test` to check cache expiry, offline fallback, and credential isolation.
