import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { EncryptionService } from './encryption.service';

import { PasswordService } from './password.service';

@Module({
    imports: [
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],

            useFactory: (config: ConfigService) => ({
                secret: config.getOrThrow<string>('security.jwt.secret'),

                signOptions: {
                    algorithm: 'HS256',
                    expiresIn: config.getOrThrow<number>(
                        'security.jwt.accessTtl',
                    ),
                    issuer: config.getOrThrow<string>('security.jwt.issuer'),
                    audience: config.getOrThrow<string>('security.jwt.audience'),
                },

                verifyOptions: {
                    algorithms: ['HS256'],
                    issuer: config.getOrThrow<string>('security.jwt.issuer'),
                    audience: config.getOrThrow<string>('security.jwt.audience'),
                },
            }),
        }),
    ],

    providers: [
        PasswordService,
        JwtAuthGuard,
        EncryptionService,
    ],
    exports: [
        PasswordService,
        JwtModule,
        JwtAuthGuard,
        EncryptionService,
    ],
})
export class SecurityModule {}