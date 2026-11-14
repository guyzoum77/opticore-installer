import colors from "ansi-colors";
import fs from "fs";
import { IPostgresDBParams } from "@opticore-installer/core/abstractions/types/params/postgresDBParams.type";


/**
 *
 * @param arg
 * @param err
 */
export const handledPostgresException = (arg: IPostgresDBParams, err: any): never => {
    console.error(`${colors.red(`An error occurred while creating the database : ${err}`)}`);
    // The installer has already chdir-ed into the project: remove it by its absolute path.
    fs.rmSync(arg.projectPath ?? arg.projectName, { recursive: true, force: true });
    process.exit(0);
}