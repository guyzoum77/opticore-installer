import { defineConfig } from "tsdown";

// Same as tsup's skipNodeModulesBundle: every npm import stays external,
// while the "@opticore-installer/*" path alias and local files are bundled.
const deps = { neverBundle: [/^(?!@opticore-installer\/|src\/)(?:@[\w.-]+\/)?[a-z0-9][\w.-]*(?:\/.*)?$/i] };

export default defineConfig([
    {
        // "opticore-new" bin (also the "." export, which starts the installer when imported): ESM only.
        entry: ["src/index.ts"],
        format: ["esm"],
        dts: true,
        shims: true,
        deps,
        clean: true,
        platform: "node",
    },
    {
        // Programmatic "./lib" entry without side effect: dual CommonJS / ESM.
        entry: ["src/lib.ts"],
        format: ["cjs", "esm"],
        dts: true,
        shims: true,
        deps,
        clean: true,
        platform: "node",
    },
]);
