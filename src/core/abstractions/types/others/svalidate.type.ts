export type TSValidate = (messageInvalidValue: string,
                          messageBadPattern: string,
                          regex?: string,
                          flags?: string) => (value: string) => (string | undefined);