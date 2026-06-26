import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { Record } from './record.entity';

@Entity({ name: 'evidences' })
export class Evidence {
    @PrimaryGeneratedColumn({ name: 'evidence_id', unsigned: true })
    evidenceId: number;

    @Column({ name: 'record_id', type: 'int', unsigned: true })
    recordId: number;

    @Column({ name: 'file_path', type: 'varchar', length: 500 })
    filePath: string;

    @Column({ name: 'original_name', type: 'varchar', length: 255 })
    originalName: string;

    @Column({ name: 'mime_type', type: 'varchar', length: 100 })
    mimeType: string;

    @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
    updatedAt: Date;

    @ManyToOne(() => Record, (record) => record.evidences, {
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    })
    @JoinColumn({ name: 'record_id', referencedColumnName: 'recordId' })
    record: Record;
}
