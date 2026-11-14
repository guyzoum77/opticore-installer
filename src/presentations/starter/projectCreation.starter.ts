import { Ora } from "ora";
import path from "path";
import fs from "fs";
import cp from "child_process";
import { endingMessageInfo } from "@opticore-installer/utils/console/endingMessage.info";
import { promisify } from "util";
import { TOra } from "@opticore-installer/core/abstractions/types/others/ora.type";
import { TRemovePath } from "@opticore-installer/core/abstractions/types/others/removePath.type";
import { UpdateOpticoreDeps } from "@opticore-installer/applications/services/updateDependencies.service";



/**
 * Turns a path that was wrapped by SShellEscape (legacy callers) back into the raw path.
 * A raw path is returned unchanged.
 * @param {string} value - A raw path or a shell-escaped one.
 * @returns {string} - The raw path.
 */
export const SUnescapeShellPath = (value: string): string => {
    const quoted: RegExpMatchArray | null = value.match(/^"(.*)"$/s);
    return quoted ? quoted[1].replace(/\\(["$`\\])/g, "$1") : value;
};

/**
 * Clones the project template into projectPath, cleans it and installs its dependencies.
 * Security: the repository URL and the paths are passed to git as separate arguments
 * (`execFile`, no shell), so a path or URL containing shell metacharacters cannot inject commands;
 * only `https://` repository URLs are accepted. projectPath/currentPath may be raw paths (preferred)
 * or the legacy SShellEscape-wrapped form.
 * @param {string} gitRepo - Template repository (https URL).
 * @param {string} projectPath - Directory of the new project.
 * @param {string} currentPath - Directory the installer was launched from.
 * @param {string} projectName - Name of the new project.
 */
export const SProjectCreation = async (gitRepo: string, projectPath: string, currentPath: string, projectName: string) => {
    let ora: TOra = (await import("ora")).default;
    const exec = promisify(cp.exec);
    const execFile = promisify(cp.execFile);
    const rm: TRemovePath = promisify(fs.rm);

    const gitSpinner: Ora = ora("Downloading files and project creation").start();
    try {
        if (!/^https:\/\/[^\s]+$/.test(gitRepo)) {
            throw new Error(`Refusing to clone a non-https repository: ${JSON.stringify(gitRepo)}`);
        }
        const escapedPath: string = SUnescapeShellPath(projectPath);
        // "--" ends git's options: neither argument can be read as an option.
        await execFile("git", ["clone", "--depth", "1", "--quiet", "--", gitRepo, escapedPath]);
        gitSpinner.succeed();

        const cleanSpinner = ora("Removing useless files").start();
        await rm(path.join(escapedPath, ".git"), {recursive: true, force: true});

        process.chdir(escapedPath);

        const pkgPath: string = path.join(escapedPath, "package.json");
        const pkg: any = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));

        if (pkg.dependencies?.["opticore-feature-module"]) {
            pkg.dependencies["opticore-feature-component"] = pkg.dependencies["opticore-feature-module"];
            delete pkg.dependencies["opticore-feature-module"];
        }

        if (pkg.dependencies) {
            pkg.dependencies = await UpdateOpticoreDeps(exec, pkg.dependencies);
        }
        if (pkg.devDependencies) {
            pkg.devDependencies = await UpdateOpticoreDeps(exec, pkg.devDependencies);
        }

        fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 4));
        const lockPath: string = path.join(escapedPath, "package-lock.json");
        if (fs.existsSync(lockPath)) {
            fs.unlinkSync(lockPath);
        }

        await exec("npm uninstall ora ansi-colors cli-spinner dotenv gradient-string util tsup path fs node ts-node tslib @types/cli-spinner @clack/prompts");
        cleanSpinner.succeed();

        const npmSpinner = ora("Installing dependencies").start();
        await exec("npm install");
        npmSpinner.succeed();

        const cliSpinner = ora("Installing opticore CLI globally").start();
        try {
            await exec("npm install -g opticore-cli@latest");
            cliSpinner.succeed();
        } catch {
            cliSpinner.fail("Could not install opticore-cli globally, run 'npm install -g opticore-cli@latest' manually");
        }

        fs.writeFileSync(path.join(escapedPath, ".npmrc"), "loglevel=silent\n");

        endingMessageInfo(projectName);
    } catch (err: any) {
        console.log("err is : ", err);
        process.exit();
    }
}