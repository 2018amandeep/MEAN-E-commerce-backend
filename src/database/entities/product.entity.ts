import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, BeforeInsert, Index } from 'typeorm';
import { Category } from './category.entity';
import { User } from './user.entity';
import { v4 as uuidv4 } from 'uuid';

/**
 * Product entity representing items in the e-commerce system
 * Each product belongs to a category and has pricing/image information
 * Optimized with indexes for search and sorting operations
 */
@Entity('products')
@Index(['name']) // Index for name-based searches
@Index(['price']) // Index for price-based sorting
@Index(['categoryId']) // Index for category filtering
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  image: string; // Store image path/URL

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ unique: true, length: 36 })
  uniqueId: string;

  @Column()
  categoryId: number;

  @Column()
  createdById: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relationship: Product belongs to one category
  @ManyToOne(() => Category, category => category.products, { eager: true })
  @JoinColumn({ name: 'categoryId' })
  category: Category;

  // Relationship: Product created by one user
  @ManyToOne(() => User, user => user.products)
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  /**
   * Auto-generate unique ID before inserting new product
   * Uses UUID v4 for guaranteed uniqueness across distributed systems
   */
  @BeforeInsert()
  generateUniqueId() {
    this.uniqueId = uuidv4();
  }
}