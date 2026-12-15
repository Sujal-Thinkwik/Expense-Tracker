import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
  type Relation,
} from "typeorm";

import { Budget } from "./budget.entity.js";
import { Transaction } from "./transaction.entity.js";
import { TRANSACTION_TYPES, type TransactionType } from "./enums.js";
import { User } from "./user.entity.js";

@Entity({ name: "categories" })
@Unique("categories_user_id_name_type_key", ["userId", "name", "type"])
@Index("categories_user_id_idx", ["userId"])
export class Category {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "user_id", type: "uuid" })
  userId!: string;

  @Column({ type: "varchar", length: 100 })
  name!: string;

  @Column({ type: "enum", enum: TRANSACTION_TYPES, enumName: "transaction_type" })
  type!: TransactionType;

  @Column({ type: "varchar", length: 20, default: "blue" })
  color!: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  description!: string | null;

  @CreateDateColumn({ name: "created_at", type: "timestamptz", precision: 6 })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz", precision: 6 })
  updatedAt!: Date;

  @ManyToOne(() => User, (user) => user.categories, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user?: Relation<User>;

  @OneToMany(() => Transaction, (transaction) => transaction.category)
  transactions?: Relation<Transaction[]>;

  @OneToMany(() => Budget, (budget) => budget.category)
  budgets?: Relation<Budget[]>;
}
