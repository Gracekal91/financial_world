import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

import type { AuthenticatedUser } from '../interfaces/authenticated-user.interface';

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(private readonly jwtService: JwtService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<
            Request & { user?: AuthenticatedUser }
        >();

        const token = this.extractToken(request);

        if (!token) {
            throw new UnauthorizedException('Access token is required');
        }

        try {
            const payload =
                await this.jwtService.verifyAsync<AuthenticatedUser>(token);

            if (
                typeof payload.sub !== 'string' ||
                payload.sub.trim().length === 0 ||
                !Number.isSafeInteger(payload.iat) ||
                !Number.isSafeInteger(payload.exp)
            ) {
                throw new UnauthorizedException('Invalid token payload');
            }

            request.user = payload;

            return true;
        } catch {
            throw new UnauthorizedException(
                'Invalid or expired access token',
            );
        }
    }

    private extractToken(request: Request): string | undefined {
        const authorization = request.headers.authorization;

        if (!authorization) {
            return undefined;
        }

        const [type, token, ...remaining] = authorization.split(' ');

        if (
            type?.toLowerCase() !== 'bearer' ||
            !token ||
            remaining.length > 0
        ) {
            return undefined;
        }

        return token;
    }
}