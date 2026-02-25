import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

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
            generationStrategy: 'uuid',
            // default: 'uuid_generate_v4()', // Removed for better-sqlite3 compatibility
          },
          {
            name: 'name',
            type: 'varchar',
            isUnique: true,
            isNullable: false,
          },
          {
            name: 'description',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'datetime', // Changed from 'timestamp'
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'datetime', // Changed from 'timestamp'
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Seed roles
    await queryRunner.manager
      .createQueryBuilder()
      .insert()
      .into('roles')
      .values([
        { id: crypto.randomUUID(), name: 'ADMIN', description: 'Administrator role' },
        { id: crypto.randomUUID(), name: 'MANAGER', description: 'Manager role' },
        { id: crypto.randomUUID(), name: 'VIEWER', description: 'Viewer role' },
        { id: crypto.randomUUID(), name: 'USER', description: 'Default user role' },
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
            // default: 'uuid_generate_v4()', // Removed for better-sqlite3 compatibility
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
            type: 'datetime', // Changed from 'timestamp'
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'datetime', // Changed from 'timestamp'
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Create users_roles join table
    await queryRunner.createTable(
      new Table({
        name: 'users_roles',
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

    // Add foreign key for user_id in users_roles
    await queryRunner.createForeignKey(
      'users_roles',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    // Add foreign key for role_id in users_roles
    await queryRunner.createForeignKey(
      'users_roles',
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
            generationStrategy: 'uuid',
            // default: 'uuid_generate_v4()', // Removed for better-sqlite3 compatibility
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
            type: 'datetime', // Changed from 'timestamp'
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Add foreign key for user_id in refresh_tokens
    await queryRunner.createForeignKey(
      'refresh_tokens',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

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
            // default: 'uuid_generate_v4()', // Removed for better-sqlite3 compatibility
          },
          {
            name: 'filename',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'mimetype',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'path',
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
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'datetime', // Changed from 'timestamp'
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Add foreign key for user_id in file_uploads
    await queryRunner.createForeignKey(
      'file_uploads',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign keys first
    const fileUploadsTable = await queryRunner.getTable('file_uploads');
    const fileUploadsForeignKey = fileUploadsTable?.foreignKeys.find(fk => fk.columnNames.includes('user_id'));
    if (fileUploadsForeignKey) {
      await queryRunner.dropForeignKey('file_uploads', fileUploadsForeignKey);
    }
    await queryRunner.dropTable('file_uploads');

    const refreshTokensTable = await queryRunner.getTable('refresh_tokens');
    const refreshTokensForeignKey = refreshTokensTable?.foreignKeys.find(fk => fk.columnNames.includes('user_id'));
    if (refreshTokensForeignKey) {
      await queryRunner.dropForeignKey('refresh_tokens', refreshTokensForeignKey);
    }
    await queryRunner.dropTable('refresh_tokens');

    const usersRolesTable = await queryRunner.getTable('users_roles');
    const usersRolesUserForeignKey = usersRolesTable?.foreignKeys.find(fk => fk.columnNames.includes('user_id'));
    if (usersRolesUserForeignKey) {
      await queryRunner.dropForeignKey('users_roles', usersRolesUserForeignKey);
    }
    const usersRolesRoleForeignKey = usersRolesTable?.foreignKeys.find(fk => fk.columnNames.includes('role_id'));
    if (usersRolesRoleForeignKey) {
      await queryRunner.dropForeignKey('users_roles', usersRolesRoleForeignKey);
    }
    await queryRunner.dropTable('users_roles');

    await queryRunner.dropTable('users');
    await queryRunner.dropTable('roles');
  }
}
