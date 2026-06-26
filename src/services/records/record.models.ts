import {
    IsDateString,
    IsOptional,
    IsString,
    Matches,
    MaxLength,
} from 'class-validator';

export type UploadedEvidenceFile = {
    originalname: string;
    mimetype: string;
    size: number;
    buffer: Buffer;
};

export class EvidenceResponse {
    evidenceId: number;
    recordId: number;
    filePath: string;
    originalName: string;
    mimeType: string;
    url: string;
}

export class UploadEvidencesResponse {
    recordId: number;
    evidences: EvidenceResponse[];
}

export class SubmitRecordRequest {
    @IsDateString()
    wfhDate: string;

    @IsString()
    @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
        message: 'Time must be in HH:mm format',
    })
    wfhStartTime: string;

    @IsString()
    @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
        message: 'Time must be in HH:mm format',
    })
    wfhEndTime: string;

    @IsString()
    @IsOptional()
    @MaxLength(4000)
    description?: string;
}

export class SubmitRecordResponse {
    recordId: number;
    wfhDate: string;
    wfhStartTime: string;
    wfhEndTime: string;
    description: string;
}

export class RecordListResponse {
    recordId: number;
    userId: number;
    wfhDate: string;
    wfhStartTime: string;
    wfhEndTime: string;
    description: string;
    createdAt: Date;
    evidences: EvidenceResponse[];
}
