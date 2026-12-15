import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  type Relation,
} from "typeorm";

import { Category } from "./category.entity.js";
import { PAYMENT_METHODS, TRANSACTION_TYPES, type PaymentMethod, type TransactionType } from "./enums.js";
import { numericTransformer } from "./transformers.js";
import { User } from "./user.entity.js";

/** Money in (CREDIT) or out (DEBIT), always filed under one of the user's categories. */
@Entity({ name: "transactions" })
@Index("transactions_category_id_idx", ["categoryId"])
@Check(`"amount" > 0`)
@Check(`"method" IN (${PAYMENT_METHODS.map((m) => `'${m}'`).join(", ")})`)
export class Transaction {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "user_id", type: "uuid" })
  userId!: string;

  @Column({ name: "category_id", type: "uuid" })
  categoryId!: string;

  @Column({ type: "enum", enum: TRANSACTION_TYPES, enumName: "transaction_type" })
  type!: TransactionType;

  @Column({ type: "numeric", precision: 14, scale: 2, transformer: numericTransformer })
  amount!: number;

  /** YYYY-MM-DD */
  @Column({ type: "date" })
  date!: string;

  @Column({ type: "varchar", length: 10, default: "UPI" })
  method!: PaymentMethod;

  @Column({ type: "varchar", length: 255, nullable: true })
  note!: string | null;

  @CreateDateColumn({ name: "created_at", type: "timestamptz", precision: 6 })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz", precision: 6 })
  updatedAt!: Date;

  @ManyToOne(() => User, (user) => user.transactions, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user?: Relation<User>;

  /** RESTRICT: a category can't be deleted while transactions use it. */
  @ManyToOne(() => Category, (category) => category.transactions, { onDelete: "RESTRICT" })
  @JoinColumn({ name: "category_id" })
  category?: Relation<Category>;
}
