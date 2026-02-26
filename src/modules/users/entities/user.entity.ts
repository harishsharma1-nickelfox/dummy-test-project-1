import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, JoinTable } from 'typeorm';
import { Role } from '@modules/users/entities/role.entity'; // Rule 37

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string; // Rule 1

  @Column({ unique: true }) // Rule 49: isUnique is for migrations, unique is for entity
  email: string; // Rule 1

  @Column({ name: 'password_hash' })
  passwordHash: string; // Rule 1

  @Column({ nullable: true, name: 'first_name' })
  firstName: string; // Rule 1

  @Column({ nullable: true, name: 'last_name' })
  lastName: string; // Rule 1

  @Column({ default: true })
  isActive: boolean; // Rule 1

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP', name: 'created_at' })
  createdAt: Date; // Rule 1

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP', name: 'updated_at' })
  updatedAt: Date; // Rule 1

  @ManyToMany(() => Role, (role: Role) => role.users, { eager: true }) // Rule 4, RBAC: eager loading
  @JoinTable({
    name: 'users_roles_roles',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'role_id', referencedColumnName: 'id' },
  })
  roles: Role[]; // Rule 1
}
