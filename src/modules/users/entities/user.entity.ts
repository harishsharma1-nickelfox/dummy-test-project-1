import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Role } from '@modules/users/entities/role.entity'; // RULE 25

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string; // RULE 1

  @Column({ unique: true })
  email: string; // RULE 1

  @Column({ name: 'password_hash' })
  passwordHash: string; // RULE 1

  @Column({ name: 'first_name', nullable: true })
  firstName: string; // RULE 1

  @Column({ name: 'last_name', nullable: true })
  lastName: string; // RULE 1

  @Column({ default: true })
  isActive: boolean; // RULE 1

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date; // RULE 1

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date; // RULE 1

  @ManyToMany(() => Role, (role: Role) => role.users, { eager: true }) // RULE 4
  @JoinTable({
    name: 'user_roles',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'role_id', referencedColumnName: 'id' },
  })
  roles: Role[]; // RULE 1
}
