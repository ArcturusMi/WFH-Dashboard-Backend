import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateEvidencesTable1782202884997 implements MigrationInterface {
    name = 'CreateEvidencesTable1782202884997';

    async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: 'evidences',
                columns: [
                    {
                        name: 'evidence_id',
                        type: 'int',
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: 'increment',
                        unsigned: true,
                    },
                    {
                        name: 'record_id',
                        type: 'int',
                        unsigned: true,
                    },
                    {
                        name: 'file_path',
                        type: 'varchar',
                        length: '500',
                    },
                    {
                        name: 'original_name',
                        type: 'varchar',
                        length: '255',
                    },
                    {
                        name: 'mime_type',
                        type: 'varchar',
                        length: '100',
                    },
                    {
                        name: 'created_at',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                    },
                    {
                        name: 'updated_at',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                    },
                ],
                foreignKeys: [
                    {
                        name: 'FK_evidences_record_id',
                        columnNames: ['record_id'],
                        referencedTableName: 'records',
                        referencedColumnNames: ['record_id'],
                        onDelete: 'CASCADE',
                        onUpdate: 'CASCADE',
                    },
                ],
            }),
            true,
        );
    }

    async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('evidences', true);
    }
}
