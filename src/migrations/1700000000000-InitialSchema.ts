import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableUnique } from 'typeorm';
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
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()', // For PostgreSQL, for SQLite, TypeORM handles UUID generation
          },
          {
            name: 'name',
            type: 'varchar',
            isUnique: true, // RULE 49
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
          },
        ],
      }),
      true,
    );

    // Insert default roles
    await queryRunner.manager.insert('roles', [
      { name: RoleEnum.ADMIN },
      { name: RoleEnum.MANAGER },
      { name: RoleEnum.VIEWER },
      { name: RoleEnum.USER },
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
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'email',
            type: 'varchar',
            isUnique: true, // RULE 49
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

    // Add foreign keys to user_roles
    await queryRunner.createForeignKey(
      'user_roles',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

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
            isUnique: true, // RULE 49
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
    );

    // Add foreign key to refresh_tokens
    await queryRunner.createForeignKey(
      'refresh_tokens',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    // Create file_uploads table (RULE 31)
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
            name: 'original_name',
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
            name: 'path',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'user_id',
            type: 'varchar',
            isNullable: true, // Can be null if uploaded by guest or for public files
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

    // Add foreign key to file_uploads (optional, if user_id is nullable)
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
    const fileUploadsForeignKey = fileUploadsTable?.foreignKeys.find(fk => fk.columnNames.indexOf('user_id') !== -1);
    if (fileUploadsForeignKey) {
      await queryRunner.dropForeignKey('file_uploads', fileUploadsForeignKey);
    }

    const refreshTokensTable = await queryRunner.getTable('refresh_tokens');
    const refreshTokensForeignKey = refreshTokensTable?.foreignKeys.find(fk => fk.columnNames.indexOf('user_id') !== -1);
    if (refreshTokensForeignKey) {
      await queryRunner.dropForeignKey('refresh_tokens', refreshTokensForeignKey);
    }

    const userRolesTable = await queryRunner.getTable('user_roles');
    const userRolesForeignKey1 = userRolesTable?.foreignKeys.find(fk => fk.columnNames.indexOf('user_id') !== -1);
    if (userRolesForeignKey1) {
      await queryRunner.dropForeignKey('user_roles', userRolesForeignKey1);
    }
    const userRolesForeignKey2 = userRolesTable?.foreignKeys.find(fk => fk.columnNames.indexOf('role_id') !== -1);
    if (userRolesForeignKey2) {
      await queryRunner.dropForeignKey('user_roles', userRolesForeignKey2);
    }

    // Drop tables
    await queryRunner.dropTable('file_uploads');
    await queryRunner.dropTable('refresh_tokens');
    await queryRunner.dropTable('user_roles');
    await queryRunner.dropTable('users');
    await queryRunner.dropTable('roles');
  }
}
