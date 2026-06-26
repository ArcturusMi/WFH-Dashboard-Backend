import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserRequest, UserResponse } from './user.models';
import { UserRole } from './user-role.enum';

@Injectable()
export class UsersService {
    private readonly passwordSaltRounds = 10;

    constructor(
        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,
    ) {}

    async createNormalEmployee(
        createUserDto: CreateUserRequest,
    ): Promise<UserResponse> {
        const existingUser = await this.findByEmail(createUserDto.email);

        if (existingUser) {
            throw new ConflictException('Email is already registered');
        }

        const passwordHash = await bcrypt.hash(
            createUserDto.password,
            this.passwordSaltRounds,
        );

        const user = this.usersRepository.create({
            name: createUserDto.name,
            email: createUserDto.email,
            passwordHash,
            userRole: UserRole.Normal,
        });

        const savedUser = await this.usersRepository.save(user);

        return this.toUserResponse(savedUser);
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.usersRepository.findOne({
            where: { email },
        });
    }

    async findById(userId: number): Promise<User | null> {
        return this.usersRepository.findOne({
            where: { userId },
        });
    }

    async findAllNormalEmployees(): Promise<UserResponse[]> {
        const users = await this.usersRepository.find({
            where: { userRole: UserRole.Normal },
            order: { name: 'ASC', email: 'ASC' },
        });

        return users.map((user) => this.toUserResponse(user));
    }

    async getUserOrFail(userId: number): Promise<User> {
        const user = await this.findById(userId);

        if (!user) {
            throw new NotFoundException('User not found');
        }

        return user;
    }

    async getNormalEmployeeOrFail(userId: number): Promise<User> {
        const user = await this.getUserOrFail(userId);

        if (user.userRole !== UserRole.Normal) {
            throw new BadRequestException(
                'Selected user is not a Normal Employee',
            );
        }

        return user;
    }

    private toUserResponse(user: User): UserResponse {
        return {
            userId: user.userId,
            name: user.name,
            email: user.email,
            userRole: user.userRole,
            createdAt: user.createdAt,
        };
    }
}
