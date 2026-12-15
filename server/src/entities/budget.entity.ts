import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
  type Relation,
} from "typeorm";

import { Category } from "./category.entity.js";
import { numericTransformer } from "./transformers.js";
import { User } from "./user.entity.js";

/** A monthly spending limit for one debit category; applies to every month until changed. */
@Entity({ name: "budgets" })
@Unique("budgets_user_id_category_id_key", ["userId", "categoryId"])
@Check(`"amount" > 0`)
export class Budget {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "user_id", type: "uuid" })
  userId!: string;

  @Column({ name: "category_id", type: "uuid" })
  categoryId!: string;

  @Column({ type: "numeric", precision: 14, scale: 2, transformer: numericTransformer })
  amount!: number;

  @CreateDateColumn({ name: "created_at", type: "timestamptz", precision: 6 })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz", precision: 6 })
  updatedAt!: Date;

  @ManyToOne(() => User, (user) => user.budgets, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user?: Relation<User>;

  /** CASCADE: deleting a category removes its budget too. */
  @ManyToOne(() => Category, (category) => category.budgets, { onDelete: "CASCADE" })
  @JoinColumn({ name: "category_id" })
  category?: Relation<Category>;
}
