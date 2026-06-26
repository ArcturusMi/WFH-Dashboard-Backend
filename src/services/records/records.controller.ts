import {
    BadRequestException,
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Query,
    UploadedFiles,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AuthenticatedUser } from '../auth/models/authenticated-user.model';
import { UserRole } from '../users/user-role.enum';
import {
    RecordListResponse,
    SubmitRecordRequest,
    UploadedEvidenceFile,
} from './record.models';
import { RecordsService } from './records.service';

const EVIDENCES_FIELD_NAME = 'evidences';
const MAX_EVIDENCE_FILES = 5;
const MAX_EVIDENCE_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_MIME_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
]);

@Controller()
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class RecordsController {
    constructor(private readonly recordsService: RecordsService) {}

    @Roles(UserRole.Normal)
    @Post('/records/:recordId/evidences')
    @UseInterceptors(
        FilesInterceptor(EVIDENCES_FIELD_NAME, MAX_EVIDENCE_FILES, {
            limits: {
                fileSize: MAX_EVIDENCE_FILE_SIZE_BYTES,
            },
            fileFilter: (_request, file: UploadedEvidenceFile, acceptFile) => {
                if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
                    acceptFile(
                        new BadRequestException(
                            'Only JPEG, PNG, and WebP evidence images are allowed',
                        ),
                        false,
                    );
                    return;
                }

                acceptFile(null, true);
            },
        }),
    )
    uploadEvidences(
        @Param('recordId', ParseIntPipe) recordId: number,
        @UploadedFiles() files: UploadedEvidenceFile[],
        @CurrentUser() user: AuthenticatedUser,
    ) {
        return this.recordsService.uploadEvidences(
            recordId,
            user.userId,
            files ?? [],
        );
    }

    @Roles(UserRole.Normal)
    @Post('/records')
    submitRecord(
        @CurrentUser() user: AuthenticatedUser,
        @Body() submitRecordRequest: SubmitRecordRequest,
    ) {
        return this.recordsService.submitRecord(
            user.userId,
            submitRecordRequest,
        );
    }

    @Roles(UserRole.Normal)
    @Get('/records/me')
    findMyRecords(
        @CurrentUser() user: AuthenticatedUser,
    ): Promise<RecordListResponse[]> {
        return this.recordsService.findRecordsByUserId(user.userId);
    }

    @Roles(UserRole.Admin)
    @Get('/admin/records')
    findRecordsForAdmin(
        @Query('userId', ParseIntPipe) userId: number,
    ): Promise<RecordListResponse[]> {
        return this.recordsService.findRecordsByUserId(userId);
    }
}
