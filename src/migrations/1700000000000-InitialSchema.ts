import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';
import { RoleEnum } from '@common/enums/role.enum';

export class InitialSchema1700000000000 implements MigrationInterface {
  name = 'InitialSchema1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create roles table
    await queryRunner.createTable(
      new Table({
        name: 'roles',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()', // For PostgreSQL, use this. For SQLite, TypeORM handles UUID generation.
          },
          {
            name: 'name',
            type: 'varchar',
            isUnique: true, // Rule 49: isUnique: true
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,

    // Insert default roles
    await queryRunner.manager
      .createQueryBuilder()
      .insert()
      .into('roles')
      .values([
        { id: crypto.randomUUID(), name: RoleEnum.ADMIN },
        { id: crypto.randomUUID(), name: RoleEnum.MANAGER },
        { id: crypto.randomUUID(), name: RoleEnum.VIEWER },
      ])
      .execute();

    // Create users table
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'email',
            type: 'varchar',
            isUnique: true,
            isNullable: false,
          },
          {
            name: 'password_hash',
            type: 'varchar',
            isNullable: false,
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
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,

    // Create user_roles join table
    await queryRunner.createTable(
      new Table({
        name: 'user_roles',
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

    // Add foreign key for user_roles to users
    await queryRunner.createForeignKey(
      'user_roles',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),

    // Add foreign key for user_roles to roles
    await queryRunner.createForeignKey(
      'user_roles',
      new TableForeignKey({
        columnNames: ['role_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'roles',
        onDelete: 'CASCADE',
      }),

    // Create refresh_tokens table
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
            isNullable: false,
          },
          {
            name: 'token',
            type: 'varchar',
            isUnique: true,
            isNullable: false,
          },
          {
            name: 'expires_at',
            type: 'datetime',
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,

    // Add foreign key for refresh_tokens to users
    await queryRunner.createForeignKey(
      'refresh_tokens',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),

    // Create file_uploads table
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
            isNullable: false,
          },
          {
            name: 'path',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'mimetype',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'size',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'user_id',
            type: 'varchar',
            isNullable: true, // Can be null if file is uploaded by an anonymous user or for public access
          },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,

    // Add foreign key for file_uploads to users (optional)
    await queryRunner.createForeignKey(
      'file_uploads',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL', // If user is deleted, set user_id to null
      }),

    // Create notifications table
    await queryRunner.createTable(
      new Table({
        name: 'notifications',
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
            isNullable: false,
          },
          {
            name: 'title',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'message',
            type: 'text',
            isNullable: false,
          },
          {
            name: 'is_read',
            type: 'boolean',
            default: false,
          },
          {
            name: 'type',
            type: 'varchar',
            isNullable: true, // e.g., 'system', 'alert', 'message'
          },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'read_at',
            type: 'datetime',
            isNullable: true,
          },
        ],
      }),
      true,

    // Add foreign key for notifications to users
    await queryRunner.createForeignKey(
      'notifications',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign keys first
    const fileUploadsTable = await queryRunner.getTable('file_uploads');
    const fileUploadsUserForeignKey = fileUploadsTable?.foreignKeys.find(
      (fk) => fk.columnNames.indexOf('user_id') !== -1,
    if (fileUploadsUserForeignKey) {
      await queryRunner.dropForeignKey('file_uploads', fileUploadsUserForeignKey);
    }

    const notificationsTable = await queryRunner.getTable('notifications');
    const notificationsUserForeignKey = notificationsTable?.foreignKeys.find(
      (fk) => fk.columnNames.indexOf('user_id') !== -1,
    if (notificationsUserForeignKey) {
      await queryRunner.dropForeignKey('notifications', notificationsUserForeignKey);
    }

    const refreshTokensTable = await queryRunner.getTable('refresh_tokens');
    const refreshTokensUserForeignKey = refreshTokensTable?.foreignKeys.find(
      (fk) => fk.columnNames.indexOf('user_id') !== -1,
    if (refreshTokensUserForeignKey) {
      await queryRunner.dropForeignKey('refresh_tokens', refreshTokensUserForeignKey);
    }

    const userRolesTable = await queryRunner.getTable('user_roles');
    const userRolesUserForeignKey = userRolesTable?.foreignKeys.find(
      (fk) => fk.columnNames.indexOf('user_id') !== -1,
    if (userRolesUserForeignKey) {
      await queryRunner.dropForeignKey('user_roles', userRolesUserForeignKey);
    }
    const userRolesRoleForeignKey = userRolesTable?.foreignKeys.find(
      (fk) => fk.columnNames.indexOf('role_id') !== -1,
    if (userRolesRoleForeignKey) {
      await queryRunner.dropForeignKey('user_roles', userRolesRoleForeignKey);
    }

    // Drop tables in reverse order of creation (or dependency)
    await queryRunner.dropTable('notifications');
    await queryRunner.dropTable('file_uploads');
    await queryRunner.dropTable('refresh_tokens');
    await queryRunner.dropTable('user_roles');
    await queryRunner.dropTable('users');
    await queryRunner.dropTable('roles');
  }
}
