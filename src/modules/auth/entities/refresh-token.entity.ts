import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '@modules/users/entities/user.entity';

@Entity('refresh_tokens')
export class RefreshToken {
  @PrimaryGeneratedColumn('uuid')
  id: string; // Rule 1

  @Column({ name: 'user_id' })
  userId: string; // Rule 1

  @Column({ unique: true }) // Rule 49: isUnique is for TableColumnOptions, unique is for @Column
  token: string; // Rule 1

  @Column({ name: 'expires_at' })
  expiresAt: Date; // Rule 1

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date; // Rule 1

  @ManyToOne(() => User, (user: User) => user.id, { onDelete: 'CASCADE' }) // Rule 4
  @JoinColumn({ name: 'user_id' })
  user: User; // Rule 1
}
