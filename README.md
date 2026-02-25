# new_app

## Description

A NestJS project with RBAC, file upload, and CORS configured.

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

To generate a new migration:
```bash
$ npm run migration:generate -- src/migrations/NewMigrationName
```

To run pending migrations:
```bash
$ npm run migration:run
```

## Environment Variables

Create a `.env` file based on `.env.example`:

```
NODE_ENV=development
PORT=3000

DATABASE_URL=./data/new_app.db

JWT_SECRET=changeme_use_a_long_random_string_in_production
JWT_EXPIRATION=15m
JWT_REFRESH_SECRET=changeme_refresh_secret
JWT_REFRESH_EXPIRATION=7d

UPLOAD_DEST=./uploads
```
