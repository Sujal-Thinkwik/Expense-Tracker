import sgMail, { type ResponseError } from "@sendgrid/mail";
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
 * Sends the app's emails. The content of each mail lives in
 * src/templates/mail/; this file only picks a provider and sends.
 *
 * Providers (MAIL_PROVIDER in .env):
 * - "sendgrid": SendGrid's HTTPS API (SENDGRID_API_KEY). Works on Render, whose
 *   free services block outgoing SMTP. MAIL_FROM must be a verified sender
 *   (SendGrid → Settings → Sender Authentication).
 * - "smtp": any SMTP account (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS),
 *   e.g. Gmail with an app password. Fine locally.
 * Without MAIL_PROVIDER: SendGrid if SENDGRID_API_KEY is set, else SMTP if
 * SMTP_HOST is set, else mails are printed to the server log instead of sent.
 *
 * For testing, register with a disposable inbox such as name@yopmail.com and
 * read the mail at https://yopmail.com.
 */
type Provider = "sendgrid" | "smtp" | "log";

const { SENDGRID_API_KEY, SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env;
const SMTP_PORT = Number(process.env.SMTP_PORT ?? 587);
const MAIL_FROM =
  process.env.MAIL_FROM ??
  SMTP_USER ??
  "Expense Tracker <no-reply@example.com>";

const provider: Provider = (() => {
  const chosen = process.env.MAIL_PROVIDER?.toLowerCase();
  if (chosen === "sendgrid" && SENDGRID_API_KEY) return "sendgrid";
  if (chosen === "smtp" && SMTP_HOST) return "smtp";
  if (chosen) {
    console.warn(
      `[mail] MAIL_PROVIDER=${chosen} is missing its settings; mails will be logged, not sent.`,
    );
    return "log";
  }
  if (SENDGRID_API_KEY) return "sendgrid";
  if (SMTP_HOST) return "smtp";
  return "log";
})();

if (provider === "sendgrid") sgMail.setApiKey(SENDGRID_API_KEY!);

const transporter: Transporter | null =
  provider === "smtp"
    ? nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        // 465 uses TLS from the start; 587 upgrades with STARTTLS.
        secure: process.env.SMTP_SECURE
          ? process.env.SMTP_SECURE === "true"
          : SMTP_PORT === 465,
        auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
      })
    : null;

/** SendGrid's own explanation from a failed request, e.g. "The from address does not match a verified Sender Identity". */
const sendGridReason = (error: unknown) => {
  const body = (error as ResponseError).response?.body as
    | { errors?: { message?: string }[] }
    | undefined;
  return (
    body?.errors?.map((e) => e.message).join("; ") ||
    (error instanceof Error ? error.message : String(error))
  );
};

/**
 * Renders the named template with its data and sends it, e.g.
 * sendMail(user.email, "welcome", { firstName, signInUrl }).
 * Throws if the provider rejects the mail, so callers can catch and log it.
 */
export async function sendMail<Name extends MailTemplateName>(
  to: string,
  template: Name,
  data: MailTemplateData[Name],
): Promise<void> {
  const { subject, text, html } = renderMailTemplate(template, data);

  if (provider === "sendgrid") {
    try {
      const [response] = await sgMail.send({
        from: MAIL_FROM,
        to,
        subject,
        text,
        html,
      });
      console.log(
        `[mail] Sent "${template}" to ${to} via SendGrid (${response.headers["x-message-id"] ?? response.statusCode})`,
      );
    } catch (error) {
      throw new Error(
        `SendGrid rejected "${template}" to ${to}: ${sendGridReason(error)}`,
      );
    }
    return;
  }

  if (provider === "smtp" && transporter) {
    const info = await transporter.sendMail({
      from: MAIL_FROM,
      to,
      subject,
      text,
      html,
    });
    console.log(
      `[mail] Sent "${template}" to ${to} via SMTP (${info.messageId})`,
    );
    return;
  }

  console.log(
    `[mail] No mail provider configured, not sent. To: ${to} | Template: ${template} | Subject: ${subject}\n${text}`,
  );
}

/* ------------------------------------------------------------------ Resend
 * Not in use: Resend only delivers to other addresses once a domain is
 * verified at resend.com/domains. To switch back: uncomment the import at the
 * top and this block, set RESEND_API_KEY (and a MAIL_FROM on the verified
 * domain) in .env, and use it in place of sendMail above.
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
