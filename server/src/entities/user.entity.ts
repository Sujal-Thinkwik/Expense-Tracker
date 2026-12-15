import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  type Relation,
} from "typeorm";

import { Budget } from "./budget.entity.js";
import { Category } from "./category.entity.js";
import { Transaction } from "./transaction.entity.js";

@Entity({ name: "users" })
export class User {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "first_name", type: "varchar", length: 100 })
  firstName!: string;

  @Column({ name: "last_name", type: "varchar", length: 100 })
  lastName!: string;

  @Column({ type: "varchar", length: 255, unique: true })
  email!: string;

  /** Hashed. Not loaded unless asked for with `select` / `addSelect`. */
  @Column({ type: "varchar", length: 255, select: false })
  password!: string;

  /** Goes up by one on logout; tokens issued with an older value stop working. */
  @Column({ name: "token_version", type: "integer", default: 0 })
  tokenVersion!: number;

  /** True after sign-up until the user creates their password on first sign-in. */
  @Column({ name: "is_first_time", type: "boolean", default: false })
  isFirstTime!: boolean;

  /** When true, sign-in also needs a one-time code sent by email. */
  @Column({ name: "two_factor_enabled", type: "boolean", default: false })
  twoFactorEnabled!: boolean;

  @CreateDateColumn({ name: "created_at", type: "timestamptz", precision: 6, nullable: true })
  createdAt!: Date | null;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz", precision: 6, nullable: true })
  updatedAt!: Date | null;

  @OneToMany(() => Category, (category) => category.user)
  categories?: Relation<Category[]>;

  @OneToMany(() => Transaction, (transaction) => transaction.user)
  transactions?: Relation<Transaction[]>;

  @OneToMany(() => Budget, (budget) => budget.user)
  budgets?: Relation<Budget[]>;
}
