# my_appss

## Description

A production-ready NestJS application with RBAC, Mail, and File Upload services.

## Installation

```bash
$ npm install
```

## Running the app

```bash
# development
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Database Migrations

To run pending migrations:
```bash
$ npm run migration:run
```

To generate a new migration (after making changes to entities):
```bash
$ npm run migration:generate
```

## API Endpoints

The application will be available at `http://localhost:3000/api/v1`.

### Health Check
- `GET /api/v1/health`

### Authentication
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/profile` (Requires JWT)

### Users
- `GET /api/v1/users` (Requires JWT, ADMIN role)
- `GET /api/v1/users/:id` (Requires JWT, ADMIN role)
- `PATCH /api/v1/users/:id` (Requires JWT, ADMIN role)
- `DELETE /api/v1/users/:id` (Requires JWT, ADMIN role)

### File Uploads
- `POST /api/v1/uploads` (Requires JWT)

## Environment Variables

Create a `.env` file based on `.env.example` and fill in the values.

```
PORT=3000

DATABASE_URL=./data/my_appss.db

JWT_SECRET=changeme_use_a_long_random_string_in_production
JWT_EXPIRATION=15m
JWT_REFRESH_SECRET=changeme_refresh_secret
JWT_REFRESH_EXPIRATION=7d

MAIL_HOST=smtp.example.com
MAIL_PORT=587
MAIL_USER=user@example.com
MAIL_PASSWORD=password
MAIL_FROM=no-reply@example.com

UPLOAD_DEST=./uploads
MAX_FILE_SIZE_MB=5
ALLOWED_FILE_TYPES=jpeg,png,gif,pdf
```
