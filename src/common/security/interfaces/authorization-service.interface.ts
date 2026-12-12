import type { Permission } from '../permissions/permission.enum';

export const AUTHORIZATION_SERVICE = Symbol(
    'AUTHORIZATION_SERVICE',
);

export interface AuthorizationService {
    hasPermissions(
        userId: string,
        worldId: string,
        permissions: readonly Permission[],
    ): Promise<boolean>;
}