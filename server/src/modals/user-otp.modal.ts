import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryColumn,
  Unique,
  type Relation,
} from "typeorm";

import { User } from "./user.modal.js";

/**
 * The two-factor sign-in code waiting to be entered. One per user: a new code
 * replaces the previous one, and the row is deleted once its code is used.
 */
@Entity({ name: "user_otps" })
@Unique("user_otps_user_id_key", ["userId"])
export class UserOtp {
  /** Also the challengeToken the client sends back with the code. */
  @PrimaryColumn({ type: "uuid" })
  id!: string;

  @Column({ name: "user_id", type: "uuid" })
  userId!: string;

  /** HMAC-SHA256 (hex) of the code; the code itself is never stored. */
  @Column({ name: "code_hash", type: "varchar", length: 64 })
  codeHash!: string;

  /** Wrong codes entered so far. */
  @Column({ type: "integer", default: 0 })
  attempts!: number;

  @Column({ name: "expires_at", type: "timestamptz", precision: 6 })
  expiresAt!: Date;

  @CreateDateColumn({ name: "created_at", type: "timestamptz", precision: 6 })
  createdAt!: Date;

  @OneToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "user_id" })
  user?: Relation<User>;
}
