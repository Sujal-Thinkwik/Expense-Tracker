import { button, escapeHtml, layout, type RenderedMail } from "./layout.js";

export type PasswordResetMailData = {
  firstName: string;
  resetUrl: string;
  expiresInMinutes: number;
};

export const passwordResetTemplate = ({
  firstName,
  resetUrl,
  expiresInMinutes,
}: PasswordResetMailData): RenderedMail => ({
  subject: "Reset your Expense Tracker password",
  text:
    `Hi ${firstName},\n\n` +
    `Reset your password using this link: ${resetUrl}\n\n` +
    `This link expires in ${expiresInMinutes} minutes. If you did not request it, ignore this email.`,
  html: layout({
    title: "Reset your password",
    body:
      `<p>Hi ${escapeHtml(firstName)},</p>` +
      `<p>Use the link below to choose a new password. This link expires in ${expiresInMinutes} minutes.</p>` +
      button("Reset password", resetUrl) +
      `<p style="font-size: 13px; color: #6b7280;">If you didn't request a password reset, you can safely ignore this email.</p>`,
  }),
});
