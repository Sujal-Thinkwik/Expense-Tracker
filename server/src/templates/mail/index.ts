import type { RenderedMail } from "./layout.js";
import { type OtpMailData, otpTemplate } from "./otp.template.js";
import { type PasswordResetMailData, passwordResetTemplate } from "./passwordReset.template.js";
import { type WelcomeMailData, welcomeTemplate } from "./welcome.template.js";

/**
 * Every email the app can send, by name. To add one: create
 * <name>.template.ts next to this file, then add it to both lists below.
 */

/** The data each template needs. */
export type MailTemplateData = {
  welcome: WelcomeMailData;
  otp: OtpMailData;
  passwordReset: PasswordResetMailData;
};

export type MailTemplateName = keyof MailTemplateData;

const templates: { [Name in MailTemplateName]: (data: MailTemplateData[Name]) => RenderedMail } = {
  welcome: welcomeTemplate,
  otp: otpTemplate,
  passwordReset: passwordResetTemplate,
};

/** Builds the subject, text and HTML of the named template. */
export const renderMailTemplate = <Name extends MailTemplateName>(
  name: Name,
  data: MailTemplateData[Name],
): RenderedMail => templates[name](data);
