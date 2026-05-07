#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const args = parseArgs(process.argv.slice(2));
const currentPath = args.current ?? "fixtures/current-provider.json";
const targetPath = args.target ?? "fixtures/target-provider.json";
const policyPath = args.policy ?? "fixtures/migration-policy.json";
const format = args.format ?? "text";

const current = readJson(currentPath);
const target = readJson(targetPath);
const policy = readJson(policyPath);

const report = buildReport({ current, target, policy });

if (format === "json") {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(renderText(report));
}

process.exitCode = report.blocking.length > 0 ? 1 : 0;

function parseArgs(raw) {
  const parsed = {};
  for (let i = 0; i < raw.length; i += 1) {
    const token = raw[i];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    const next = raw[i + 1];
    if (!next || next.startsWith("--")) {
      parsed[key] = true;
    } else {
      parsed[key] = next;
      i += 1;
    }
  }
  return parsed;
}

function readJson(filePath) {
  const resolved = path.resolve(filePath);
  try {
    return JSON.parse(fs.readFileSync(resolved, "utf8"));
  } catch (error) {
    console.error(`Failed to read JSON: ${resolved}`);
    console.error(error.message);
    process.exit(1);
  }
}

function buildReport({ current, target, policy }) {
  const blocking = [];
  const passed = [];
  const warnings = [];
  const routeDiffs = [];
  const aliasDiffs = [];

  for (const route of policy.requiredRoutes ?? []) {
    const ok = Boolean(target.routes?.[route]);
    const row = {
      check: `required route present: ${route}`,
      current: Boolean(current.routes?.[route]),
      target: ok
    };
    routeDiffs.push(row);
    if (ok) passed.push(row.check);
    else blocking.push(row.check);
  }

  for (const capability of policy.requiredSupport ?? []) {
    const ok = Boolean(target.support?.[capability]);
    const row = {
      check: `required capability present: ${capability}`,
      current: Boolean(current.support?.[capability]),
      target: ok
    };
    if (ok) passed.push(row.check);
    else blocking.push(row.check);
  }

  for (const aliasName of policy.requiredModelAliases ?? []) {
    const currentAlias = current.modelAliases?.[aliasName] ?? null;
    const targetAlias = target.modelAliases?.[aliasName] ?? null;
    aliasDiffs.push({ aliasName, current: currentAlias, target: targetAlias });
    if (targetAlias) passed.push(`required model alias present: ${aliasName}`);
    else blocking.push(`required model alias present: ${aliasName}`);
  }

  for (const field of policy.requiredRollbackFields ?? []) {
    const value = target.rollback?.[field];
    const ok = typeof value === "boolean" ? value === true : Boolean(value);
    if (ok) passed.push(`rollback field ready: ${field}`);
    else blocking.push(`rollback field ready: ${field}`);
  }

  if (policy.warnOnSdkEnvChange) {
    if (current.sdk?.baseUrlEnv !== target.sdk?.baseUrlEnv) {
      warnings.push(`sdk base URL env var changed from ${current.sdk?.baseUrlEnv ?? "unset"} to ${target.sdk?.baseUrlEnv ?? "unset"}`);
    }
    if (current.sdk?.apiKeyEnv !== target.sdk?.apiKeyEnv) {
      warnings.push(`sdk API key env var changed from ${current.sdk?.apiKeyEnv ?? "unset"} to ${target.sdk?.apiKeyEnv ?? "unset"}`);
    }
  }

  if (policy.warnOnEmbeddingDimensionChange) {
    const currentDimensions = current.embedding?.dimensions;
    const targetDimensions = target.embedding?.dimensions;
    if (currentDimensions && targetDimensions && currentDimensions !== targetDimensions) {
      warnings.push(`embedding dimension changed from ${currentDimensions} to ${targetDimensions}`);
    }
  }

  return {
    ok: blocking.length === 0,
    status: blocking.length === 0 ? "PASS" : "FAIL",
    current: providerSummary(current),
    target: providerSummary(target),
    blocking,
    warnings,
    passed,
    routeDiffs,
    aliasDiffs,
    trackedCta: policy.trackedCta ?? null,
    suggestedNextSteps: [
      "Run endpoint smoke tests against the target base_url.",
      "Verify current pricing, rate limits, data terms, and model availability.",
      "Keep rollback env vars ready until production traffic is stable.",
      "Add this report to the provider migration pull request."
    ]
  };
}

function providerSummary(provider) {
  return {
    providerName: provider.providerName,
    baseUrl: provider.baseUrl,
    baseUrlEnv: provider.sdk?.baseUrlEnv,
    apiKeyEnv: provider.sdk?.apiKeyEnv
  };
}

function renderText(report) {
  const lines = [];
  lines.push("# Provider Migration CI Report");
  lines.push("");
  lines.push(`Status: ${report.status}`);
  lines.push(`Current: ${report.current.providerName} -> ${report.current.baseUrl}`);
  lines.push(`Target: ${report.target.providerName} -> ${report.target.baseUrl}`);
  lines.push("");

  lines.push("Blocking checks");
  if (report.blocking.length) {
    for (const item of report.blocking) lines.push(`- ${item}`);
  } else {
    lines.push("- none");
  }
  lines.push("");

  lines.push("Warnings");
  if (report.warnings.length) {
    for (const item of report.warnings) lines.push(`- ${item}`);
  } else {
    lines.push("- none");
  }
  lines.push("");

  lines.push("Route diff");
  for (const row of report.routeDiffs) {
    lines.push(`- ${row.check}: current=${row.current ? "yes" : "no"}, target=${row.target ? "yes" : "no"}`);
  }
  lines.push("");

  lines.push("Model alias diff");
  for (const row of report.aliasDiffs) {
    lines.push(`- ${row.aliasName}: current=${row.current ?? "missing"}, target=${row.target ?? "missing"}`);
  }
  lines.push("");

  lines.push("Suggested next steps");
  for (const step of report.suggestedNextSteps) lines.push(`- ${step}`);

  if (report.trackedCta) {
    lines.push("");
    lines.push("Tracked endpoint test CTA");
    lines.push(report.trackedCta);
  }

  return lines.join("\n");
}
