# App file management

Place files according to what owns and uses them. `app/` is the application workspace within the host project.

| Path | Files that belong here |
| --- | --- |
| `app/README.md` | English purpose, setup, run, and test instructions as implementation makes them available |
| `app/src/` | Application entry points, UI, API, services, runtime templates, and runtime migrations |
| `app/tests/` | Unit, integration, and end-to-end tests and small synthetic test fixtures |
| `app/assets/` | Static images, icons, fonts, and other distributable application assets |
| `app/config/` | Shareable application settings and example configurations with placeholder values |
| `app/scripts/` | Developer and delivery scripts for setup, builds, maintenance, and deployment |
| `app/docs/` | English app architecture, API documentation, design notes, and operating instructions |
| `app/.local/` | Optional machine-local data, logs, and temporary output |

## Tool-required paths

Keep dependency manifests, lockfiles, and tool-discovered configuration in `app/` when they govern the application. Examples include `package.json`, `package-lock.json`, `pyproject.toml`, `uv.lock`, `Dockerfile`, and `tsconfig.json`. Keep an environment example in `app/config/` unless a workflow expects `.env.example` at the app root. Use placeholders in every example.

When a framework requires another top-level file or directory, record the path and the tooling reason in `app/README.md`. Follow the host project's conventions for shared tooling, such as repository-wide CI, that must live at the project root.

## Local files and shared inputs

Keep real `.env` files, credentials, virtual environments, installed dependencies, build output, test reports, and caches out of source control. The scaffold's `app/.gitignore` covers common paths. Extend it for additional local output from the selected stack. Keep credentials in environment variables or the project's approved local secret store.

Leave shared or research data, research source code, project-level governance, and DVC metadata in the directories governed by Nayoshi or MiliFrame. The app can consume shared inputs through configuration. Preserve the host project's data and versioning rules.

## Development handoff

Use `app-check` to check the scaffold and application file paths. Review the files changed for this app against this guide, including any application files added outside `app/` and any tool-required exceptions. Update the README with reproducible setup, run, and test commands when those commands exist.
