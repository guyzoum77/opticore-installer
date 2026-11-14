/**
 * Allowed shape of a database name typed in the installer: letters, digits, "_", "$" and "-",
 * starting with a letter or "_", at most 63 characters (PostgreSQL's limit, MySQL allows 64).
 */
export const CDatabaseNamePattern: string = "^[A-Za-z_][A-Za-z0-9_$-]{0,62}$";

/**
 * Tells whether a database name matches {@link CDatabaseNamePattern}.
 * @param {unknown} name - The database name to check.
 * @returns {boolean} - True when the name is safe to use as an SQL identifier.
 */
export const SIsSafeDatabaseName = (name: unknown): name is string => {
    return typeof name === "string" && new RegExp(CDatabaseNamePattern).test(name);
};

/**
 * Quotes a MySQL identifier (backticks, inner backticks doubled) after checking it
 * matches {@link CDatabaseNamePattern}, so it can never break out of the identifier.
 * @param {string} name - The identifier to quote.
 * @returns {string} - The quoted identifier.
 * @throws {Error} - When the name is not a safe database name.
 */
export const SQuoteMySQLIdentifier = (name: string): string => {
    if (!SIsSafeDatabaseName(name)) {
        throw new Error(`Invalid database name: ${JSON.stringify(name)}`);
    }
    return "`" + name.replace(/`/g, "``") + "`";
};

/**
 * Quotes a PostgreSQL identifier (double quotes, inner quotes doubled) after checking it
 * matches {@link CDatabaseNamePattern}, so it can never break out of the identifier.
 * @param {string} name - The identifier to quote.
 * @returns {string} - The quoted identifier.
 * @throws {Error} - When the name is not a safe database name.
 */
export const SQuotePostgresIdentifier = (name: string): string => {
    if (!SIsSafeDatabaseName(name)) {
        throw new Error(`Invalid database name: ${JSON.stringify(name)}`);
    }
    return `"${name.replace(/"/g, '""')}"`;
};
