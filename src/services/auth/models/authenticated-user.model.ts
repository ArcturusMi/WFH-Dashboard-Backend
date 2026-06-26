import { UserRole } from '../../users/user-role.enum';

export class AuthenticatedUser {
    userId: number;
    name: string;
    email: string;
    userRole: UserRole;
}
