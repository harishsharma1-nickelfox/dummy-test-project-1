import { DataSource, DataSourceOptions } from 'typeorm';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config();

const dataSourceOptions: DataSourceOptions = {
  type: 'better-sqlite3', // RULE 13, RULE 52
  database: process.env.DATABASE_URL || './data/my_apps.db',
  synchronize: false, // Never use synchronize in production
  logging: process.env.NODE_ENV === 'development',
  entities: [
    path.join(__dirname, '**', '*.entity.{ts,js}'),
  ],
  migrations: [
    path.join(__dirname, 'migrations', '*.{ts,js}'),
  ],
  migrationsRun: false, // Run migrations manually
};

export const AppDataSource = new DataSource(dataSourceOptions);
