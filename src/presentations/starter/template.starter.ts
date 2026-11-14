import fs from "fs";
import path from "path";
import { promisify } from "util";
import { CGeneralMsg } from "@opticore-installer/core/abstractions/enums/constants/generalMsg.constant";
import { ULogInfo } from "@opticore-installer/utils/logInfo.util";
import { ULogError } from "@opticore-installer/utils/logError.util";
import { TTemplateStarter } from "@opticore-installer/core/abstractions/types/others/templateStarter.type";


/**
 *
 * @param projectName
 * path.normalize(): This function is used to normalize the path, removing any redundant
 * separators and resolving relative paths. This ensures that the path is in a consistent format.
 *
 * Security: the name must be a single directory name (no "/", "\\", "..", absolute path) so the
 * project is always created directly inside the current directory, and an existing directory is
 * never touched (it used to be deleted recursively): the installer stops instead.
 */
export const templateStarter: (projectName: string) => Promise<TTemplateStarter> = async(projectName: any): Promise<TTemplateStarter> => {
    const mkdir = promisify(fs.mkdir);
    if (projectName) {
        const currentPath: string = process.cwd();
        if (typeof projectName !== "string" || !/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(projectName)) {
            ULogError(CGeneralMsg.projectNameBadPattern);
            process.exit(1);
        }
        const projectPath: string = path.join(currentPath, projectName);
        if (path.dirname(projectPath) !== path.normalize(currentPath)) {
            ULogError(CGeneralMsg.projectNameBadPattern);
            process.exit(1);
        }
        if (fs.existsSync(projectPath)) {
            // Never delete what is already there: it belongs to the user.
            ULogInfo(`${projectName} ${CGeneralMsg.existingProject}`)
            process.exit(1);
        } else {
            fs.mkdirSync(projectPath);
        }

        const normalizedPath: string = path.normalize(projectPath);
        await mkdir(normalizedPath, { recursive: true });

        const normalizedCurrentPath: string = path.normalize(currentPath);
        await mkdir(normalizedCurrentPath, { recursive: true });

        return { normalizedCurrentPath, normalizedPath }
    } else {
        ULogError(CGeneralMsg.wrong);
        process.exit();
    }
}