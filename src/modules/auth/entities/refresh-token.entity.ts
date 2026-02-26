import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '@modules/users/entities/user.entity';

@Entity('refresh_tokens')
export class RefreshToken {
  @PrimaryGeneratedColumn('uuid')
  id: string; // Rule 1

  @Column({ name: 'user_id' })
  userId: string; // Rule 1

  @Column({ unique: true }) // Rule 49: isUnique for migrations, unique for entity
  token: string; // Rule 1

  @Column({ type: 'datetime', name: 'expires_at' })
  expiresAt: Date; // Rule 1

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP', name: 'created_at' })
  createdAt: Date; // Rule 1

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User; // Rule 1
}
