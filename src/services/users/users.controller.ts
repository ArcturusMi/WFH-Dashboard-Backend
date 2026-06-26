import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateUserRequest } from './user.models';
import { UserRole } from './user-role.enum';
import { UsersService } from './users.service';

@Controller()
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    @Roles(UserRole.Admin)
    @Post('/users/normal')
    createNormalEmployee(@Body() createUserRequest: CreateUserRequest) {
        return this.usersService.createNormalEmployee(createUserRequest);
    }

    @Roles(UserRole.Admin)
    @Get('/users/normal')
    findAllNormalEmployees() {
        return this.usersService.findAllNormalEmployees();
    }

    @Roles(UserRole.Admin)
    @Get('/admin/users')
    findAllNormalEmployeesForAdmin() {
        return this.usersService.findAllNormalEmployees();
    }
}
