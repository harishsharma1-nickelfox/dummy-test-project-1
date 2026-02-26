# my_appss

This is a production-ready NestJS application with RBAC, Mail, and File Upload services.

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
    This will create the necessary database schema and seed initial roles.
    ```bash
    npm run migration:run
    ```

5.  **Start the application:**
    *   **Development mode (with watch):**
        ```bash
        npm run start:dev
        ```
    *   **Production mode:**
        ```bash
        npm run build
        npm run start:prod
        ```

The application will be running on `http://localhost:3000`.

## Available Endpoints

*   **Health Check:** `GET /health`
*   **Authentication:**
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
    npm run migration:generate <MigrationName>
    ```
*   **Run pending migrations:**
    ```bash
    npm run migration:run
    ```
*   **Revert the last migration:**
    ```bash
    npm run migration:revert
    ```
