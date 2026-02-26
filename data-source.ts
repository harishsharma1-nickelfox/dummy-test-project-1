import { DataSource, DataSourceOptions } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';
import { User } from '@modules/users/entities/user.entity';
import { Role } from '@modules/users/entities/role.entity';
import { RefreshToken } from '@modules/auth/entities/refresh-token.entity';
import { FileUpload } from '@modules/uploads/entities/file-upload.entity';

config();

const configService = new ConfigService();

const dataSourceOptions: DataSourceOptions = {
  type: 'better-sqlite3',
  database: configService.get<string>('DATABASE_URL') ?? './data/my_appss.db',
  entities: [User, Role, RefreshToken, FileUpload],
  migrations: ['dist/migrations/*.js'],
  synchronize: false,
};

export const AppDataSource = new DataSource(dataSourceOptions);
