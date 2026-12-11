import dotenv from "dotenv";
import nodemailer, { type Transporter } from "nodemailer";
// import { Resend } from "resend";
import {
  type MailTemplateData,
  type MailTemplateName,
  renderMailTemplate,
} from "../templates/mail/index.js";

dotenv.config();

/**
 * Sends email through any SMTP account set in .env (Gmail with an app password,
 * Brevo, Mailtrap, ...). For testing, register with a disposable inbox such as
 * name@yopmail.com and read the mail at https://yopmail.com.
 *
 * With no SMTP_HOST set, mails are printed to the server log instead of sent,
 * so the app still works without a mail account.
 *
 * The content of each mail lives in src/templates/mail/; this file only sends.
 */
const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env;
const SMTP_PORT = Number(process.env.SMTP_PORT ?? 587);
const MAIL_FROM = process.env.MAIL_FROM ?? SMTP_USER ?? "Expense Tracker <no-reply@example.com>";

const transporter: Transporter | null = SMTP_HOST
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      // 465 uses TLS from the start; 587 upgrades with STARTTLS.
      secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : SMTP_PORT === 465,
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    })
  : null;

/**
 * Renders the named template with its data and sends it, e.g.
 * sendMail(user.email, "welcome", { firstName, signInUrl }).
 */
export async function sendMail<Name extends MailTemplateName>(
  to: string,
  template: Name,
  data: MailTemplateData[Name],
): Promise<void> {
  const { subject, text, html } = renderMailTemplate(template, data);

  if (!transporter) {
    console.log(
      `[mail] SMTP not configured, not sent. To: ${to} | Template: ${template} | Subject: ${subject}\n${text}`,
    );
    return;
  }
  const info = await transporter.sendMail({ from: MAIL_FROM, to, subject, text, html });
  console.log(`[mail] Sent "${template}" to ${to} (${info.messageId})`);
}

/* ------------------------------------------------------------------ Resend
 * Not in use: Resend only delivers to other addresses once a domain is
 * verified at resend.com/domains. To switch back: uncomment the import at the
 * top and this block, set RESEND_API_KEY (and a MAIL_FROM on the verified
 * domain) in .env, and use it in place of the SMTP sendMail above.
 *
 * const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
 *
 * export async function sendMailWithResend<Name extends MailTemplateName>(
 *   to: string,
 *   template: Name,
 *   data: MailTemplateData[Name],
 * ): Promise<void> {
 *   const { subject, text, html } = renderMailTemplate(template, data);
 *
 *   if (!resend) {
 *     console.log(`[mail] RESEND_API_KEY not set, not sent. To: ${to} | Template: ${template} | Subject: ${subject}\n${text}`);
 *     return;
 *   }
 *
 *   // Resend reports failures in `error` rather than throwing.
 *   const { data: sent, error } = await resend.emails.send({ from: MAIL_FROM, to, subject, text, html });
 *   if (error) {
 *     throw new Error(`Resend rejected "${template}" to ${to}: ${error.name}: ${error.message}`);
 *   }
 *   console.log(`[mail] Sent "${template}" to ${to} (${sent?.id})`);
 * }
 * ------------------------------------------------------------------------ */
