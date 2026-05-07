# Setup

This kit is offline-first. It checks local JSON files and exits non-zero when a target OpenAI-compatible provider migration misses required routes, support flags, model aliases, or rollback fields.

## Install

```bash
npm install
```

## Run The Included Check

```bash
npm run check
```

The default `npm run check` uses `fixtures/target-provider.passing.json`. The separate `fixtures/target-provider.json` intentionally misses a few required fields so you can see a failing CI report.

## Make It Pass

Edit:

- `fixtures/target-provider.passing.json`
- `fixtures/target-provider.json`
- `fixtures/migration-policy.json`

For example, if embeddings and tool calls are not required for your app, remove them from policy. If they are required, keep the policy strict and update the target fixture only after testing the provider.

## Use Your Own Provider Metadata

Copy the fixture files into your application repo and replace example values with non-secret metadata:

- provider name
- `baseUrl`
- SDK env variable names
- supported routes
- supported response features
- model aliases
- embedding dimensions
- rollback owner and saved-config readiness

Do not put real API keys in JSON.

## CI Integration

Use `npm run check` in pull requests that change provider settings, gateway routes, model aliases, or SDK environment variable names.

For machine-readable output:

```bash
node scripts/check.js \
  --current fixtures/current-provider.json \
  --target fixtures/target-provider.passing.json \
  --policy fixtures/migration-policy.json \
  --format json
```

## Endpoint Test

Example compatible endpoint:

```text
https://www.tken.shop/v1
```

Tracked CTA:

```text
https://www.tken.shop/?utm_source=github&utm_medium=owned_repo&utm_campaign=openai_compatible_provider_migration_ci_kit&utm_content=setup_doc
```

Disclosure: I work on TKEN-related developer tooling.
