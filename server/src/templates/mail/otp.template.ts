import { escapeHtml, layout, type RenderedMail } from "./layout.js";

/** Data the sign-in code mail needs. */
export type OtpMailData = {
  firstName: string;
  code: string;
  expiresInMinutes: number;
};

/** Sent on sign-in when two-factor sign-in is on. */
export const otpTemplate = ({ firstName, code, expiresInMinutes }: OtpMailData): RenderedMail => ({
  subject: `${code} is your Expense Tracker sign-in code`,
  text:
    `Hi ${firstName},\n\n` +
    `Your sign-in code is ${code}. It expires in ${expiresInMinutes} minutes.\n\n` +
    `If you didn't try to sign in, change your password: someone else knows it.`,
  html: layout({
    title: "Your sign-in code",
    body: `
      <p>Hi ${escapeHtml(firstName)},</p>
      <p>Enter this code to finish signing in. It expires in ${expiresInMinutes} minutes.</p>
      <p style="margin: 28px 0; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #111827;">
        ${escapeHtml(code)}
      </p>
      <p style="font-size: 13px; color: #6b7280;">
        If you didn't try to sign in, change your password: someone else knows it. Never share this code.
      </p>`,
  }),
});
