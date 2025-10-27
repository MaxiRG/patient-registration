import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import * as path from 'path';
import { ConfigModule } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { getQueueToken } from '@nestjs/bull';
import { PatientsModule } from '../src/patients/patients.module';
import { Patient } from '../src/patients/entities/patient.entity';
import { StorageService } from '../src/storage/storage.service';
import { MailService } from '../src/mail/mail.service';
import { MailProcessor } from '../src/mail/mail.processor';

describe('Patients (e2e)', () => {
  let app: INestApplication;

  const mockRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
  };

  const mockStorageService = {
    uploadFile: jest.fn().mockResolvedValue('http://minio/bucket/file.jpg'),
    deleteFile: jest.fn(),
  };

  const mockMailService = {
    sendPatientConfirmation: jest.fn().mockResolvedValue(undefined),
  };

  const mockMailProcessor = {
    handlePatientConfirmation: jest.fn().mockResolvedValue(undefined),
  };

  const mockQueue = {
    add: jest.fn().mockResolvedValue({}),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: '.env',
        }),
        PatientsModule,
      ],
    })
      .overrideProvider(getRepositoryToken(Patient))
      .useValue(mockRepository)
      .overrideProvider(StorageService)
      .useValue(mockStorageService)
      .overrideProvider(MailService)
      .useValue(mockMailService)
      .overrideProvider(MailProcessor)
      .useValue(mockMailProcessor)
      .overrideProvider(getQueueToken('email'))
      .useValue(mockQueue)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('/patients (POST)', () => {
    it('should create a patient with valid data', async () => {
      const mockPatient = {
        id: '123',
        name: 'John Doe',
        email: 'john@example.com',
        phoneNumber: '+1234567890',
        documentPhotoUrl: 'http://minio/bucket/file.jpg',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockPatient);
      mockRepository.save.mockResolvedValue(mockPatient);

      const testFilePath = path.join(__dirname, 'fixtures', 'test-document.jpg');

      const response = await request(app.getHttpServer())
        .post('/patients')
        .field('name', 'John Doe')
        .field('email', 'john@example.com')
        .field('phoneNumber', '+1234567890')
        .attach('documentPhoto', testFilePath);

      if (response.status !== 201) {
        console.log('Error:', response.body);
      }

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe('John Doe');
      expect(response.body.email).toBe('john@example.com');
    });

    it('should return 400 when name is missing', async () => {
      return request(app.getHttpServer())
        .post('/patients')
        .field('email', 'john@example.com')
        .field('phoneNumber', '+1234567890')
        .attach('documentPhoto', Buffer.from('test'), 'document.jpg')
        .expect(400);
    });

    it('should return 400 when email is invalid', async () => {
      return request(app.getHttpServer())
        .post('/patients')
        .field('name', 'John Doe')
        .field('email', 'invalid-email')
        .field('phoneNumber', '+1234567890')
        .attach('documentPhoto', Buffer.from('test'), 'document.jpg')
        .expect(400);
    });

    it('should return 400 when phone number is invalid', async () => {
      return request(app.getHttpServer())
        .post('/patients')
        .field('name', 'John Doe')
        .field('email', 'john@example.com')
        .field('phoneNumber', 'invalid')
        .attach('documentPhoto', Buffer.from('test'), 'document.jpg')
        .expect(400);
    });
  });

  describe('/patients (GET)', () => {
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

      return request(app.getHttpServer())
        .get('/patients')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });
  });

  describe('/patients/:id (GET)', () => {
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

      return request(app.getHttpServer())
        .get('/patients/123')
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe('123');
          expect(res.body.name).toBe('John Doe');
        });
    });
  });
});
