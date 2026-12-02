#!/usr/bin/env node

import { mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { runAppCheck } from "../skills/app-initialize/scripts/app-check.mjs";
import { initializeApp } from "../skills/app-initialize/scripts/app-layout.mjs";
import { copyNewTree, entryAt, requireDirectory } from "../skills/app-initialize/scripts/files.mjs";

const skills = ["app-initialize", "app-check"];
const sourceRoot = fileURLToPath(new URL("../skills/", import.meta.url));
const agentFolders = [".agents", ".claude"];

function matchesSource(source, destination) {
  const sourceInfo = entryAt(source);
  const destinationInfo = entryAt(destination);
  if (sourceInfo.isFile()) {
    return destinationInfo?.isFile() && readFileSync(source).equals(readFileSync(destination));
  }
  if (!destinationInfo?.isDirectory()) return false;

  const entries = readdirSync(source);
  if (entries.length !== readdirSync(destination).length) return false;
  return entries.every((name) => matchesSource(join(source, name), join(destination, name)));
}

function replaceSkill(source, path, skillsRoot) {
  const staging = mkdtempSync(join(skillsRoot, ".air-app-"));
  const incoming = join(staging, "new");
  const backup = join(staging, "previous");
  let keepBackup = false;
  try {
    copyNewTree(source, incoming);
    renameSync(path, backup);
    renameSync(incoming, path);
  } catch (error) {
    if (entryAt(backup)) {
      try {
        renameSync(backup, path);
      } catch (recoveryError) {
        keepBackup = true;
        throw new Error(`Unable to restore ${path}. Previous skill retained at ${backup}.`, { cause: recoveryError });
      }
    }
    throw error;
  } finally {
    if (!keepBackup) rmSync(staging, { recursive: true, force: true });
  }
}

function installSkills(root, force) {
  const destinations = agentFolders.flatMap((folder) => {
    const agentRoot = join(root, folder);
    const skillsRoot = join(agentRoot, "skills");
    for (const parent of [agentRoot, skillsRoot]) {
      if (entryAt(parent)) requireDirectory(parent);
    }
    return skills.map((name) => {
      const path = join(skillsRoot, name);
      const source = join(sourceRoot, name);
      const existing = entryAt(path);
      if (existing && !existing.isDirectory()) throw new Error(`Expected a regular skill directory at ${path}.`);
      const identical = existing && matchesSource(source, path);
      if (existing && !identical && !force) {
        throw new Error(`A different skill already exists at ${path}. Review it before using --force.`);
      }
      return { source, path, skillsRoot, existing, identical };
    });
  });

  for (const { source, path, skillsRoot, existing, identical } of destinations) {
    if (!existing) {
      mkdirSync(skillsRoot, { recursive: true });
      copyNewTree(source, path);
    } else if (!identical) {
      replaceSkill(source, path, skillsRoot);
    }
    const status = identical ? "Already installed" : existing ? "Updated" : "Installed";
    console.log(`${status} ${relative(root, path)}`);
  }
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      target: { type: "string" },
      force: { type: "boolean" },
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
    },
  });

  if (values.help || process.argv.length === 2) {
    console.log(`AIR App Standard Template

Usage
  air-app --target <project-root> [--force]  Install both app skills for Codex and Claude Code
  air-app init [--target <project-root>]     Initialize app/ and update agent rules
  air-app check [--target <project-root>]    Run the read-only app file management check
  air-app --version

The target defaults to the current directory. --force replaces only the bundled skills.`);
    return;
  }
  if (values.version) {
    const manifest = new URL("../package.json", import.meta.url);
    console.log(JSON.parse(readFileSync(manifest, "utf8")).version);
    return;
  }

  const [command = "install"] = positionals;
  if (positionals.length > 1 || !["install", "init", "check"].includes(command)) {
    throw new Error("Expected install, init, or check. Run air-app --help for usage.");
  }
  if (values.force && command !== "install") throw new Error("--force applies only to skill installation.");
  if (values.target === "") throw new Error("--target requires a project directory.");
  const root = resolve(values.target ?? ".");
  requireDirectory(root);
  if (command === "init") {
    console.log(initializeApp(root));
  } else if (command === "check") {
    process.exitCode = runAppCheck(root);
  } else {
    installSkills(root, values.force);
  }
}

try {
  main();
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
}
