import process from "node:process";
import { cancel } from "@clack/prompts";
import colors from "ansi-colors";
import { SOutputPromptText } from "@opticore-installer/domains/services/prompts/text/outputPromptText.service";
import { CDbNameLabel as label } from "@opticore-installer/core/abstractions/enums/constants/dbNameLabel.constant";
import { SOutputPromptPassword } from "@opticore-installer/domains/services/prompts/password/outputPromptPassword.service";
import { IPromptTextServiceParams } from "@opticore-installer/core/abstractions/interfaces/prompts/promptTextServiceParams.interface";
import { CDatabaseNamePattern } from "@opticore-installer/domains/services/sqlIdentifier.service";

/** Host name, FQDN or IPv4 address (1 to 253 characters, labels of 1 to 63 characters, no leading/trailing dash). */
export const CDatabaseHostPattern: string = "^(?=.{1,253}$)[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*$";



/**
 *
 */
export class SPromptsDBCredentials {
    private readonly projectPath: string;

    constructor(projectPath: string) {
        this.projectPath = projectPath;
    }

    public async promptTextDatabaseUser(): Promise<string | ((arg: IPromptTextServiceParams) => never)> {
        const user: string | ((arg: IPromptTextServiceParams) => never) = await SOutputPromptText(
            label.messageDBUser,
            label.placeholderDBUser,
            label.dbUserInvalidValue,
            label.dbUserBadPattern,
            "^[^\\r\\n]+$",
            this.projectPath
        );

        if (user instanceof Function){
            cancel(colors.bgRed(colors.white('  Operation cancelled  ')));
            process.exit(130);
        } else {
            return user;
        }
    }

    public async promptPasswordDatabasePWD() {
        const password = await SOutputPromptPassword(
            label.messageDBPwd
        );

        if (password instanceof Function){
            cancel(colors.bgRed(colors.white('  Operation cancelled  ')));
            process.exit(130);
        } else {
            return password;
        }
    }

    public async promptTextDatabaseHost(): Promise<string | ((arg: IPromptTextServiceParams) => never)> {
        const host: string | ((arg: IPromptTextServiceParams) => never) = await SOutputPromptText(
            label.messageDBHost,
            label.placeholderDBHost,
            label.dbHostInvalidValue,
            label.dbHostBadPattern,
            // A host name ("localhost", "db"), an FQDN ("db.example.com") or an IPv4 address ("127.0.0.1"):
            // dot-separated labels of letters, digits and inner dashes. It used to accept letters only.
            CDatabaseHostPattern,
            this.projectPath
        );

        if (host instanceof Function) {
            cancel(colors.bgRed(colors.white('  Operation cancelled  ')));
            process.exit(130);
        } else {
            return host;
        }
    }

    public async promptTextDatabasePort(): Promise<string | ((arg: IPromptTextServiceParams) => never)> {
        const port: string | ((arg: IPromptTextServiceParams) => never) = await SOutputPromptText(
            label.messageDBPort,
            label.placeholderDBPort,
            label.dbPortInvalidValue,
            label.dbPortBadPattern,
            "^[0-9]+$",
            this.projectPath
        );

        if (port instanceof Function) {
            cancel(colors.bgRed(colors.white('  Operation cancelled  ')));
            process.exit(130);
        } else {
            return port;
        }
    }

    public async promptTextDatabaseName(): Promise<string | ((arg: IPromptTextServiceParams) => never)> {
        const dbName: string | ((arg: IPromptTextServiceParams) => never) = await SOutputPromptText(
            label.messageDBName,
            label.placeholderDBName,
            label.dbNameInvalidValue,
            label.dbNameBadPattern,
            CDatabaseNamePattern,
            this.projectPath
        );

        if (dbName instanceof Function) {
            cancel(colors.bgRed(colors.white('  Operation cancelled  ')));
            process.exit(130);
        } else {
            return dbName;
        }
    }
}