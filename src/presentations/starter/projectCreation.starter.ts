import { Ora } from "ora";
import path from "path";
import fs from "fs";
import cp from "child_process";
import { endingMessageInfo } from "@opticore-installer/utils/console/endingMessage.info";
import { promisify } from "util";
import { TOra } from "@opticore-installer/core/abstractions/types/others/ora.type";
import { TRemovePath } from "@opticore-installer/core/abstractions/types/others/removePath.type";
import { UpdateOpticoreDeps } from "@opticore-installer/applications/services/updateDependencies.service";
import { CTemplateRef } from "@opticore-installer/core/abstractions/enums/constants/projectTemplatePath.constant";
import { confirm } from "@clack/prompts";

export interface IProjectCreationOptions {
    /** Tag or branch to clone (default: OPTICORE_TEMPLATE_REF, then CTemplateRef, then the default branch). */
    ref?: string | null;
    /** Install opticore-cli globally without asking (true) or never (false). Default: ask, "no" when not interactive. */
    installCli?: boolean;
    /** Run npm with --ignore-scripts (dependencies' install scripts are not executed). Default: false. */
    ignoreScripts?: boolean;
}

/** A git tag or branch name: no leading dash (never read as an option), no "..", no whitespace or shell characters. */
const GIT_REF: RegExp = /^[A-Za-z0-9][A-Za-z0-9._\/-]{0,199}$/;

/**
 * Returns the template ref to clone: OPTICORE_TEMPLATE_REF when set, otherwise CTemplateRef (null: default branch).
 * @returns {string | null} - The ref, or null.
 */
export const STemplateRef = (): string | null => {
    const fromEnv: string | undefined = process.env.OPTICORE_TEMPLATE_REF?.trim();
    return fromEnv ? fromEnv : CTemplateRef;
};

/**
 * Builds the `git clone` arguments for a template, pinned to `ref` when given.
 * @param {string} gitRepo - Template repository (https URL).
 * @param {string} destination - Directory of the new project.
 * @param {string | null} ref - Tag or branch, or null for the default branch.
 * @returns {string[]} - The arguments for execFile("git", ...).
 * @throws {Error} - When the URL is not https or the ref is not a plain tag/branch name.
 */
export const SGitCloneArgs = (gitRepo: string, destination: string, ref?: string | null): string[] => {
    if (!/^https:\/\/[^\s]+$/.test(gitRepo)) {
        throw new Error(`Refusing to clone a non-https repository: ${JSON.stringify(gitRepo)}`);
    }
    if (ref && (!GIT_REF.test(ref) || ref.includes(".."))) {
        throw new Error(`Refusing an invalid template ref: ${JSON.stringify(ref)}`);
    }
    const pin: string[] = ref ? ["--branch", ref] : [];
    // "--" ends git's options: neither the URL nor the path can be read as an option.
    return ["clone", "--depth", "1", "--quiet", ...pin, "--", gitRepo, destination];
};

/**
 * Asks before installing opticore-cli globally (a global install runs code outside the project).
 * Defaults to "no", and never asks when stdin/stdout is not a terminal (CI, scripts): the answer is then "no".
 * @param {boolean} interactive - Whether a terminal is attached.
 * @returns {Promise<boolean>} - True only on an explicit "yes".
 */
export const SAskGlobalCliInstall = async (
    interactive: boolean = Boolean(process.stdin.isTTY && process.stdout.isTTY)
): Promise<boolean> => {
    if (!interactive) {
        return false;
    }
    const answer: boolean | symbol = await confirm({
        message: "Install the opticore CLI globally (npm install -g opticore-cli@latest)?",
        initialValue: false,
    });
    return answer === true;
};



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
 * @param {IProjectCreationOptions} options - Template ref, global CLI install, npm --ignore-scripts.
 */
export const SProjectCreation = async (
    gitRepo: string,
    projectPath: string,
    currentPath: string,
    projectName: string,
    options: IProjectCreationOptions = {}
) => {
    let ora: TOra = (await import("ora")).default;
    const exec = promisify(cp.exec);
    const execFile = promisify(cp.execFile);
    const rm: TRemovePath = promisify(fs.rm);

    const gitSpinner: Ora = ora("Downloading files and project creation").start();
    try {
        const escapedPath: string = SUnescapeShellPath(projectPath);
        const ref: string | null = options.ref !== undefined ? options.ref : STemplateRef();
        await execFile("git", SGitCloneArgs(gitRepo, escapedPath, ref));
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
        // The template's package-lock.json is kept: npm reconciles it with the updated opticore-* ranges and keeps
        // every other dependency at the version (and integrity hash) the template was tested with.

        const ignoreScripts: string = options.ignoreScripts ? " --ignore-scripts" : "";
        await exec(`npm uninstall${ignoreScripts} ora ansi-colors cli-spinner dotenv gradient-string util tsup path fs node ts-node tslib @types/cli-spinner @clack/prompts`);
        cleanSpinner.succeed();

        const npmSpinner = ora("Installing dependencies").start();
        await exec(`npm install${ignoreScripts}`);
        npmSpinner.succeed();

        const installCli: boolean = options.installCli ?? await SAskGlobalCliInstall();
        if (installCli) {
            const cliSpinner = ora("Installing opticore CLI globally").start();
            try {
                await exec("npm install -g opticore-cli@latest");
                cliSpinner.succeed();
            } catch {
                cliSpinner.fail("Could not install opticore-cli globally, run 'npm install -g opticore-cli@latest' manually");
            }
        } else {
            console.log("To install the opticore CLI later, run: npm install -g opticore-cli@latest");
        }

        fs.writeFileSync(path.join(escapedPath, ".npmrc"), "loglevel=silent\n");

        endingMessageInfo(projectName);
    } catch (err: any) {
        console.log("err is : ", err);
        process.exit();
    }
}