OptiCoreJs Installer
====================

This is the official installer to start new projects based on the OptiCoreJs full-stack framework.

### Creating Opticore V1 projects

**This installer is OptiCoreJS's runner** and newer versions. Create your OptiCoreJS project as follows:

```bash
npm i opticore-installer
opticore-new <projectName>
```

Or without installing it first:

```bash
npx --package=opticore-installer opticore-new <projectName>
```

### What the installer runs

- The template is cloned over https from its GitHub repository, on its default branch. To pin a tag or branch, set
  `OPTICORE_TEMPLATE_REF` (e.g. `OPTICORE_TEMPLATE_REF=v1.2.0 opticore-new my-app`), which runs
  `git clone --branch <ref> --depth 1`.
- The template's `package-lock.json` is kept; only the `opticore-*` dependencies are moved to `^<latest published version>`.
- `npm install` runs the dependencies' install scripts. To skip them, run the installer with
  `npm_config_ignore_scripts=true` (or pass `ignoreScripts: true` to `SProjectCreation`).
- The opticore CLI is installed globally (`npm install -g opticore-cli@latest`) only if you answer yes; the default is
  no, and the question is not asked (answer: no) when no terminal is attached.
- `config/env/.env` is written with mode `600` and quoted values.

### Module formats (ESM / CommonJS)

| Entry | Formats | Notes |
|---|---|---|
| `opticore-installer` (the `opticore-new` bin) | **ESM only** | Importing it starts the interactive installer; it is not a library. `require("opticore-installer")` fails with `ERR_PACKAGE_PATH_NOT_EXPORTED`. |
| `opticore-installer/lib` | ESM + CommonJS | Programmatic API without side effect: `import { installerCore } from "opticore-installer/lib"` or `require("opticore-installer/lib")`. |
