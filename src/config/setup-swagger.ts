import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
    DocumentBuilder,
    SwaggerModule,
} from '@nestjs/swagger';

export function setupSwagger(app: INestApplication): void {
    const config = app.get(ConfigService);

    const enabled =
        config.getOrThrow<boolean>('swagger.enabled');

    const environment =
        config.getOrThrow<string>('app.environment');

    if (!enabled || environment === 'production') {
        return;
    }

    const swaggerConfig = new DocumentBuilder()
        .setTitle('My Small Financial World API')
        .setDescription(
            'A virtual financial ecosystem for banking, fintech integration, financial education and simulation.',
        )
        .setVersion('1.0')
        .addBearerAuth()
        .build();

    const document = SwaggerModule.createDocument(
        app,
        swaggerConfig,
    );

    SwaggerModule.setup('docs', app, document, {
        useGlobalPrefix: true,
        swaggerOptions: {
            persistAuthorization: false,
        },
    });
}