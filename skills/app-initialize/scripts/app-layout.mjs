import { constants, copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { agentRuleFiles, applyManagedFile, prepareAppIgnore, prepareAppRules } from "./app-rules.mjs";
import { copyNewTree, entryAt, requireDirectory } from "./files.mjs";

const template = fileURLToPath(new URL("../assets/app/", import.meta.url));
const guidePath = "docs/file-management.md";
export const layoutEntries = readdirSync(template, { withFileTypes: true });

export function layoutFindings(app, upgrading = false) {
  const findings = [];
  for (const entry of layoutEntries) {
    const path = join(app, entry.name);
    const current = entryAt(path);
    if (upgrading && entry.name === "scripts" && !current) continue;
    const matches = entry.isDirectory() ? current?.isDirectory() : current?.isFile();
    if (!matches) findings.push(`Expected ${entry.isDirectory() ? "a directory" : "a regular file"} at ${path}.`);
  }

  if (entryAt(join(app, "docs"))?.isDirectory()) {
    const guide = join(app, guidePath);
    const current = entryAt(guide);
    if (!current?.isFile() && (!upgrading || current)) {
      findings.push(`Expected a regular file at ${guide}.`);
    }
  }
  return findings;
}

export function initializeApp(target) {
  const root = resolve(target);
  requireDirectory(root);
  const app = join(root, "app");
  const exists = Boolean(entryAt(app));
  if (exists) {
    requireDirectory(app);
    const findings = layoutFindings(app, true);
    if (findings.length) throw new Error(findings.join("\n"));
  }

  const rules = agentRuleFiles.map((name) => prepareAppRules(join(root, name)));
  const ignore = prepareAppIgnore(join(app, ".gitignore"));
  if (!exists) {
    copyNewTree(template, app);
  } else {
    const scripts = join(app, "scripts");
    if (!entryAt(scripts)) copyNewTree(join(template, "scripts"), scripts);
    const guide = join(app, guidePath);
    if (!entryAt(guide)) copyFileSync(join(template, guidePath), guide, constants.COPYFILE_EXCL);
  }

  const changed = [];
  for (const edit of [ignore, ...rules]) {
    applyManagedFile(edit);
    if (edit.original !== edit.content) changed.push(edit.path);
  }

  return [exists ? `App layout ready at ${app}` : `Created ${app}`, ...changed.map((path) => `Wrote ${path}`)].join("\n");
}
