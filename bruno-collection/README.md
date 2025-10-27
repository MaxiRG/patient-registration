# Bruno API Collection - Patient Registration

This Bruno collection contains all the API endpoints for testing the Patient Registration application.

## Prerequisites

1. Install [Bruno](https://www.usebruno.com/) API client
2. Ensure the application is running (via Docker or locally)

## Installation

1. Open Bruno
2. Click "Open Collection"
3. Navigate to this `bruno-collection` folder
4. Select the folder to import

## Structure

```
bruno-collection/
├── bruno.json                      # Collection metadata
├── environments/
│   ├── development.bru             # Development environment (localhost)
│   └── production.bru              # Production environment
├── Register Patient.bru            # POST /patients
├── Get All Patients.bru            # GET /patients
├── Get Patient by ID.bru           # GET /patients/:id
├── Validation Tests/
│   ├── Missing Name.bru            # Test missing required field
│   ├── Invalid Email.bru           # Test invalid email format
│   ├── Invalid Phone Number.bru    # Test invalid phone format
│   └── Duplicate Email.bru         # Test duplicate email
└── README.md                       # This file
```

## Using the Collection

### 1. Select Environment

In Bruno, select the **development** environment from the environment dropdown.

### 2. Update File Paths

Before testing file uploads, update the `documentPhoto` field in the requests:
- Replace `@file(/path/to/your/document.jpg)` with an actual file path
- Or use Bruno's file picker to select a file

### 3. Test Flow

**Recommended testing order:**

1. **Register Patient** - Creates a new patient
   - Automatically saves the patient ID for subsequent requests
   - Check the Mailpit UI (http://localhost:8025) to see the confirmation email
   - Check MinIO Console (http://localhost:9001) to see the uploaded document

2. **Get All Patients** - Retrieves all registered patients

3. **Get Patient by ID** - Retrieves the specific patient
   - Uses the ID saved from "Register Patient"

4. **Validation Tests** - Test error handling
   - Missing Name
   - Invalid Email
   - Invalid Phone Number
   - Duplicate Email (run after Register Patient)

## Environment Variables

### Development Environment
- `baseUrl`: http://localhost:3000
- `minioConsole`: http://localhost:9001
- `mailpitUI`: http://localhost:8025

### Collection Variables
- `patientId`: Automatically set after registering a patient

## Creating Test Documents

You can create a simple test document:

```bash
# Create a test image file
echo "test document" > test-doc.txt
mv test-doc.txt test-doc.jpg

# Or use any existing image file from your system
```

## Viewing Results

After registering a patient:

1. **Check Email**: Open http://localhost:8025 in your browser
   - View the confirmation email sent to the patient

2. **Check File Upload**: Open http://localhost:9001 in your browser
   - Login: minioadmin / minioadmin
   - Navigate to the `patient-documents` bucket
   - View the uploaded document

## Tests

Each request includes automated tests that validate:
- Response status codes
- Response body structure
- Required fields presence
- Data types

Tests run automatically after each request. Check the "Tests" tab in Bruno to see results.

## Tips

1. **Run in sequence**: Execute requests in the order listed above for best results

2. **Check logs**: If running Docker, view logs with:
   ```bash
   docker compose -f docker-compose.dev.yml logs -f app
   ```

3. **Reset data**: To start fresh, restart the Docker containers:
   ```bash
   docker compose -f docker-compose.dev.yml down -v
   docker compose -f docker-compose.dev.yml up -d
   ```

4. **Change email**: When testing multiple registrations, use different email addresses

## Troubleshooting

**File upload fails:**
- Ensure the file path in the request is correct
- File must be jpg, jpeg, png, or pdf
- File must be under 5MB

**Connection refused:**
- Ensure Docker containers are running
- Check that the API is accessible at http://localhost:3000

**Validation errors:**
- Check that all required fields are provided
- Ensure email format is valid (e.g., user@example.com)
- Ensure phone number is in international format (e.g., +1234567890)

## Support

For issues with the API, check the project README.md in the root directory.
