import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from 'typeorm';
import { User } from '@modules/users/entities/user.entity';
import { RoleEnum } from '@common/enums/role.enum';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id: string; // Rule 1

  @Column({ type: 'varchar', unique: true, enum: RoleEnum }) // Rule 49: isUnique for migrations, unique for entity
  name: RoleEnum; // Rule 1

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP', name: 'created_at' })
  createdAt: Date; // Rule 1

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP', name: 'updated_at' })
  updatedAt: Date; // Rule 1

  @ManyToMany(() => User, (user: User) => user.roles) // Rule 4
  users: User[]; // Rule 1
}
