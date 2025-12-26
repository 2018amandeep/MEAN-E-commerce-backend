import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Exclude } from 'class-transformer';
import { Product } from './product.entity';

/**
 * User entity representing system users with authentication capabilities
 * Supports email-based authentication with encrypted passwords
 */
@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 255 })
  email: string;

  @Column({ length: 255 })
  @Exclude() // Exclude password from serialization
  password: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relationship: User can create multiple products
  @OneToMany(() => Product, product => product.createdBy)
  products: Product[];
}