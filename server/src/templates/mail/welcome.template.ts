import { button, escapeHtml, layout, type RenderedMail } from "./layout.js";

/** Data the welcome mail needs. Links come from the caller, not from here. */
export type WelcomeMailData = {
  firstName: string;
  signInUrl: string;
};

/** Sent right after registering. */
export const welcomeTemplate = ({ firstName, signInUrl }: WelcomeMailData): RenderedMail => ({
  subject: "Welcome to Expense Tracker",
  text:
    `Hi ${firstName},\n\n` +
    `Your Expense Tracker account is ready.\n` +
    `Sign in at ${signInUrl}. On your first sign-in you'll be asked to create your password.\n\n` +
    `If you didn't register, you can ignore this email.`,
  html: layout({
    title: "Welcome to Expense Tracker",
    body: `
      <p>Hi ${escapeHtml(firstName)},</p>
      <p>Your account is ready. On your first sign-in you'll be asked to create your password.</p>
      ${button("Sign in", signInUrl)}
      <p style="font-size: 13px; color: #6b7280;">If you didn't register, you can ignore this email.</p>`,
  }),
});
