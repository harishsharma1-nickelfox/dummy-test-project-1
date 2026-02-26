import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from 'typeorm';
import { User } from '@modules/users/entities/user.entity'; // Rule 4
import { RoleEnum } from '@common/enums/role.enum';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id: string; // Rule 1

  @Column({ type: 'varchar', unique: true }) // Rule 49: isUnique is for TableColumnOptions, unique is for @Column
  name: RoleEnum; // Rule 1

  @ManyToMany(() => User, (user: User) => user.roles) // Rule 4
  users: User[]; // Rule 1
}
