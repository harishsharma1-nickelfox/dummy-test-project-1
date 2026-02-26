import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableColumn } from 'typeorm';
import { RoleEnum } from '@common/enums/role.enum';

export class InitialSchema1700000000000 implements MigrationInterface {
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
            isGenerated: true,
            generationStrategy: 'uuid',
          },
          {
            name: 'name',
            type: 'varchar',
            isUnique: true, // Rule 49
            enum: Object.values(RoleEnum),
          },
        ],
      }),
      true,
    );

    // Seed roles
    await queryRunner.manager.insert('roles', [
      { name: RoleEnum.ADMIN },
      { name: RoleEnum.MANAGER },
      { name: RoleEnum.VIEWER },
    ]);

    // Create users table
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'uuid',
          },
          {
            name: 'email',
            type: 'varchar',
            isUnique: true, // Rule 49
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
    );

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
    );

    // Add foreign key for user_roles to users
    await queryRunner.createForeignKey(
      'user_roles',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    // Add foreign key for user_roles to roles
    await queryRunner.createForeignKey(
      'user_roles',
      new TableForeignKey({
        columnNames: ['role_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'roles',
        onDelete: 'CASCADE',
      }),
    );

    // Create refresh_tokens table
    await queryRunner.createTable(
      new Table({
        name: 'refresh_tokens',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'uuid',
          },
          {
            name: 'user_id',
            type: 'varchar',
          },
          {
            name: 'token',
            type: 'varchar',
            isUnique: true, // Rule 49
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
    );

    // Add foreign key for refresh_tokens to users
    await queryRunner.createForeignKey(
      'refresh_tokens',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    // Create file_uploads table (Rule 31)
    await queryRunner.createTable(
      new Table({
        name: 'file_uploads',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'uuid',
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
            name: 'size',
            type: 'integer',
          },
          {
            name: 'path',
            type: 'varchar',
          },
          {
            name: 'user_id',
            type: 'varchar',
            isNullable: true, // Files can be uploaded by anonymous users or associated later
          },
          {
            name: 'created_at',
            type: 'datetime',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Add foreign key for file_uploads to users (optional, can be null)
    await queryRunner.createForeignKey(
      'file_uploads',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL', // If user is deleted, set user_id to NULL
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign keys first
    const fileUploadsTable = await queryRunner.getTable('file_uploads');
    const fileUploadsUserForeignKey = fileUploadsTable?.foreignKeys.find(fk => fk.columnNames.indexOf('user_id') !== -1);
    if (fileUploadsUserForeignKey) {
      await queryRunner.dropForeignKey('file_uploads', fileUploadsUserForeignKey);
    }

    const refreshTokensTable = await queryRunner.getTable('refresh_tokens');
    const refreshTokensUserForeignKey = refreshTokensTable?.foreignKeys.find(fk => fk.columnNames.indexOf('user_id') !== -1);
    if (refreshTokensUserForeignKey) {
      await queryRunner.dropForeignKey('refresh_tokens', refreshTokensUserForeignKey);
    }

    const userRolesTable = await queryRunner.getTable('user_roles');
    const userRolesUserForeignKey = userRolesTable?.foreignKeys.find(fk => fk.columnNames.indexOf('user_id') !== -1);
    if (userRolesUserForeignKey) {
      await queryRunner.dropForeignKey('user_roles', userRolesUserForeignKey);
    }
    const userRolesRoleForeignKey = userRolesTable?.foreignKeys.find(fk => fk.columnNames.indexOf('role_id') !== -1);
    if (userRolesRoleForeignKey) {
      await queryRunner.dropForeignKey('user_roles', userRolesRoleForeignKey);
    }

    // Drop tables
    await queryRunner.dropTable('file_uploads');
    await queryRunner.dropTable('refresh_tokens');
    await queryRunner.dropTable('user_roles');
    await queryRunner.dropTable('users');
    await queryRunner.dropTable('roles');
  }
}
