import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, BeforeInsert } from 'typeorm';
import { Product } from './product.entity';
import { v4 as uuidv4 } from 'uuid';

/**
 * Category entity for organizing products into logical groups
 * Features auto-generated unique IDs and hierarchical product relationships
 */
@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  name: string;

  @Column({ unique: true, length: 36 })
  uniqueId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relationship: Category can have multiple products
  @OneToMany(() => Product, product => product.category)
  products: Product[];

  /**
   * Auto-generate unique ID before inserting new category
   * Uses UUID v4 for guaranteed uniqueness across distributed systems
   */
  @BeforeInsert()
  generateUniqueId() {
    this.uniqueId = uuidv4();
  }
}