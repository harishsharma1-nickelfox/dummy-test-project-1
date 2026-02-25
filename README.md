# Node App

This is a production-ready NestJS application with RBAC, Mail, File Upload, and CORS services.

## Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository-url> node_app
    cd node_app
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Create `.env` file:**
    Copy `.env.example` to `.env` and fill in the environment variables.
    ```bash
    cp .env.example .env
    ```

4.  **Run migrations:**
    This will create the SQLite database file (`./data/node_app.db`) and seed initial roles and an admin user.
    ```bash
    npm run migration:run
    ```
    Default admin credentials: `admin@example.com` / `adminpassword`

5.  **Start the application:**
    ```bash
    npm run start:dev
    ```
    The application will be available at `http://localhost:3000/api/v1`.

## Available Scripts

-   `npm run build`: Compiles the TypeScript code to JavaScript.
-   `npm run start:dev`: Starts the application in development mode with hot-reloading.
-   `npm run start:prod`: Starts the compiled application in production mode.
-   `npm run migration:run`: Runs pending TypeORM migrations.
-   `npm run migration:generate <name>`: Generates a new TypeORM migration file.
-   `npm run lint`: Lints the codebase.
-   `npm run test`: Runs unit tests.

## Services

-   **RBAC (Role-Based Access Control):**
    -   Roles: `ADMIN`, `MANAGER`, `VIEWER`.
    -   `@Roles()` decorator for route protection.
    -   `@Public()` decorator to skip authentication.
    -   User-Role Many-to-Many relationship.

-   **Mail:**
    -   Uses `@nestjs-modules/mailer` with Handlebars templates.
    -   `MailService` for sending welcome, password reset, and general notifications.

-   **File Upload:**
    -   Uses `multer` for file uploads.
    -   `FileUpload` entity to store file metadata.
    -   Endpoints for uploading and serving files.
    -   Size and type validation (images and PDFs, max 5MB).

-   **CORS:**
    -   Enabled globally with credentials support.

## API Endpoints (prefix: `/api/v1`)

### Auth
-   `POST /auth/register`: Register a new user.
-   `POST /auth/login`: Authenticate and get JWT and refresh token.
-   `POST /auth/refresh`: Refresh access token using refresh token.
-   `POST /auth/logout`: Invalidate refresh token.
-   `GET /auth/profile`: Get current user's profile (requires JWT).

### Users
-   `GET /users`: Get all users (ADMIN only).
-   `GET /users/:id`: Get user by ID (ADMIN, MANAGER).
-   `POST /users`: Create a new user (ADMIN only).
-   `PATCH /users/:id`: Update user by ID (ADMIN only).
-   `DELETE /users/:id`: Delete user by ID (ADMIN only).

### Uploads
-   `POST /uploads`: Upload a file (authenticated users).
-   `GET /uploads/:id`: Serve a file by ID (public access).

### Health
-   `GET /health`: Application health check.
