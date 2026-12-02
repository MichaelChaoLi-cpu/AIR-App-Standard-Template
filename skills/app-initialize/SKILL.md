---
name: app-initialize
description: Add the standard app/ workspace, English file management guide, and application rules to an existing AIR-Standard-Template (Nayoshi) or MiliFrame project. Use when asked to initialize an application workspace.
---

# Initialize the app workspace

1. Identify the existing project root from the request and the project's local instructions. Use the host project root even if the current working directory is a subdirectory.
2. Run the bundled initializer with Node.js. Resolve the script path relative to this `SKILL.md` and pass the absolute project root.

   ```bash
   node "<skill-directory>/scripts/init.mjs" "<project-root>"
   ```

3. Report the `app/` path, the English README and file management guide, and the managed blocks in root `AGENTS.md` and `CLAUDE.md`. If the initializer reports a conflict, show the path. For an older standard layout, rerunning adds newly required paths and keeps existing application content.

Follow the [file management standard](assets/app/docs/file-management.md) for application ownership and framework-required paths. Use `app-check` to verify the layout after development.
