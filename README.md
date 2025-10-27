# Patient Registration API

A robust patient registration system built with NestJS, featuring document upload, email notifications, and production-ready infrastructure.

## Features

- **Patient Registration API**: Collect patient information including name, email, phone number, and document photos
- **File Upload**: S3-compatible storage using MinIO (development) or AWS S3 (production)
- **Email Notifications**: Asynchronous confirmation emails using Bull queue
- **Validation**: Comprehensive input validation using class-validator
- **Database**: PostgreSQL with TypeORM
- **Docker Support**: Separate configurations for development and production
- **Testing**: Unit and E2E tests with Jest
- **Future-Ready**: Architecture supports SMS notifications (planned for 2 months)

## Technology Stack

- **Framework**: NestJS
- **Database**: PostgreSQL 16
- **ORM**: TypeORM
- **Queue**: Bull (Redis-based)
- **Storage**: MinIO (dev) / AWS S3 (prod)
- **Email**: Mailpit (dev) / Mailtrap (prod)
- **Validation**: class-validator & class-transformer
- **Testing**: Jest

## Architecture

The application follows NestJS best practices with a modular architecture:

```
src/
├── patients/           # Patient module (entities, DTOs, service, controller)
├── storage/           # S3-compatible storage service
├── mail/              # Email service with queue processing
├── app.module.ts      # Main application module
└── main.ts            # Application entry point
```

## Prerequisites

- Node.js 20+ (or Docker)
- pnpm (or npm/yarn)
- Docker & Docker Compose (for containerized setup)

## Environment Setup

### Development Environment

The development environment includes:
- PostgreSQL database
- Redis (for job queues)
- MinIO (S3-compatible object storage)
- Mailpit (email testing UI)

### Production Environment

The production environment includes:
- PostgreSQL database
- Redis (for job queues)
- Application container

**Note**: MinIO and Mailpit are excluded from production. In production, you should configure:
- Real AWS S3 credentials
- Real SMTP service (Mailtrap, SendGrid, etc.)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd patient-registration
```

2. Install dependencies:
```bash
pnpm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Update the `.env` file with your configuration.

## Running the Application

### Option 1: Development with Docker (Recommended)

This starts the full development stack including MinIO and Mailpit:

```bash
docker-compose -f docker-compose.dev.yml up --build
```

Services available:
- **API**: http://localhost:3000
- **MinIO Console**: http://localhost:9001 (credentials: minioadmin/minioadmin)
- **Mailpit UI**: http://localhost:8025 (view sent emails)
- **PostgreSQL**: localhost:5432

### Option 2: Production with Docker

This starts only the necessary services for production:

```bash
docker-compose up --build
```

**Important**: Before running in production, ensure you have:
- Configured real AWS S3 credentials in `.env`
- Configured real SMTP service credentials in `.env`

### Option 3: Local Development (without Docker)

1. Ensure PostgreSQL, Redis, and MinIO are running locally

2. Update `.env` with local connection details

3. Run the application:
```bash
# Development mode with auto-reload
pnpm run start:dev

# Production mode
pnpm run build
pnpm run start:prod
```

## API Endpoints

### Register a Patient

```http
POST /patients
Content-Type: multipart/form-data

Form Data:
- name: string (2-255 characters)
- email: string (valid email)
- phoneNumber: string (international format, e.g., +1234567890)
- documentPhoto: file (jpg, jpeg, png, or pdf, max 5MB)
```

**Example using curl:**
```bash
curl -X POST http://localhost:3000/patients \
  -F "name=John Doe" \
  -F "email=john@example.com" \
  -F "phoneNumber=+1234567890" \
  -F "documentPhoto=@/path/to/document.jpg"
```

**Example Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "John Doe",
  "email": "john@example.com",
  "phoneNumber": "+1234567890",
  "documentPhotoUrl": "http://minio:9000/patient-documents/abc123.jpg",
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

### Get All Patients

```http
GET /patients
```

### Get Patient by ID

```http
GET /patients/:id
```

## Testing

### Run Unit Tests

```bash
pnpm run test
```

### Run E2E Tests

```bash
pnpm run test:e2e
```

### Run Tests with Coverage

```bash
pnpm run test:cov
```

## Email Notifications

After successful patient registration, a confirmation email is sent asynchronously (non-blocking).

### Development

In development mode, emails are captured by Mailpit. View them at:
- **Mailpit UI**: http://localhost:8025

### Production

Configure a real SMTP service in `.env`:
```env
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USER=your_mailtrap_user
MAIL_PASSWORD=your_mailtrap_password
MAIL_FROM=noreply@patient-registration.com
```

## File Storage

### Development (MinIO)

MinIO provides S3-compatible storage for development:
- **Endpoint**: http://localhost:9000
- **Console**: http://localhost:9001
- **Credentials**: minioadmin / minioadmin
- **Bucket**: patient-documents (auto-created)

### Production (AWS S3)

Configure AWS S3 credentials in `.env`:
```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
S3_ENDPOINT=https://s3.amazonaws.com
S3_BUCKET_NAME=your-bucket-name
```

## Docker Compose Files

### docker-compose.yml (Production)

Contains only production-essential services:
- PostgreSQL
- Redis
- Application

### docker-compose.dev.yml (Development)

Contains all development services:
- PostgreSQL
- Redis
- MinIO (S3-compatible storage)
- Mailpit (email testing)
- Application (with hot-reload)

## Future Features

### SMS Notifications (Planned)

The architecture is designed to support SMS notifications:
1. Phone number is already captured and validated
2. Queue infrastructure (Bull/Redis) is in place
3. Adding SMS requires:
   - SMS service integration (Twilio, AWS SNS, etc.)
   - New SMS processor in the queue
   - Configuration in environment variables

## Project Structure

```
patient-registration/
├── src/
│   ├── patients/              # Patient registration module
│   │   ├── entities/          # Patient entity
│   │   ├── dto/               # Data Transfer Objects
│   │   ├── patients.controller.ts
│   │   ├── patients.service.ts
│   │   ├── patients.service.spec.ts
│   │   └── patients.module.ts
│   ├── storage/               # S3-compatible storage service
│   │   ├── storage.service.ts
│   │   └── storage.module.ts
│   ├── mail/                  # Email service with queue
│   │   ├── mail.service.ts
│   │   ├── mail.processor.ts
│   │   └── mail.module.ts
│   ├── app.module.ts          # Root module
│   └── main.ts                # Application entry
├── test/                      # E2E tests
├── docker-compose.yml         # Production Docker setup
├── docker-compose.dev.yml     # Development Docker setup
├── Dockerfile                 # Multi-stage Docker build
├── .env.example               # Environment variables template
└── README.md                  # This file
```

## Best Practices Implemented

- **Validation**: All inputs validated using class-validator decorators
- **Error Handling**: Proper HTTP exceptions and logging
- **Async Processing**: Email sending doesn't block registration
- **Security**: File upload validation (type, size)
- **Scalability**: Queue-based architecture for background jobs
- **Testing**: Comprehensive unit and E2E tests
- **Docker**: Multi-stage builds for optimized images
- **Configuration**: Environment-based configuration
- **Logging**: Structured logging throughout the application

## Environment Variables

See `.env.example` for all available configuration options.

## License

UNLICENSED

## Support

For issues and questions, please open an issue in the repository.
