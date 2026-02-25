import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from 'typeorm';
import { User } from './user.entity';
import { RoleEnum } from '@common/enums/role.enum';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, enum: RoleEnum })
  name: RoleEnum;

  @Column({ nullable: true })
  description: string;

  @ManyToMany(() => User, (user: User) => user.roles)
  users: User[];
}
