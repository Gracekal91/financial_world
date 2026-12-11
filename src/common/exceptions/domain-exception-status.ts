import { HttpStatus } from '@nestjs/common';

export const DOMAIN_EXCEPTION_STATUS: Readonly<
    Partial<Record<string, HttpStatus>>
> = {
    INSUFFICIENT_FUNDS: HttpStatus.UNPROCESSABLE_ENTITY,
    ACCOUNT_SUSPENDED: HttpStatus.CONFLICT,
    INSTITUTION_NOT_LICENSED: HttpStatus.FORBIDDEN,
    UNSUPPORTED_CURRENCY: HttpStatus.UNPROCESSABLE_ENTITY,
    WORLD_NOT_FOUND: HttpStatus.NOT_FOUND,
};