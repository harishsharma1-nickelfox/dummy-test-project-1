# Test1
## Production-ready NestJS API

Test1 is a production-ready NestJS API that provides a robust and secure foundation for building scalable applications.

### Features

* **TypeORM**: A TypeScript-based Object-Relational Mapping (ORM) library for interacting with databases
* **JWT Auth**: JSON Web Token (JWT) authentication for secure user authentication
* **Swagger Docs**: Automatically generated API documentation using Swagger
* **Validation**: Request and response validation using class-validator
* **Security**: Built-in security features, including CORS and helmet

### Setup

1. **Install dependencies**: `npm install`
2. **Configure environment variables**: Create a `.env` file with the required environment variables
3. **Start the application**: `npm run start:dev`

### API Documentation

API documentation is available at `/api/docs`

### Project Structure

```markdown
src
|-- app.module.ts
|-- app.controller.ts
|-- app.service.ts
|-- config
|   |-- database.config.ts
|   |-- jwt.config.ts
|-- entities
|   |-- user.entity.ts
|-- repositories
|   |-- user.repository.ts
|-- services
|   |-- user.service.ts
|-- utils
|   |-- auth.utils.ts
|-- main.ts
|-- test
|   |-- app.e2e-spec.ts
|   |-- app.module.spec.ts
|-- .env
|-- package.json
|-- README.md
|-- tsconfig.json
```
