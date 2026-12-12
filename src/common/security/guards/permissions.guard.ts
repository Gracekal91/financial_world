import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Inject,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';

import {
    PERMISSIONS_KEY,
} from '../decorators/require-permissions.decorator';

import {
    AUTHORIZATION_SERVICE,
} from '../interfaces/authorization-service.interface';

import type {
    AuthorizationService,
} from '../interfaces/authorization-service.interface';

import type {
    AuthenticatedUser,
} from '../interfaces/authenticated-user.interface';

import type { Permission } from '../permissions/permission.enum';

@Injectable()
export class PermissionsGuard implements CanActivate {
    constructor(
        private readonly reflector: Reflector,

        @Inject(AUTHORIZATION_SERVICE)
        private readonly authorizationService: AuthorizationService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const permissions =
            this.reflector.getAllAndMerge<Permission[]>(
                PERMISSIONS_KEY,
                [context.getHandler(), context.getClass()],
            );

        if (!permissions?.length) {
            throw new ForbiddenException(
                'No permissions configured for this resource',
            );
        }

        const request = context.switchToHttp().getRequest<
            Request & { user?: AuthenticatedUser }
        >();

        if (!request.user) {
            throw new UnauthorizedException();
        }

        const worldId = request.params.worldId;

        if (typeof worldId !== 'string' || !worldId.trim()) {
            throw new ForbiddenException(
                'Financial world context is required',
            );
        }

        const allowed =
            await this.authorizationService.hasPermissions(
                request.user.sub,
                worldId,
                permissions,
            );

        if (!allowed) {
            throw new ForbiddenException('Insufficient permissions');
        }

        return true;
    }
}