/**
 * Only unscoped "opticore-*" npm package names are looked up; anything else (shell metacharacters,
 * spaces, options such as "--registry") is refused before reaching the `npm view` command line.
 */
const OPTICORE_PACKAGE_NAME: RegExp = /^opticore-[a-z0-9][a-z0-9._-]{0,200}$/;

/**
 * Tells whether a dependency name is an Opticore package name that is safe to pass to `npm view`.
 * @param {string} pkgName - The package name read from the template's package.json.
 * @returns {boolean} - True when the name is a plain "opticore-*" npm package name.
 */
export const IsSafeOpticorePackageName = (pkgName: string): boolean => {
    return typeof pkgName === "string" && OPTICORE_PACKAGE_NAME.test(pkgName);
};

/**
 * Returns the latest published version of an Opticore package, or null.
 * The name comes from the cloned template's package.json, so it is validated first:
 * an unsafe name never reaches the shell command and yields null.
 * @param {Function} exec - A promisified `child_process.exec`.
 * @param {string} pkgName - The package name.
 * @returns {Promise<string | null>} - The latest version, or null when unknown or refused.
 */
export const GetLatestVersion = async (exec: Function, pkgName: string): Promise<string | null> => {
    if (!IsSafeOpticorePackageName(pkgName)) {
        return null;
    }
    try {
        const { stdout } = await exec(`npm view ${pkgName} version`);
        const version: string = String(stdout).trim();
        return /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(version) ? version : null;
    } catch {
        return null;
    }
};
