import dotenv from "dotenv";
import { Resend } from "resend";
import {
  type MailTemplateData,
  type MailTemplateName,
  renderMailTemplate,
} from "../templates/mail/index.js";

dotenv.config();

/**
 * Sends email through Resend (https://resend.com), using RESEND_API_KEY from .env.
 *
 * - MAIL_FROM must use a domain verified in Resend. Until you verify one, use
 *   "Expense Tracker <onboarding@resend.dev>": Resend then only delivers to the
 *   email address of your own Resend account.
 * - With no RESEND_API_KEY set, mails are printed to the server log instead of
 *   sent, so the app still works without a mail account.
 *
 * The content of each mail lives in src/templates/mail/; this file only sends.
 */
const MAIL_FROM = process.env.MAIL_FROM ?? "Expense Tracker <onboarding@resend.dev>";
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

/**
 * Renders the named template with its data and sends it, e.g.
 * sendMail(user.email, "welcome", { firstName, signInUrl }).
 * Throws if Resend rejects the mail, so callers can catch and log it.
 */
export async function sendMail<Name extends MailTemplateName>(
  to: string,
  template: Name,
  data: MailTemplateData[Name],
): Promise<void> {
  const { subject, text, html } = renderMailTemplate(template, data);

  if (!resend) {
    console.log(
      `[mail] RESEND_API_KEY not set, not sent. To: ${to} | Template: ${template} | Subject: ${subject}\n${text}`,
    );
    return;
  }

  // Resend reports failures in `error` rather than throwing.
  const { data: sent, error } = await resend.emails.send({ from: MAIL_FROM, to, subject, text, html });
  if (error) {
    throw new Error(`Resend rejected "${template}" to ${to}: ${error.name}: ${error.message}`);
  }
  console.log(`[mail] Sent "${template}" to ${to} (${sent?.id})`);
}
