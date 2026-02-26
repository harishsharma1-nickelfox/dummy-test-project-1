# My Apps NestJS Project

This project is a production-ready NestJS application with RBAC, Mail, and File Upload services.

## Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd my_apps
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Create `.env` file:**
    Copy `.env.example` to `.env` and fill in your environment variables.
    ```bash
    cp .env.example .env
    ```

4.  **Run migrations:**
    This will create the database schema.
    ```bash
    npm run migration:run
    ```

## Running the application

*   **Development mode:**
    ```bash
    npm run start:dev
    ```

*   **Production mode:**
    ```bash
    npm run build
    npm run start:prod
    ```

## Available Scripts

*   `npm run build`: Compiles the application to JavaScript.
*   `npm run start:dev`: Starts the application in watch mode (development).
*   `npm run start:prod`: Starts the compiled application (production).
*   `npm run migration:run`: Runs pending database migrations.
*   `npm run migration:generate <MigrationName>`: Generates a new migration file.
*   `npm run lint`: Lints the codebase.
*   `npm run test`: Runs unit tests.

## API Endpoints

*   `/api/v1/health`: Health check endpoint.
*   `/api/v1/auth/register`: Register a new user.
*   `/api/v1/auth/login`: Log in a user.
*   `/api/v1/auth/refresh`: Refresh access token.
*   `/api/v1/auth/profile`: Get user profile (requires authentication).
*   `/api/v1/users`: User management (requires ADMIN role).
*   `/api/v1/uploads`: File upload endpoint.

## Services

### RBAC (Role-Based Access Control)
*   **Roles:** ADMIN, MANAGER, VIEWER
*   Users can have multiple roles.
*   `@Roles()` decorator for endpoint authorization.
*   `@Public()` decorator to skip authentication for specific endpoints.

### Mail Service
*   Uses `@nestjs-modules/mailer` with Handlebars templates.
*   `MailService` provides methods for sending welcome emails, password reset links, and general notifications.

### File Upload Service
*   Uses `multer` for handling file uploads.
*   Supports size and type validation.
*   Files are stored locally in the `uploads` directory (configurable via `UPLOAD_DEST`).
*   `FileUpload` entity tracks uploaded files in the database.
