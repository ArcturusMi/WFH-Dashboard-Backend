import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthModule } from './services/health/health.module';
import { AuthModule } from './services/auth/auth.module';
import { RecordsModule } from './services/records/records.module';
import { UsersModule } from './services/users/users.module';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        TypeOrmModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                type: 'mysql',
                host: config.getOrThrow<string>('DB_HOST'),
                port: Number(config.getOrThrow<string>('DB_PORT')),
                username: config.getOrThrow<string>('DB_USER'),
                password: config.getOrThrow<string>('DB_PASSWORD'),
                database: config.getOrThrow<string>('DB_NAME'),
                autoLoadEntities: true,
                synchronize: false,
            }),
        }),
        UsersModule,
        AuthModule,
        HealthModule,
        RecordsModule,
    ],
})
export class AppModule {}
