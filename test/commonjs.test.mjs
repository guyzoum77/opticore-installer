// Regression: the CommonJS build crashed at load because chalk 6 is ESM-only
// ("Cannot read properties of undefined (reading 'hex')"). The "opticore-new" bin ("." export) is now
// ESM only; the programmatic "./lib" entry stays dual. Runs the BUILT package in child processes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Runs a script in a fresh Node process from the package root. */
function node(args) {
    return spawnSync(process.execPath, args, { cwd: ROOT, encoding: "utf8", input: "", timeout: 20000, env: { ...process.env, CI: "1" } });
}

test("require() of ./lib loads", () => {
    const res = node(["-e", 'const m = require("opticore-installer/lib"); if (typeof m.installerCore !== "function" || typeof m.SValidate !== "function") process.exit(2);']);
    assert.equal(res.status, 0, res.stderr);
});

test("import() of ./lib exposes the same API as require()", () => {
    const res = node(["--input-type=module", "-e", 'import { createRequire } from "node:module"; const esm = await import("opticore-installer/lib"); const cjs = createRequire(process.cwd() + "/")("opticore-installer/lib"); process.stdout.write(String(JSON.stringify(Object.keys(esm).sort()) === JSON.stringify(Object.keys(cjs).sort())));']);
    assert.equal(res.status, 0, res.stderr);
    assert.equal(res.stdout.trim(), "true");
});

test("the bin entry has no CommonJS condition (it cannot be required by mistake)", () => {
    const res = node(["-e", 'require("opticore-installer")']);
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /ERR_PACKAGE_PATH_NOT_EXPORTED/);
    assert.equal(fs.existsSync(path.join(ROOT, "dist", "index.cjs")), false);
    assert.match(fs.readFileSync(path.join(ROOT, "dist", "index.mjs"), "utf8"), /^#!\/usr\/bin\/env node/);
});
