import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { UserRole } from '../users/user-role.enum';
import { AuthenticatedUser } from './models/authenticated-user.model';

export class LoginRequest {
    @IsEmail()
    @MaxLength(255)
    email: string;

    @IsString()
    @MinLength(8)
    @MaxLength(72)
    password: string;
}

export class LoginResponse {
    accessToken: string;
    user: AuthenticatedUser;
}

export class JwtPayload {
    sub: number;
    email: string;
    userRole: UserRole;
}
