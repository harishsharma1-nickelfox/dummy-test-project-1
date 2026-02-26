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
  id: string; // RULE 1

  @Column()
  filename: string; // RULE 1

  @Column({ name: 'original_name' })
  originalName: string; // RULE 1

  @Column()
  mimetype: string; // RULE 1

  @Column()
  size: number; // RULE 1

  @Column()
  path: string; // RULE 1

  @Column({ name: 'user_id', nullable: true })
  userId: string; // RULE 1

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date; // RULE 1

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User; // RULE 1
}
