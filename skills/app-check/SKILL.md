---
name: app-check
description: Verify app file-management compliance after development in an AIR-Standard-Template (Nayoshi) or MiliFrame project. Check application file placement, framework exceptions, agent rules, and local artifacts. Use at app development handoff or when asked to audit the app layout.
---

# Check app file management

1. Identify the host project root. Read `app/docs/file-management.md` and `app/README.md`. Use the [bundled standard](../app-initialize/assets/app/docs/file-management.md) if the project guide is missing.
2. Run the read-only checker shipped with the companion `app-initialize` skill. Resolve the path from this `SKILL.md` and pass the absolute project root.

   ```bash
   node "<skill-directory>/../app-initialize/scripts/check.mjs" "<project-root>"
   ```

3. Review the app's development changes against the standard. Use the available patch, Git changes from the development baseline, or the change list from the current session. Check that app-specific changes belong in `app/`, that changed app files sit in the right subdirectory, and that any framework-required root paths have a reason in `app/README.md`. Verify that the README gives English setup, run, and test instructions for the commands that now exist. Preserve legitimate shared research or repository-wide changes. If the development changes are unavailable, state the scope you could verify.
4. Report whether the reviewed changes comply, the exact paths and expected locations for any findings, and checks you could not verify. This skill is read-only. Inspect paths and ignore status without opening private environment or credential files.
