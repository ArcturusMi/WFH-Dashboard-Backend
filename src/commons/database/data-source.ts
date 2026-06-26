import 'dotenv/config';
import { DataSource } from 'typeorm';

function getRequiredEnv(key: string): string {
    const value = process.env[key];

    if (!value) {
        throw new Error(`Missing required environment variable: ${key}`);
    }

    return value;
}

export default new DataSource({
    type: 'mysql',
    host: getRequiredEnv('DB_HOST'),
    port: Number(getRequiredEnv('DB_PORT')),
    username: getRequiredEnv('DB_USER'),
    password: getRequiredEnv('DB_PASSWORD'),
    database: getRequiredEnv('DB_NAME'),
    entities: ['src/services/**/*.entity.ts'],
    migrations: ['src/commons/database/migrations/*.ts'],
    synchronize: false,
});
