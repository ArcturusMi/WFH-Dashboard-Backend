import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { mkdirSync } from 'fs';
import { resolve } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    const config = app.get(ConfigService);

    const uploadDir = resolve(config.getOrThrow<string>('UPLOAD_DIR'));
    mkdirSync(uploadDir, { recursive: true });
    app.useStaticAssets(uploadDir, {
        prefix: '/uploads',
    });

    const corsOrigin = config.getOrThrow<string>('CORS_ORIGIN');
    app.enableCors({
        origin: corsOrigin === '*' ? true : corsOrigin,
        credentials: true,
    });

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }),
    );

    const port = Number(config.getOrThrow<string>('PORT'));
    await app.listen(port);
}

void bootstrap();
