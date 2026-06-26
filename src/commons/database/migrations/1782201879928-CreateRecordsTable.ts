import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateRecordsTable1782201879928 implements MigrationInterface {
    name = 'CreateRecordsTable1782201879928';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: 'records',
                columns: [
                    {
                        name: 'record_id',
                        type: 'int',
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: 'increment',
                        unsigned: true,
                    },
                    {
                        name: 'user_id',
                        type: 'int',
                        unsigned: true,
                    },
                    {
                        name: 'description',
                        type: 'text',
                        isNullable: true,
                    },
                    {
                        name: 'wfh_date',
                        type: 'date',
                    },
                    {
                        name: 'wfh_start_time',
                        type: 'time',
                    },
                    {
                        name: 'wfh_end_time',
                        type: 'time',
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
                        onUpdate: 'CURRENT_TIMESTAMP',
                    },
                ],
                foreignKeys: [
                    {
                        name: 'FK_records_user_id',
                        columnNames: ['user_id'],
                        referencedTableName: 'users',
                        referencedColumnNames: ['user_id'],
                        onDelete: 'RESTRICT',
                        onUpdate: 'CASCADE',
                    },
                ],
            }),
            true,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('records', true);
    }
}
