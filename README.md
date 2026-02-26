# My Node App

This is a production-ready NestJS application with RBAC, Mail, and Authentication features.

## Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository-url> my_node_app
    cd my_node_app
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Variables:**
    Create a `.env` file in the root directory based on `.env.example` and fill in the values.

    ```bash
    cp .env.example .env
    ```

4.  **Run Migrations:**
    First, ensure the `data` directory exists:
    ```bash
    mkdir -p data
    ```
    Then, run the initial database migrations:
    ```bash
    npm run migration:run
    ```

## Running the Application

*   **Development Mode:**
    ```bash
    npm run start:dev
    ```
    The application will be available at `http://localhost:3000`.

*   **Production Mode:**
    ```bash
    npm run build
    npm run start:prod
    ```

## Available Scripts

*   `npm run build`: Compiles the TypeScript code to JavaScript.
*   `npm run start:dev`: Starts the application in development mode with hot-reloading.
*   `npm run start:prod`: Starts the compiled application in production mode.
*   `npm run migration:run`: Runs all pending database migrations.
*   `npm run migration:generate <MigrationName>`: Generates a new migration file.
    Example: `npm run migration:generate src/migrations/AddUserFirstName`
*   `npm run lint`: Lints the codebase.
*   `npm run test`: Runs unit tests.

## API Endpoints (Examples)

*   `GET /health`: Health check endpoint.
*   `POST /auth/register`: Register a new user.
*   `POST /auth/login`: Authenticate user and get JWT tokens.
*   `POST /auth/refresh`: Refresh access token using refresh token.
*   `GET /auth/profile`: Get current user's profile (requires JWT).
*   `GET /users`: Get all users (requires ADMIN role).
*   `GET /users/:id`: Get a specific user (requires ADMIN role).

## Features

*   **Authentication:** JWT-based authentication with refresh tokens.
*   **Authorization (RBAC):** Role-Based Access Control using `@Roles()` decorator and `RolesGuard`.
*   **Mail Service:** Integration with `@nestjs-modules/mailer` for sending emails (welcome, password reset, notifications).
*   **Database:** SQLite with TypeORM.
*   **Configuration:** `@nestjs/config` for environment-based configuration.
*   **Health Checks:** `@nestjs/terminus` for application health monitoring.
*   **Logging:** Winston integration for structured logging.
*   **Global Pipes, Filters, Interceptors:** Standardized error handling, response transformation, and logging.
*   **Path Aliases:** `@app/*`, `@common/*`, `@modules/*` for cleaner imports.
