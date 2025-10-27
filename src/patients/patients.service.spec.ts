import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { getQueueToken } from '@nestjs/bull';
import { ConflictException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Queue } from 'bull';
import { PatientsService } from './patients.service';
import { Patient } from './entities/patient.entity';
import { StorageService } from '../storage/storage.service';
import { CreatePatientDto } from './dto/create-patient.dto';

describe('PatientsService', () => {
  let service: PatientsService;
  let repository: Repository<Patient>;
  let storageService: StorageService;
  let emailQueue: Queue;

  const mockRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
  };

  const mockStorageService = {
    uploadFile: jest.fn(),
    deleteFile: jest.fn(),
  };

  const mockQueue = {
    add: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PatientsService,
        {
          provide: getRepositoryToken(Patient),
          useValue: mockRepository,
        },
        {
          provide: StorageService,
          useValue: mockStorageService,
        },
        {
          provide: getQueueToken('email'),
          useValue: mockQueue,
        },
      ],
    }).compile();

    service = module.get<PatientsService>(PatientsService);
    repository = module.get<Repository<Patient>>(getRepositoryToken(Patient));
    storageService = module.get<StorageService>(StorageService);
    emailQueue = module.get<Queue>(getQueueToken('email'));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createPatientDto: CreatePatientDto = {
      name: 'John Doe',
      email: 'john@example.com',
      phoneNumber: '+1234567890',
    };

    const mockFile = {
      originalname: 'document.jpg',
      buffer: Buffer.from('test'),
      mimetype: 'image/jpeg',
    } as Express.Multer.File;

    it('should create a patient successfully', async () => {
      const mockPatient = {
        id: '123',
        ...createPatientDto,
        documentPhotoUrl: 'http://minio/bucket/file.jpg',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRepository.findOne.mockResolvedValue(null);
      mockStorageService.uploadFile.mockResolvedValue(
        'http://minio/bucket/file.jpg',
      );
      mockRepository.create.mockReturnValue(mockPatient);
      mockRepository.save.mockResolvedValue(mockPatient);
      mockQueue.add.mockResolvedValue({});

      const result = await service.create(createPatientDto, mockFile);

      expect(result).toEqual(mockPatient);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { email: createPatientDto.email },
      });
      expect(mockStorageService.uploadFile).toHaveBeenCalledWith(
        mockFile,
        'patient-documents',
      );
      expect(mockQueue.add).toHaveBeenCalledWith(
        'patient-confirmation',
        {
          email: mockPatient.email,
          name: mockPatient.name,
        },
        expect.any(Object),
      );
    });

    it('should throw ConflictException if email already exists', async () => {
      mockRepository.findOne.mockResolvedValue({ id: '123' });

      await expect(
        service.create(createPatientDto, mockFile),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('should return an array of patients', async () => {
      const mockPatients = [
        {
          id: '1',
          name: 'John Doe',
          email: 'john@example.com',
          phoneNumber: '+1234567890',
          documentPhotoUrl: 'http://minio/bucket/file1.jpg',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockRepository.find.mockResolvedValue(mockPatients);

      const result = await service.findAll();

      expect(result).toEqual(mockPatients);
      expect(mockRepository.find).toHaveBeenCalledWith({
        order: { createdAt: 'DESC' },
      });
    });
  });

  describe('findOne', () => {
    it('should return a patient by id', async () => {
      const mockPatient = {
        id: '123',
        name: 'John Doe',
        email: 'john@example.com',
        phoneNumber: '+1234567890',
        documentPhotoUrl: 'http://minio/bucket/file.jpg',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRepository.findOne.mockResolvedValue(mockPatient);

      const result = await service.findOne('123');

      expect(result).toEqual(mockPatient);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: '123' },
      });
    });
  });
});
