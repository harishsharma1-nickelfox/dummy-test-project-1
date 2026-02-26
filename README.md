# My Scaffolding NestJS Project

This project is a production-ready NestJS application scaffold, generated with specific requirements and strict coding rules to ensure zero-error builds and maintainability.

## Project Details

*   **Name**: `my_scaff`
*   **Database**: `sqlite3` (using `better-sqlite3` driver)
*   **Port**: `3000`
*   **Services Included**: RBAC, Mail, File Upload, CORS

## Getting Started

### Prerequisites

*   Node.js (v18 or higher recommended)
*   npm or yarn

### Installation

1.  **Clone the repository (if applicable) or create the project structure.**
2.  **Install dependencies:**
    ```bash
    npm install
    # or
    yarn install
    ```
3.  **Create a `.env` file** based on `.env.example` and fill in your configuration.
    ```bash
    cp .env.example .env
    ```
    Make sure to set `JWT_SECRET` and `JWT_REFRESH_SECRET` to strong, random values.

### Database Migrations

This project uses TypeORM migrations.

1.  **Run initial migrations:**
    ```bash
    npm run migration:run
    ```
    This will create the necessary tables and seed initial roles (ADMIN, MANAGER, VIEWER).

### Running the Application

*   **Development Mode (with watch):**
    ```bash
    npm run start:dev
    ```
    The application will be available at `http://localhost:3000`.

*   **Production Mode:**
    ```bash
    npm run build
    npm run start:prod
    ```

## API Endpoints

### Health Check

*   `GET /health` - Checks application health, database connection, and external services.

### Authentication

*   `POST /auth/register` - Register a new user.
*   `POST /auth/login` - Authenticate user and get JWT tokens.
*   `POST /auth/refresh` - Refresh access token using refresh token (sent via cookie).
*   `POST /auth/logout` - Invalidate refresh token.
*   `GET /auth/profile` - Get user profile (requires JWT access token).

### Users (Requires Authentication & RBAC)

*   `GET /users` - Get all users.
*   `GET /users/:id` - Get a single user by ID.
*   `PATCH /users/:id` - Update a user.
*   `DELETE /users/:id` - Delete a user.

### File Uploads (Requires Authentication)

*   `POST /uploads` - Upload a file.

## Configuration

The application uses `@nestjs/config` for configuration management. Environment variables are loaded from `.env` files. Refer to `.env.example` for available options.

## Logging

`nest-winston` is integrated for structured logging. Logs are output to the console.

## Security

*   `helmet` is used for basic security headers.
*   CORS is configured.
*   JWT authentication with refresh tokens.
*   RBAC (Role-Based Access Control) is implemented using `@Roles()` decorator and `RolesGuard`.

## Mailer

`@nestjs-modules/mailer` is configured with Handlebars templates. Mailer credentials are set via environment variables.

## Migrations

To generate a new migration:
```bash
npm run migration:generate src/migrations/NewMigrationName
```
Then edit the generated file to define your schema changes.

## Contributing

Feel free to extend and adapt this scaffold to your project needs.
