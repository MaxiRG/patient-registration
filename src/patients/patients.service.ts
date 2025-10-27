import {
  Injectable,
  ConflictException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { Patient } from './entities/patient.entity';
import { CreatePatientDto } from './dto/create-patient.dto';
import { StorageService } from '../storage/storage.service';
import { EmailJobData } from '../mail/mail.processor';

@Injectable()
export class PatientsService {
  private readonly logger = new Logger(PatientsService.name);

  constructor(
    @InjectRepository(Patient)
    private patientsRepository: Repository<Patient>,
    private storageService: StorageService,
    @InjectQueue('email') private emailQueue: Queue,
  ) {}

  async create(
    createPatientDto: CreatePatientDto,
    documentPhoto: Express.Multer.File,
  ): Promise<Patient> {
    // Check if email already exists
    const existingPatient = await this.patientsRepository.findOne({
      where: { email: createPatientDto.email },
    });

    if (existingPatient) {
      throw new ConflictException('Email already registered');
    }

    try {
      // Upload document photo to S3/MinIO
      const documentPhotoUrl = await this.storageService.uploadFile(
        documentPhoto,
        'patient-documents',
      );

      // Create patient record
      const patient = this.patientsRepository.create({
        ...createPatientDto,
        documentPhotoUrl,
      });

      const savedPatient = await this.patientsRepository.save(patient);

      // Queue confirmation email asynchronously
      await this.emailQueue.add(
        'patient-confirmation',
        {
          email: savedPatient.email,
          name: savedPatient.name,
        } as EmailJobData,
        {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
        },
      );

      this.logger.log(`Patient registered successfully: ${savedPatient.id}`);
      return savedPatient;
    } catch (error) {
      this.logger.error(
        `Error creating patient: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to register patient');
    }
  }

  async findAll(): Promise<Patient[]> {
    return this.patientsRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Patient> {
    return this.patientsRepository.findOne({ where: { id } });
  }
}
