# my_appss

A NestJS 10 production-ready application with RBAC, Mail, File Upload, and CORS.

## Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository-url> my_appss
    cd my_appss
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

## Running the application

*   **Development mode:**
    ```bash
    npm run start:dev
    ```
    The application will be available at `http://localhost:3000`.

*   **Production mode:**
    ```bash
    npm run build
    npm run start:prod
    ```

## API Endpoints

*   **Health Check:** `GET /health`
*   **Auth:**
    *   `POST /auth/register`
    *   `POST /auth/login`
    *   `POST /auth/refresh`
    *   `POST /auth/logout`
    *   `GET /auth/profile` (requires JWT)
*   **Users:**
    *   `GET /users` (requires JWT, ADMIN role)
    *   `GET /users/:id` (requires JWT, ADMIN role)
    *   `PATCH /users/:id` (requires JWT, ADMIN role)
    *   `DELETE /users/:id` (requires JWT, ADMIN role)
*   **Uploads:**
    *   `POST /uploads` (requires JWT)

## Migrations

*   **Generate a new migration:**
    ```bash
    npm run migration:generate "src/migrations/NewMigrationName"
    ```
*   **Run pending migrations:**
    ```bash
    npm run migration:run
    ```
