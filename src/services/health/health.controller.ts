import { Controller, Get } from '@nestjs/common';
import { HealthService } from './health.service';

@Controller('/health')
export class HealthController {
    constructor(private readonly healthService: HealthService) {}

    @Get('/')
    getHealth() {
        return {
            status: 'ok',
            service: 'dexa-wfh-dashboard-backend',
            timestamp: new Date().toISOString(),
        };
    }

    @Get('/database')
    getDatabaseHealth() {
        return this.healthService.getDatabaseHealth();
    }
}
