/** Shared pieces for every email template: the HTML frame, a button, escaping. */

const BRAND_COLOR = "#0058e4";

/** Escapes text for safe use inside HTML (names etc. are user input). */
export const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

/** A call-to-action link styled as a button. */
export const button = (label: string, href: string) => `
  <p style="margin: 28px 0;">
    <a href="${escapeHtml(href)}"
       style="background: ${BRAND_COLOR}; color: #ffffff; padding: 12px 22px; border-radius: 8px; text-decoration: none; font-weight: 600;">
      ${escapeHtml(label)}
    </a>
  </p>`;

/** Wraps a template's body in the common header and footer. */
export const layout = ({ title, body }: { title: string; body: string }) => `
  <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; color: #1f2937;">
    <h2 style="color: ${BRAND_COLOR}; margin-bottom: 8px;">${escapeHtml(title)}</h2>
    ${body}
    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 28px 0 12px;" />
    <p style="font-size: 12px; color: #9ca3af;">Expense Tracker</p>
  </div>`;

/** What every template returns. */
export type RenderedMail = { subject: string; text: string; html: string };
