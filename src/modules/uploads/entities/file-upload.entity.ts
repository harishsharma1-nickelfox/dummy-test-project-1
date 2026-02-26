import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '@modules/users/entities/user.entity'; // Rule 25, 31

@Entity('file_uploads')
export class FileUpload {
  @PrimaryGeneratedColumn('uuid')
  id: string; // Rule 1

  @Column() // Rule 1
  filename: string;

  @Column() // Rule 1
  mimetype: string;

  @Column() // Rule 1
  size: number;

  @Column() // Rule 1
  path: string;

  @Column({ name: 'user_id', nullable: true }) // Rule 1
  userId: string;

  @Column({ name: 'created_at', default: () => 'CURRENT_TIMESTAMP' }) // Rule 1
  createdAt: Date;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User; // Rule 1
}
