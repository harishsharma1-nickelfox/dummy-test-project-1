import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
} from 'typeorm';
import { User } from '@modules/users/entities/user.entity';
import { RoleEnum } from '@common/enums/role.enum';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id: string; // RULE 1

  @Column({ type: 'varchar', unique: true }) // RULE 17: Ensure column type matches enum or cast
  name: RoleEnum; // RULE 1

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date; // RULE 1

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date; // RULE 1

  @ManyToMany(() => User, (user: User) => user.roles) // RULE 4
  users: User[]; // RULE 1
}
