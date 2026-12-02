## Application development

- Follow the [app file management standard](app/docs/file-management.md) before adding application files.
- Put app code, tests, assets, shareable configuration, development scripts, and app docs under `app/`. Keep shared research code, project-wide documentation, and datasets in the host project directories.
- Record the app's setup, run, and test commands in English in `app/README.md` as they become available. Keep local secrets, caches, and generated artifacts out of source control.
- Run `app-check` after application development and before handoff. Review the changed files for ownership as part of that check.
