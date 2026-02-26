import { DataSource, DataSourceOptions } from 'typeorm';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config();

const entitiesPath = path.join(__dirname, 'src', '**', '*.entity.{ts,js}');
const migrationsPath = path.join(__dirname, 'src', 'migrations', '*.{ts,js}');

export const dataSourceOptions: DataSourceOptions = {
  type: 'better-sqlite3',
  database: process.env.DATABASE_URL || './data/my_autos.db',
  entities: [entitiesPath],
  migrations: [migrationsPath],
  synchronize: false, // Never use synchronize in production
  logging: ['query', 'error'],
};

const dataSource = new DataSource(dataSourceOptions);
export default dataSource;
