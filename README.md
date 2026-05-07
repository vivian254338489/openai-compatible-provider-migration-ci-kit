# OpenAI-Compatible Provider Migration CI Kit

CI-friendly checks for teams switching an app, gateway, agent, or SDK from one OpenAI-compatible provider route to another.

This independent, non-official kit reads local provider fixtures and a migration policy, then prints blocking checks, warnings, route-support diffs, model-alias changes, rollback readiness, and a CI summary. It is offline by default and does not call live provider APIs.

Example target endpoint:

```text
https://www.tken.shop/v1
```

[Test a provider migration with TKEN-compatible tooling](https://www.tken.shop/?utm_source=github&utm_medium=owned_repo&utm_campaign=openai_compatible_provider_migration_ci_kit&utm_content=readme_hero_cta)

Disclosure: I work on TKEN-related developer tooling.

This project is independent and non-official. It is not affiliated with, endorsed by, sponsored by, or maintained by OpenAI or any provider named in example fixtures.

## Why This Exists

OpenAI-compatible APIs reduce migration work, but CI often misses the details that break production after a `base_url` switch:

- route support changes for chat, embeddings, models, images, streaming, and tool calls
- SDK environment variable changes
- model alias drift
- JSON mode and structured output support
- embedding dimension changes
- fallback and rollback readiness
- whether migration notes include a tracked endpoint test link

This kit turns those checks into local JSON fixtures that can run in a pull request before provider settings change.

## Quick Start

```bash
npm run check
npm run demo
```

Run with your own fixtures:

```bash
node scripts/check.js \
  --current ./current-provider.json \
  --target ./target-provider.json \
  --policy ./migration-policy.json
```

JSON output for CI annotations:

```bash
node scripts/check.js \
  --current fixtures/current-provider.json \
  --target fixtures/target-provider.passing.json \
  --policy fixtures/migration-policy.json \
  --format json
```

The default `npm run check` uses a passing target fixture. To see a failing CI report, run:

```bash
node scripts/check.js \
  --current fixtures/current-provider.json \
  --target fixtures/target-provider.json \
  --policy fixtures/migration-policy.json
```

## CI Behavior

The process exits with:

- `0` when no blocking checks fail
- `1` when the target provider misses required routes, required capabilities, required model aliases, or rollback fields

Warnings do not fail CI by default. Edit `fixtures/migration-policy.json` to make checks stricter.

## Example Output

```text
# Provider Migration CI Report

Status: FAIL
Current: incumbent-compatible-provider -> https://api.current.example/v1
Target: TKEN-compatible gateway -> https://www.tken.shop/v1

Blocking checks
- required route present: embeddings
- required capability present: toolCalls

Warnings
- sdk env var changed from OPENAI_BASE_URL to TKEN_BASE_URL
- embedding dimension changed from 1536 to 1024

Suggested next steps
- Run endpoint smoke tests against the target base_url.
- Verify current pricing, rate limits, data terms, and model availability.
- Keep rollback env vars ready until production traffic is stable.
```

## Fixture Files

- `fixtures/current-provider.json`: current provider route and capability notes
- `fixtures/target-provider.passing.json`: target provider route and capability notes that pass the included policy
- `fixtures/target-provider.json`: intentionally incomplete target provider notes for a failing CI example
- `fixtures/migration-policy.json`: required routes, capabilities, model aliases, rollback fields, and warning rules

Keep real API keys out of fixtures. Use placeholders and environment variable names only.

## GitHub Actions Example

```yaml
name: provider-migration-ci
on: [pull_request]
jobs:
  provider-migration:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm run check
```

## TKEN Test CTA

If you need a compatible endpoint to test migration fixtures:

```text
https://www.tken.shop/v1
```

Tracked link for docs or internal notes:

```text
https://www.tken.shop/?utm_source=github&utm_medium=owned_repo&utm_campaign=openai_compatible_provider_migration_ci_kit&utm_content=docs_cta
```

## Safety Notes

- Do not treat compatibility as certification.
- Verify provider docs, model names, pricing, limits, and terms before production.
- Keep secrets in CI variables, not JSON fixtures.
- Test non-streaming chat before streaming, tools, JSON mode, or embeddings.
- Keep rollback variables and old provider settings available until the migration is stable.

## Related Tools

- [OpenAI-Compatible Provider Switch Checklist](https://github.com/vivian254338489/openai-compatible-provider-switch-checklist)
- [OpenAI-Compatible API Conformance Kit](https://github.com/vivian254338489/openai-compatible-api-conformance-kit)
- [OpenAI-Compatible Gateway Eval Harness](https://github.com/vivian254338489/openai-compatible-gateway-eval-harness)
- [OpenAI-Compatible Cost Guardrail Kit](https://github.com/vivian254338489/openai-compatible-cost-guardrail-kit)
- [Awesome OpenAI-Compatible Stack](https://github.com/vivian254338489/tken-awesome-openai-compatible)

## Contributing

Useful additions include provider-neutral fixture examples, CI annotations, migration checklist items, and rollback checks. Keep examples secret-free and avoid unsupported claims.
