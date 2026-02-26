import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';
import { RoleEnum } from '@common/enums/role.enum';
import * as crypto from 'crypto';

export class InitialSchema1700000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Users Table
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()', // For PostgreSQL, for SQLite it's handled by TypeORM
          },
          {
            name: 'email',
            type: 'varchar',
            isUnique: true,
          },
          {
            name: 'password_hash',
            type: 'varchar',
          },
          {
            name: 'first_name',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'last_name',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'is_active',
            type: 'boolean',
            default: true,
          },
        ],
      }),
      true,

    // Roles Table
    await queryRunner.createTable(
      new Table({
        name: 'roles',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'name',
            type: 'varchar', // SQLite does not have enum type, use varchar
            isUnique: true,
          },
        ],
      }),
      true,

    // Seed Roles
    await queryRunner.manager.insert('roles', [
      { id: crypto.randomUUID(), name: RoleEnum.ADMIN },
      { id: crypto.randomUUID(), name: RoleEnum.MANAGER },
      { id: crypto.randomUUID(), name: RoleEnum.VIEWER },
    ]);

    // Users_Roles_Roles (Many-to-Many Join Table)
    await queryRunner.createTable(
      new Table({
        name: 'users_roles_roles',
        columns: [
          {
            name: 'user_id',
            type: 'varchar',
            isPrimary: true,
          },
          {
            name: 'role_id',
            type: 'varchar',
            isPrimary: true,
          },
        ],
      }),
      true,

    await queryRunner.createForeignKey(
      'users_roles_roles',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),

    await queryRunner.createForeignKey(
      'users_roles_roles',
      new TableForeignKey({
        columnNames: ['role_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'roles',
        onDelete: 'CASCADE',
      }),

    // Refresh Tokens Table
    await queryRunner.createTable(
      new Table({
        name: 'refresh_tokens',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'user_id',
            type: 'varchar',
          },
          {
            name: 'token',
            type: 'varchar',
            isUnique: true,
          },
          {
            name: 'expires_at',
            type: 'datetime',
          },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,

    await queryRunner.createForeignKey(
      'refresh_tokens',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),

    await queryRunner.createIndex(
      'refresh_tokens',
      new TableIndex({
        name: 'IDX_REFRESH_TOKEN_USER_ID',
        columnNames: ['user_id'],
      }),

    // File Uploads Table
    await queryRunner.createTable(
      new Table({
        name: 'file_uploads',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'filename',
            type: 'varchar',
          },
          {
            name: 'mimetype',
            type: 'varchar',
          },
          {
            name: 'path',
            type: 'varchar',
          },
          {
            name: 'size',
            type: 'int',
          },
          {
            name: 'uploaded_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'uploaded_by_id',
            type: 'varchar',
            isNullable: true,
          },
        ],
      }),
      true,

    await queryRunner.createForeignKey(
      'file_uploads',
      new TableForeignKey({
        columnNames: ['uploaded_by_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL',
      }),

    await queryRunner.createIndex(
      'file_uploads',
      new TableIndex({
        name: 'IDX_FILE_UPLOAD_USER_ID',
        columnNames: ['uploaded_by_id'],
      }),
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('file_uploads', 'FK_FILE_UPLOAD_USER_ID');
    await queryRunner.dropIndex('file_uploads', 'IDX_FILE_UPLOAD_USER_ID');
    await queryRunner.dropTable('file_uploads');

    await queryRunner.dropForeignKey('refresh_tokens', 'FK_REFRESH_TOKEN_USER_ID');
    await queryRunner.dropIndex('refresh_tokens', 'IDX_REFRESH_TOKEN_USER_ID');
    await queryRunner.dropTable('refresh_tokens');

    await queryRunner.dropForeignKey('users_roles_roles', 'FK_USERS_ROLES_ROLES_ROLE_ID');
    await queryRunner.dropForeignKey('users_roles_roles', 'FK_USERS_ROLES_ROLES_USER_ID');
    await queryRunner.dropTable('users_roles_roles');

    await queryRunner.dropTable('roles');
    await queryRunner.dropTable('users');
  }
}
