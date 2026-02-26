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
  id: string; // RULE 1

  @Column({ name: 'user_id' })
  userId: string; // RULE 1

  @Column({ unique: true })
  token: string; // RULE 1

  @Column({ name: 'expires_at' })
  expiresAt: Date; // RULE 1

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date; // RULE 1

  @ManyToOne(() => User, { onDelete: 'CASCADE', eager: true })
  @JoinColumn({ name: 'user_id' })
  user: User; // RULE 1
}
