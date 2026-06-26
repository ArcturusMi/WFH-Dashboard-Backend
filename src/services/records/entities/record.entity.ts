import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Evidence } from './evidence.entity';

@Entity({ name: 'records' })
export class Record {
    @PrimaryGeneratedColumn({ name: 'record_id', unsigned: true })
    recordId: number;

    @Column({ name: 'user_id', type: 'int', unsigned: true })
    userId: number;

    @Column({ name: 'description', type: 'text', nullable: true })
    description: string | null;

    @Column({ name: 'wfh_date', type: 'date' })
    wfhDate: string;

    @Column({ name: 'wfh_start_time', type: 'time' })
    wfhStartTime: string;

    @Column({ name: 'wfh_end_time', type: 'time' })
    wfhEndTime: string;

    @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
    updatedAt: Date;

    @ManyToOne(() => User, (user) => user.records, {
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
    })
    @JoinColumn({ name: 'user_id', referencedColumnName: 'userId' })
    user: User;

    @OneToMany(() => Evidence, (evidence) => evidence.record)
    evidences: Evidence[];
}
