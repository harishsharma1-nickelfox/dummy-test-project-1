import { DataSource, DataSourceOptions } from 'typeorm';
import { config } from 'dotenv';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity';
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { FileUpload } from '@modules/uploads/entities/file-upload.entity';

config(); // Load environment variables from .env file

const dataSourceOptions: DataSourceOptions = {
  type: 'better-sqlite3', // Rule 52
  database: process.env.DATABASE_URL || './data/new_app.db',
  synchronize: false, // Never use synchronize in production
  logging: process.env.NODE_ENV === 'development' ? ['query', 'error'] : ['error'],
  entities: [User, Role, RefreshToken, FileUpload], // Rule 19, 31
  migrations: ['src/migrations/*.ts'],
  migrationsRun: false,
};

export const AppDataSource = new DataSource(dataSourceOptions);
