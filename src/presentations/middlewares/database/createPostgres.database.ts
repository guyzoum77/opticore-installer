import { Client } from "pg";
import { PPostgres } from "@opticore-installer/core/config/paramters/postgres.paramaters";
import { handledPostgresException } from "@opticore-installer/applications/exceptions/handledPostgres.exception";
import { IPostgresDBParams } from "@opticore-installer/core/abstractions/types/params/postgresDBParams.type";
import { SQuotePostgresIdentifier } from "@opticore-installer/domains/services/sqlIdentifier.service";


/**
 *
 * @param arg
 */
export async function createPostgresDatabase(arg: IPostgresDBParams): Promise<void> {
    try {
        const client: Client = new Client(PPostgres(arg) as IPostgresDBParams);
        await client.connect();
        // The name is validated and quoted: it can never inject SQL.
        await client.query(`CREATE DATABASE ${SQuotePostgresIdentifier(arg.database as string)};`);
        await client.end();
    } catch (err: any) {
        handledPostgresException(arg, err);
    }
}