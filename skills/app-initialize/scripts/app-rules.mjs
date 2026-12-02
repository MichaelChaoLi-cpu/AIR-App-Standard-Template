import { mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { entryAt } from "./files.mjs";

const agentRules = readFileSync(new URL("../assets/agent-rules.md", import.meta.url), "utf8").trimEnd();
const rootLocalDirectories = [".local", "build", "coverage", "dist"];
const localDirectories = [".next", ".pytest_cache", ".ruff_cache", ".venv", "__pycache__", "node_modules"];
const localFiles = [".DS_Store", ".env"];
const gitIgnoreRules = [
  ...rootLocalDirectories.map((name) => `/${name}/`),
  ...localDirectories.map((name) => `${name}/`),
  ...localFiles,
  ".env.*",
  "!.env.example",
  "!.env.*.example",
].join("\n");

export const agentRuleFiles = ["AGENTS.md", "CLAUDE.md"];

export function isLocalArtifact(path) {
  const parts = path.split("/");
  const name = parts.at(-1);
  return rootLocalDirectories.includes(parts[0]) || parts.some((part) => localDirectories.includes(part))
    || localFiles.includes(name) || (name.startsWith(".env.") && !name.endsWith(".example"));
}

export function prepareAppRules(path) {
  return prepareManagedFile(path, agentRules, "<!-- air-app:begin -->", "<!-- air-app:end -->");
}

export function prepareAppIgnore(path) {
  return prepareManagedFile(path, gitIgnoreRules, "# air-app:begin", "# air-app:end");
}

function prepareManagedFile(path, body, begin, end) {
  const info = entryAt(path);
  if (info && !info.isFile()) throw new Error(`Expected a regular file at ${path}.`);
  const original = info ? readFileSync(path, "utf8") : "";
  const newline = original.includes("\r\n") ? "\r\n" : "\n";
  const block = [begin, body.replaceAll("\n", newline), end].join(newline);
  const start = original.indexOf(begin);
  const finish = original.indexOf(end);

  if (start === -1 && finish === -1) {
    const gap = original ? (original.endsWith("\n") ? newline : newline.repeat(2)) : "";
    return { path, info, original, content: original + gap + block + newline };
  }

  const before = original.slice(0, start);
  const after = original.slice(finish + end.length);
  if (start === -1 || finish < start + begin.length
      || original.lastIndexOf(begin) !== start || original.lastIndexOf(end) !== finish
      || (before && !before.endsWith("\n"))
      || !/^\r?\n/.test(original.slice(start + begin.length))
      || !original.slice(0, finish).endsWith("\n")
      || (after && !/^\r?\n/.test(after))) {
    throw new Error(`Malformed or duplicate AIR App markers in ${path}.`);
  }
  return { path, info, original, content: before + block + after };
}

export function applyManagedFile({ path, info, original, content }) {
  if (original === content) return;
  if (!info) {
    writeFileSync(path, content, { flag: "wx" });
    return;
  }

  const staging = mkdtempSync(join(dirname(path), ".air-app-"));
  try {
    const draft = join(staging, "content");
    writeFileSync(draft, content, { mode: info.mode });
    if (!entryAt(path)?.isFile() || readFileSync(path, "utf8") !== original) {
      throw new Error(`${path} changed during initialization. Run initialization again.`);
    }
    renameSync(draft, path);
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}
