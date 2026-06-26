import {
    IsEmail,
    IsNotEmpty,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';
import { UserRole } from './user-role.enum';

export class CreateUserRequest {
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    name: string;

    @IsEmail()
    @MaxLength(255)
    email: string;

    @IsString()
    @MinLength(8)
    @MaxLength(72)
    password: string;
}

export class UserResponse {
    userId: number;
    name: string;
    email: string;
    userRole: UserRole;
    createdAt: Date;
}
