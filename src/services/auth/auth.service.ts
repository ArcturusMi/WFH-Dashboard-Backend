import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { JwtPayload, LoginRequest, LoginResponse } from './auth.models';
import { AuthenticatedUser } from './models/authenticated-user.model';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
    ) {}

    async login(loginRequest: LoginRequest): Promise<LoginResponse> {
        const user = await this.usersService.findByEmail(loginRequest.email);

        if (!user) {
            throw new UnauthorizedException('Invalid email or password');
        }

        const isPasswordValid = await bcrypt.compare(
            loginRequest.password,
            user.passwordHash,
        );

        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid email or password');
        }

        const authenticatedUser = this.toAuthenticatedUser(user);
        const payload: JwtPayload = {
            sub: user.userId,
            email: user.email,
            userRole: user.userRole,
        };

        return {
            accessToken: await this.jwtService.signAsync(payload),
            user: authenticatedUser,
        };
    }

    toAuthenticatedUser(user: User): AuthenticatedUser {
        return {
            userId: user.userId,
            name: user.name,
            email: user.email,
            userRole: user.userRole,
        };
    }
}
