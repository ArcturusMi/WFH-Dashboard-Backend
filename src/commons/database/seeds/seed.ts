import 'reflect-metadata';
import * as bcrypt from 'bcrypt';
import dataSource from '../data-source';
import { User } from '../../../services/users/entities/user.entity';
import { UserRole } from '../../../services/users/user-role.enum';

const PASSWORD_SALT_ROUNDS = 10;
const DEMO_PASSWORD = 'password123';

const demoUsers = [
    {
        name: 'Admin Dexa',
        email: 'admindexa@example.com',
        userRole: UserRole.Admin,
    },
    {
        name: 'Normal Dexa',
        email: 'normaldexa@example.com',
        userRole: UserRole.Normal,
    },
];

async function seedDemoUsers(): Promise<void> {
    await dataSource.initialize();

    try {
        const usersRepository = dataSource.getRepository(User);
        const passwordHash = await bcrypt.hash(
            DEMO_PASSWORD,
            PASSWORD_SALT_ROUNDS,
        );

        for (const demoUser of demoUsers) {
            const existingUser = await usersRepository.findOne({
                where: { email: demoUser.email },
            });

            const user = existingUser ?? usersRepository.create();

            user.name = demoUser.name;
            user.email = demoUser.email;
            user.passwordHash = passwordHash;
            user.userRole = demoUser.userRole;

            await usersRepository.save(user);
        }

        console.log('Demo users seeded successfully');
        console.log('Admin: admindexa@example.com / password123');
        console.log('Normal: normaldexa@example.com / password123');
    } finally {
        await dataSource.destroy();
    }
}

void seedDemoUsers().catch((error) => {
    console.error('Failed to seed demo users');
    console.error(error);
    process.exitCode = 1;
});
