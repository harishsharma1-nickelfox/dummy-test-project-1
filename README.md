# My Autos NestJS Project

This is a production-ready NestJS project named `my_autos`, generated with a focus on best practices and zero-error TypeScript compilation.

## Project Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository-url> my_autos
    cd my_autos
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Configuration:**
    Create a `.env` file in the project root based on `.env.example`.
    ```bash
    cp .env.example .env
    ```
    Adjust the values in `.env` as needed, especially `JWT_SECRET`, `JWT_REFRESH_SECRET`, and `DATABASE_URL`.

4.  **Database Initialization (Migrations):**
    This project uses TypeORM migrations for database schema management.
    First, ensure the `data` directory exists for SQLite:
    ```bash
    mkdir -p data
    ```
    Then, run the initial migration:
    ```bash
    npm run migration:run
    ```
    To generate new migrations (after making changes to entities):
    ```bash
    npm run migration:generate "src/migrations/NewMigrationName"
    ```

## Running the Application

*   **Development Mode (with watch):**
    ```bash
    npm run start:dev
    ```
    The application will be available at `http://localhost:3000`.

*   **Production Mode:**
    First, build the project:
    ```bash
    npm run build
    ```
    Then, start the compiled application:
    ```bash
    npm run start:prod
    ```

## API Endpoints

### Authentication
*   `POST /auth/register`: Register a new user.
*   `POST /auth/login`: Authenticate and get JWT tokens.
*   `POST /auth/refresh`: Refresh access token using refresh token.
*   `POST /auth/logout`: Invalidate refresh token.
*   `GET /auth/profile`: Get current user's profile (requires JWT).

### Users
*   `GET /users`: Get all users (requires ADMIN role).
*   `GET /users/:id`: Get a user by ID (requires ADMIN role).
*   `PATCH /users/:id`: Update a user (requires ADMIN role).
*   `DELETE /users/:id`: Delete a user (requires ADMIN role).

### File Uploads
*   `POST /uploads`: Upload a file (requires JWT).

### Notifications
*   `POST /notifications/send`: Send a new notification (requires JWT).
*   `GET /notifications`: Get paginated notifications for the current user (requires JWT).
*   `PATCH /notifications/:id/read`: Mark a notification as read (requires JWT).

### Health Check
*   `GET /health`: Check application health.

## Services Implemented

*   **RBAC (Role-Based Access Control):**
    *   `RoleEnum`: `ADMIN`, `MANAGER`, `VIEWER`.
    *   `User` and `Role` entities with Many-to-Many relationship.
    *   `RolesGuard` and `@Roles()` decorator for endpoint authorization.
    *   `@Public()` decorator to bypass authentication for specific routes.
*   **File Upload:**
    *   Integrated with `multer` for file handling.
    *   `FileUpload` entity to store metadata.
    *   Validation for file size and type.
*   **Notifications:**
    *   Event-driven architecture using `EventEmitter2`.
    *   In-app notifications stored in the database (`NotificationEntity`).
    *   Placeholder for email notifications (configurable via `MAIL_ENABLED`).
    *   Endpoints for sending, retrieving (paginated), and marking notifications as read.
*   **CORS:** Configured globally in `main.ts`.
*   **Security:** `helmet` middleware applied.
*   **Logging:** `nest-winston` integrated for structured logging.
*   **Health Check:** `/health` endpoint using `@nestjs/terminus`.

## Development Notes

*   **TypeScript Strictness:** The project adheres to strict TypeScript rules, including `strictNullChecks`, `noImplicitAny`, and `strictPropertyInitialization: false` (for TypeORM compatibility).
*   **Path Aliases:** Uses `@app/*`, `@common/*`, `@modules/*` for cleaner imports.
*   **TypeORM Migrations:** Always use migrations for schema changes. Avoid `synchronize: true` in production.
*   **Environment Variables:** All sensitive configurations are managed via `.env` files.

Feel free to explore the codebase and adapt it to your specific needs.
