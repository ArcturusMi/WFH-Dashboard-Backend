import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
    OneToMany,
} from 'typeorm';
import { Record } from '../../records/entities/record.entity';
import { UserRole } from '../user-role.enum';

@Entity({ name: 'users' })
export class User {
    @PrimaryGeneratedColumn({ name: 'user_id', unsigned: true })
    userId: number;

    @Column({ name: 'name', type: 'varchar', length: 150 })
    name: string;

    @Column({ name: 'email', type: 'varchar', length: 255, unique: true })
    email: string;

    @Column({ name: 'password_hash', type: 'varchar', length: 255 })
    passwordHash: string;

    @Column({
        name: 'user_role',
        type: 'enum',
        enum: UserRole,
    })
    userRole: UserRole;

    @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
    updatedAt: Date;

    @OneToMany(() => Record, (record) => record.user)
    records: Record[];
}
