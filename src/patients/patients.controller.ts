import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  HttpStatus,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PatientsService } from './patients.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { PatientResponseDto } from './dto/patient-response.dto';
import { plainToInstance } from 'class-transformer';

@Controller('patients')
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('documentPhoto'))
  async create(
    @Body() createPatientDto: CreatePatientDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB
          new FileTypeValidator({
            fileType: /^image/,
          }),
        ],
      }),
    )
    documentPhoto: Express.Multer.File,
  ) {
    const patient = await this.patientsService.create(
      createPatientDto,
      documentPhoto,
    );
    return plainToInstance(PatientResponseDto, patient);
  }

  @Get()
  async findAll() {
    const patients = await this.patientsService.findAll();
    return plainToInstance(PatientResponseDto, patients);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const patient = await this.patientsService.findOne(id);
    return plainToInstance(PatientResponseDto, patient);
  }
}
