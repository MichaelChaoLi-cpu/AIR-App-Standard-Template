import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { layoutEntries, layoutFindings } from "./app-layout.mjs";
import { agentRuleFiles, isLocalArtifact, prepareAppIgnore, prepareAppRules } from "./app-rules.mjs";
import { entryAt, requireDirectory } from "./files.mjs";

const standardNames = new Set(layoutEntries.map((entry) => entry.name));
const manifestNames = new Set([
  ".dockerignore", ".gitignore", "Dockerfile", "Makefile", "Pipfile", "Pipfile.lock",
  "bun.lock", "bun.lockb", "compose.yaml", "compose.yml", "deno.json", "deno.jsonc", "deno.lock",
  "package.json", "package-lock.json", "pnpm-lock.yaml", "poetry.lock", "pyproject.toml", "uv.lock", "yarn.lock",
]);
const toolConfigName = /^(?:\.env(?:\.[\w-]+)*\.example|requirements(?:[-.][\w-]+)?\.txt|tsconfig(?:\.[\w-]+)*\.json|[\w.-]+\.config\.[cm]?[jt]s)$/;

function checkManagedFile(prepare, path, findings) {
  try {
    const { original, content } = prepare(path);
    if (original !== content) findings.push(`Missing or outdated AIR App rules in ${path}.`);
  } catch (error) {
    findings.push(error.message);
  }
}

function checkGitArtifacts(root, findings) {
  const workTree = spawnSync("git", ["-C", root, "rev-parse", "--is-inside-work-tree"], { encoding: "utf8" });
  if (workTree.error?.code === "ENOENT") return "Git is unavailable. Local artifact exclusions were not verified.";
  if (workTree.error) throw workTree.error;
  if (workTree.status !== 0 || workTree.stdout.trim() !== "true") {
    return "Git worktree unavailable. Local artifact exclusions were not verified.";
  }

  const listed = spawnSync("git", ["-C", root, "ls-files", "--cached", "--others", "--exclude-standard", "-z", "--", "app/"], {
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  });
  if (listed.error) throw listed.error;
  if (listed.status !== 0) throw new Error(listed.stderr.trim() || "Unable to inspect Git paths under app/.");

  const paths = new Set(listed.stdout.split("\0").filter((path) => path.startsWith("app/")));
  for (const path of paths) {
    if (isLocalArtifact(path.slice("app/".length))) findings.push(`Local artifact is tracked or unignored: ${path}`);
  }
  return undefined;
}

export function runAppCheck(target) {
  const root = resolve(target);
  requireDirectory(root);
  const app = join(root, "app");
  const findings = [];
  const review = [];
  let gitNote;

  for (const name of agentRuleFiles) checkManagedFile(prepareAppRules, join(root, name), findings);
  if (!entryAt(app)?.isDirectory()) {
    findings.push(`Expected an app workspace directory at ${app}.`);
  } else {
    findings.push(...layoutFindings(app));
    checkManagedFile(prepareAppIgnore, join(app, ".gitignore"), findings);
    for (const entry of readdirSync(app, { withFileTypes: true })) {
      if (standardNames.has(entry.name) || isLocalArtifact(entry.name)) continue;
      if (entry.isFile() && (manifestNames.has(entry.name) || toolConfigName.test(entry.name))) continue;
      review.push(`app/${entry.name} — verify its placement or document the tooling requirement in app/README.md.`);
    }
    gitNote = checkGitArtifacts(root, findings);
  }

  const status = findings.length ? "FAIL" : review.length || gitNote ? "REVIEW" : "PASS";
  console.log(`${status} — automated app file management check`);
  for (const message of findings) console.log(`- ${message}`);
  for (const message of review) console.log(`- Review ${message}`);
  if (gitNote) console.log(`- ${gitNote}`);
  console.log("Review the development changes separately to confirm file ownership and README instructions.");
  return findings.length ? 1 : 0;
}
