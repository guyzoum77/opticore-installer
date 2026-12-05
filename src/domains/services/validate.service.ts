import {TSValidate} from "@opticore-installer/core/abstractions/types/others/svalidate.type";


/**
 *
 * @param value
 * @param messageInvalidValue
 * @param messageBadPattern
 * @param regex
 * @param flags - RegExp flags, e.g. "u" for a pattern using Unicode property escapes (\p{...}).
 * @constructor
 */
export const SValidate = (value: any,
                          messageInvalidValue: string,
                          messageBadPattern: string,
                          regex?: string,
                          flags?: string) => {

    let pattern: RegExp = new RegExp(regex!, flags);
    if (!value) {
        return messageInvalidValue;
    }
    if (!pattern.test(value)) {
        return messageBadPattern;
    }
}