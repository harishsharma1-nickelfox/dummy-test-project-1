import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from 'typeorm';
import { User } from '@modules/users/entities/user.entity';
import { RoleEnum } from '@common/enums/role.enum';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', unique: true }) // SQLite does not have enum type, use varchar
  name: RoleEnum;

  @ManyToMany(() => User, (user: User) => user.roles)
  users: User[];
}
