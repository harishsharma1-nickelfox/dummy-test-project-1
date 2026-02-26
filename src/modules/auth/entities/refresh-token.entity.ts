import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '@modules/users/entities/user.entity'; // Rule 25

@Entity('refresh_tokens')
export class RefreshToken {
  @PrimaryGeneratedColumn('uuid')
  id: string; // Rule 1

  @Column({ name: 'user_id' }) // Rule 1
  userId: string;

  @Column({ unique: true }) // Rule 1
  token: string;

  @Column({ name: 'expires_at' }) // Rule 1
  expiresAt: Date;

  @Column({ name: 'created_at', default: () => 'CURRENT_TIMESTAMP' }) // Rule 1
  createdAt: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User; // Rule 1
}
