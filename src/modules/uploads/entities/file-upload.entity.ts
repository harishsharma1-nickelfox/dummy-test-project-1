import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '@modules/users/entities/user.entity';

@Entity('file_uploads')
export class FileUpload {
  @PrimaryGeneratedColumn('uuid')
  id: string; // Rule 1

  @Column()
  filename: string; // Rule 1

  @Column()
  mimetype: string; // Rule 1

  @Column()
  size: number; // Rule 1

  @Column()
  path: string; // Rule 1

  @Column({ name: 'user_id', nullable: true })
  userId: string; // Rule 1

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date; // Rule 1

  @ManyToOne(() => User, (user: User) => user.id, { onDelete: 'SET NULL', nullable: true }) // Rule 4
  @JoinColumn({ name: 'user_id' })
  user: User; // Rule 1
}
