import {
    BadRequestException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import { DateTime } from 'luxon';
import { extname, join, resolve } from 'path';
import { Repository } from 'typeorm';
import { UsersService } from '../users/users.service';
import { Evidence } from './entities/evidence.entity';
import { Record } from './entities/record.entity';
import {
    EvidenceResponse,
    RecordListResponse,
    SubmitRecordRequest,
    SubmitRecordResponse,
    UploadedEvidenceFile,
    UploadEvidencesResponse,
} from './record.models';

const MIME_TYPE_EXTENSIONS: { [mimeType: string]: string } = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
};

@Injectable()
export class RecordsService {
    private readonly uploadDir: string;
    private readonly publicUploadBaseUrl: string;
    private readonly appTimeZone: string;

    constructor(
        @InjectRepository(Record)
        private readonly recordsRepository: Repository<Record>,
        @InjectRepository(Evidence)
        private readonly evidencesRepository: Repository<Evidence>,
        private readonly usersService: UsersService,
        config: ConfigService,
    ) {
        this.uploadDir = resolve(config.getOrThrow<string>('UPLOAD_DIR'));
        this.publicUploadBaseUrl = config
            .getOrThrow<string>('PUBLIC_UPLOAD_BASE_URL')
            .replace(/\/$/, '');
        this.appTimeZone = config.getOrThrow<string>('APP_TIME_ZONE');
    }

    async uploadEvidences(
        recordId: number,
        userId: number,
        files: UploadedEvidenceFile[],
    ): Promise<UploadEvidencesResponse> {
        if (!files.length) {
            throw new BadRequestException(
                'At least one evidence image is required',
            );
        }

        const record = await this.recordsRepository.findOne({
            where: { recordId },
        });

        if (!record) {
            throw new NotFoundException('Record not found');
        }

        if (record.userId !== userId) {
            throw new ForbiddenException(
                'You can only upload evidence to your own records',
            );
        }

        const recordUploadDirectory = join(
            this.uploadDir,
            'records',
            String(recordId),
        );
        await mkdir(recordUploadDirectory, { recursive: true });

        const evidences: Evidence[] = [];

        for (const file of files) {
            const extension = this.getFileExtension(file);
            const fileName = `${randomUUID()}${extension}`;
            const relativeFilePath = `records/${recordId}/${fileName}`;
            const absoluteFilePath = join(this.uploadDir, relativeFilePath);

            await writeFile(absoluteFilePath, file.buffer);

            evidences.push(
                this.evidencesRepository.create({
                    recordId,
                    filePath: relativeFilePath,
                    originalName: file.originalname,
                    mimeType: file.mimetype,
                }),
            );
        }

        const savedEvidences = await this.evidencesRepository.save(evidences);

        return {
            recordId,
            evidences: savedEvidences.map((evidence) =>
                this.toEvidenceResponse(evidence),
            ),
        };
    }

    async submitRecord(
        userId: number,
        submitRecordRequest: SubmitRecordRequest,
    ): Promise<SubmitRecordResponse> {
        this.validateDateTime(submitRecordRequest);

        const record: Record = this.recordsRepository.create({
            userId: userId,
            wfhDate: submitRecordRequest.wfhDate,
            wfhStartTime: submitRecordRequest.wfhStartTime,
            wfhEndTime: submitRecordRequest.wfhEndTime,
            description: submitRecordRequest.description,
        });

        const savedRecord = await this.recordsRepository.save(record);

        return this.toSubmitRecordResponse(savedRecord);
    }

    async findRecordsByUserId(userId: number): Promise<RecordListResponse[]> {
        await this.usersService.getNormalEmployeeOrFail(userId);

        const records = await this.recordsRepository.find({
            where: { userId },
            relations: {
                evidences: true,
            },
            order: {
                wfhDate: 'DESC',
            },
        });

        return records.map((record) => this.toRecordListResponse(record));
    }

    private getFileExtension(file: UploadedEvidenceFile): string {
        const extensionFromMimeType = MIME_TYPE_EXTENSIONS[file.mimetype];

        if (extensionFromMimeType) {
            return extensionFromMimeType;
        }

        return extname(file.originalname);
    }

    private toEvidenceResponse(evidence: Evidence): EvidenceResponse {
        return {
            evidenceId: evidence.evidenceId,
            recordId: evidence.recordId,
            filePath: evidence.filePath,
            originalName: evidence.originalName,
            mimeType: evidence.mimeType,
            url: `${this.publicUploadBaseUrl}/${evidence.filePath}`,
        };
    }

    private toSubmitRecordResponse(record: Record): SubmitRecordResponse {
        return {
            recordId: record.recordId,
            wfhDate: record.wfhDate,
            wfhStartTime: record.wfhStartTime,
            wfhEndTime: record.wfhEndTime,
            description: record.description ?? '',
        };
    }

    private toRecordListResponse(record: Record): RecordListResponse {
        return {
            recordId: record.recordId,
            userId: record.userId,
            wfhDate: record.wfhDate,
            wfhStartTime: record.wfhStartTime,
            wfhEndTime: record.wfhEndTime,
            description: record.description ?? '',
            createdAt: record.createdAt,
            evidences: (record.evidences ?? []).map((evidence) =>
                this.toEvidenceResponse(evidence),
            ),
        };
    }

    private validateDateTime(submitRecordRequest: SubmitRecordRequest) {
        if (
            submitRecordRequest.wfhStartTime >= submitRecordRequest.wfhEndTime
        ) {
            throw new BadRequestException(
                'Start time must be earlier than end time',
            );
        }

        const todayString = this.getTodayBusinessDate();

        if (submitRecordRequest.wfhDate > todayString) {
            throw new BadRequestException('WFH date cannot be in the future');
        }
    }

    private getTodayBusinessDate(): string {
        const today = DateTime.now().setZone(this.appTimeZone).toISODate();

        if (!today) {
            throw new Error('Failed to resolve today business date');
        }

        return today;
    }
}
