import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { LoginRequest } from './auth.models';
import { AuthService } from './auth.service';
import { CurrentUser } from './decorators/current-user.decorator';
import { AuthenticatedUser } from './models/authenticated-user.model';

@Controller('/auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post('/login')
    login(@Body() loginRequest: LoginRequest) {
        return this.authService.login(loginRequest);
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('/me')
    getCurrentUser(@CurrentUser() user: AuthenticatedUser) {
        return user;
    }
}
