/**
 * Programmatic entry point (no side effect, unlike the "opticore-new" bin in index.ts):
 * exposes the installer's building blocks, notably for tests.
 */
export { installerCore } from "@opticore-installer/core/installer.core";
export { templateStarter } from "@opticore-installer/presentations/starter/template.starter";
export {
    SProjectCreation,
    SUnescapeShellPath,
    SGitCloneArgs,
    STemplateRef,
    SAskGlobalCliInstall
} from "@opticore-installer/presentations/starter/projectCreation.starter";
export type { IProjectCreationOptions } from "@opticore-installer/presentations/starter/projectCreation.starter";
export { CDatabasePasswordPattern } from "@opticore-installer/domains/services/prompts/password/outputPromptPassword.service";
export { CDatabaseHostPattern } from "@opticore-installer/domains/services/promptsDBCredentials.service";
export { SShellEscape } from "@opticore-installer/domains/services/shellEscape.service";
export { SValidate } from "@opticore-installer/domains/services/validate.service";
export { SUpdateEnv } from "@opticore-installer/domains/services/updateEnv.service";
export { GetLatestVersion, IsSafeOpticorePackageName } from "@opticore-installer/applications/services/packagesVersion.service";
export { UpdateOpticoreDeps } from "@opticore-installer/applications/services/updateDependencies.service";
export {
    CDatabaseNamePattern,
    SIsSafeDatabaseName,
    SQuoteMySQLIdentifier,
    SQuotePostgresIdentifier
} from "@opticore-installer/domains/services/sqlIdentifier.service";
