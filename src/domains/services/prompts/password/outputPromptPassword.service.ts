import {SPromptPassword} from "@opticore-installer/domains/services/prompts/password/promptPassword.service";
import {SValidate} from "@opticore-installer/domains/services/validate.service";

/**
 * At least one non-separator character, on a single line. Must be compiled with the "u" flag: without it "\P{Z}"
 * was read as the literal characters "P{Z}" and passwords made of other characters (e.g. "#!$%") were refused.
 */
export const CDatabasePasswordPattern: string = "^(?=.*\\P{Z})[^\\r\\n\\u0000]+$";


/**
 *
 * @param message
 * @constructor
 */
export const SOutputPromptPassword = async (message: string) => {
    return await SPromptPassword({
        message: message,
        mask: "*",
        validate: (value: string | undefined): string | undefined => SValidate(
            value,
            "The password is required",
            "The password can not be blank or span several lines",
            CDatabasePasswordPattern,
            "u"
        )
    });
}
