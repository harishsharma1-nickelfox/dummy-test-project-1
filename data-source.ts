import { DataSource, DataSourceOptions } from 'typeorm';
import { config } from 'dotenv';
import { join } from 'path';

config();

const dataSourceOptions: DataSourceOptions = {
  type: 'better-sqlite3', // Rule 13, 52
  database: process.env.DATABASE_URL || './data/new_apps.db',
  entities: [
    join(__dirname, '**', '*.entity.{ts,js}'),
  ],
  migrations: [
    join(__dirname, 'src', 'migrations', '*.{ts,js}'),
  ],
  synchronize: false, // Never use synchronize in production
  logging: true,
};

export const AppDataSource = new DataSource(dataSourceOptions);
