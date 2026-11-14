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

### Module formats (ESM / CommonJS)

| Entry | Formats | Notes |
|---|---|---|
| `opticore-installer` (the `opticore-new` bin) | **ESM only** | Importing it starts the interactive installer; it is not a library. `require("opticore-installer")` fails with `ERR_PACKAGE_PATH_NOT_EXPORTED`. |
| `opticore-installer/lib` | ESM + CommonJS | Programmatic API without side effect: `import { installerCore } from "opticore-installer/lib"` or `require("opticore-installer/lib")`. |
