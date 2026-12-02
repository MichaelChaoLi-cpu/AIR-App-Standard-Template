# AIR App Standard Template

Add a standardized application workspace to an existing [AIR-Standard-Template (Nayoshi)](https://github.com/MichaelChaoLi-cpu/AIR-Standard-Template) or [MiliFrame](https://github.com/MichaelChaoLi-cpu/MiliFrame-Template) project. The add-on installs `app-initialize` and `app-check` for both Codex and Claude Code. Each skill has a terminal equivalent.

## Install the skills

Use Node.js 18.3 or newer. From the root of your existing project, install the current release from the `version/latest` branch.

```bash
npx --yes 'github:MichaelChaoLi-cpu/AIR-App-Standard-Template#version/latest' --target .
```

To pin the installation to version `0.1.0`, use its release branch.

```bash
npx --yes 'github:MichaelChaoLi-cpu/AIR-App-Standard-Template#version/0.1.0' --target .
```

Both skills are installed under `.agents/skills/` for Codex and `.claude/skills/` for Claude Code. An identical installation can be rerun. To replace an earlier installation, review your local copies, then add `--force` after `--target .`.

## Initialize the app

Invoke `$app-initialize` in Codex or `/app-initialize` in Claude Code. The terminal command uses the same initializer.

```bash
npx --yes 'github:MichaelChaoLi-cpu/AIR-App-Standard-Template#version/latest' init --target .
```

Both routes create the same framework-neutral layout.

```text
app/
├── .gitignore
├── README.md
├── assets/
├── config/
├── docs/
│   └── file-management.md
├── scripts/
├── src/
└── tests/
```

The [English file management standard](skills/app-initialize/assets/app/docs/file-management.md) defines where application code, tests, assets, configuration, scripts, and documentation belong. It also covers dependency manifests, framework-required paths, local files, and shared inputs.

Initialization creates or updates an `air-app` block in each root `AGENTS.md` and `CLAUDE.md`. It also adds the app's managed Git ignore rules. Content outside those blocks is preserved. Rerunning updates the blocks and adds missing `scripts/` and `docs/file-management.md` to an earlier standard layout. An incompatible base layout or malformed managed block is reported before any edits.

## Check after development

Invoke `$app-check` in Codex or `/app-check` in Claude Code. The skill runs the automated check and reviews the available development changes for file ownership, framework exceptions, and the README instructions. Use the terminal command for the automated check alone.

```bash
npx --yes 'github:MichaelChaoLi-cpu/AIR-App-Standard-Template#version/latest' check --target .
```

The automated check is read-only. It checks the app structure, managed rules, and common local artifacts that are tracked or exposed to Git. `FAIL` returns a nonzero exit code for definite violations. `REVIEW` identifies paths that need context or reports when Git exclusions could not be verified. Give the skill the change list or Git baseline when reviewing a completed app change.

## Test a local checkout

Run `npm pack` in this repository. From the host project root, use the resulting tarball as the package source.

```bash
npx --yes 'file:/absolute/path/to/air-app-standard-template-0.1.0.tgz' --target .
```

To initialize or check the app with this tarball, add `init` or `check` before `--target .`.
