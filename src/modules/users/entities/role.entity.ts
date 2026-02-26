import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from 'typeorm';
import { User } from '@modules/users/entities/user.entity';
import { RoleEnum } from '@common/enums/role.enum';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id: string; // Rule 1

  @Column({ unique: true, enum: RoleEnum }) // Rule 1, 17
  name: RoleEnum;

  @ManyToMany(() => User, (user: User) => user.roles) // Rule 4
  users: User[]; // Rule 1
}
