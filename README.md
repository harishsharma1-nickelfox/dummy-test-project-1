# New Apps NestJS Project

This project is a production-ready NestJS application with the following services: RBAC, Mail, File Upload, and CORS.

## Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository-url> new_apps
    cd new_apps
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
    This will create the database schema and seed initial roles.
    ```bash
    npm run migration:run
    ```

## Running the Application

*   **Development mode (with watch):**
    ```bash
    npm run start:dev
    ```
    The application will be available at `http://localhost:3000`.

*   **Production mode:**
    ```bash
    npm run build
    npm run start:prod
    ```

## Available Scripts

*   `npm run build`: Compiles the TypeScript code to JavaScript.
*   `npm run start:dev`: Starts the application in development mode with file watching.
*   `npm run start:prod`: Builds and starts the application in production mode.
*   `npm run migration:run`: Runs pending database migrations.
*   `npm run migration:generate <MigrationName>`: Generates a new migration file.
*   `npm run lint`: Lints the codebase.
*   `npm run test`: Runs unit tests.

## API Endpoints

*   **Health Check:** `GET /health`
*   **Auth:**
    *   `POST /auth/register`
    *   `POST /auth/login`
    *   `POST /auth/refresh`
    *   `POST /auth/logout`
    *   `GET /auth/profile` (requires JWT)
*   **Users:** (requires JWT and specific roles)
    *   `GET /users`
    *   `GET /users/:id`
    *   `PATCH /users/:id`
    *   `DELETE /users/:id`
*   **Uploads:** (requires JWT)
    *   `POST /uploads` (single file upload)

## Database

The project uses `sqlite3` with the `better-sqlite3` driver. The database file will be created at `./data/new_apps.db` by default.

## Mailer

The mailer service uses `nodemailer` with `handlebars` templates. Configure your SMTP settings in the `.env` file.

## File Uploads

File uploads are handled by `multer`. Uploaded files are stored in the `./uploads` directory by default.
