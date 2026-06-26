import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class HealthService {
    constructor(private readonly dataSource: DataSource) {}

    async getDatabaseHealth() {
        try {
            const [result] = await this.dataSource.query('SELECT 1 AS ok');

            return {
                status: 'ok',
                database: 'mysql',
                result,
                timestamp: new Date().toISOString(),
            };
        } catch (error) {
            throw new ServiceUnavailableException({
                status: 'error',
                database: 'mysql',
                message: 'Database connection failed',
            });
        }
    }
}
