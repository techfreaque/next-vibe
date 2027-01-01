import type { translations as contact } from "@/contact/i18n/en";
import type { translations as tickets } from "@/contact/tickets/i18n/en";
import type { translations as contacts } from "@/contacts/i18n/en";
import type { translations as env } from "@/env/i18n/en";
import type { translations as expenses } from "@/expenses/i18n/en";
import type { translations as payroll } from "@/finance/payroll-import/i18n/en";
import type { translations as greeting } from "@/messenger/greeting/i18n/en";
import type { translations as mailFrame } from "@/messenger/providers/email/smtp-client/i18n/en";
import type { translations as notifications } from "@/notifications/i18n/en";
import type { translations as documentMail } from "@/payment/document-delivery/i18n/en";
import type { translations as invoicePage } from "@/payment/invoice/[invoiceId]/public-view/i18n/en";
import type { translations as invoiceMail } from "@/payment/invoice/[invoiceId]/send/i18n/en";
import type { translations as invoiceReminder } from "@/payment/invoice/reminders/i18n/en";
import type { translations as vatReturn } from "@/tax/vat-return/i18n/en";
import type { translations as password } from "@/user/private/me/password/i18n/en";
import type { translations as login } from "@/user/public/login/i18n/en";
import type { translations as resetConfirm } from "@/user/public/reset-password/confirm/i18n/en";
import type { translations as reset } from "@/user/public/reset-password/i18n/en";
import type { translations as resetRequest } from "@/user/public/reset-password/request/i18n/en";
import type { translations as signup } from "@/user/public/signup/i18n/en";
import type { translations as verifyEmail } from "@/user/public/verify-email/i18n/en";
import type { translations as createUser } from "@/users/create/i18n/en";

/** The shared texts this site may replace, by the name of their scope. */
export interface SharedScopes {
  env: typeof env;
  contact: typeof contact;
  "contact/tickets": typeof tickets;
  contacts: typeof contacts;
  expenses: typeof expenses;
  "finance/payroll-import": typeof payroll;
  "messenger/greeting": typeof greeting;
  "messenger/providers/email/smtp-client": typeof mailFrame;
  notifications: typeof notifications;
  "payment/document-delivery": typeof documentMail;
  "payment/invoice/[invoiceId]/public-view": typeof invoicePage;
  "payment/invoice/[invoiceId]/send": typeof invoiceMail;
  "payment/invoice/reminders": typeof invoiceReminder;
  "tax/vat-return": typeof vatReturn;
  "user/private/me/password": typeof password;
  "user/public/login": typeof login;
  "user/public/reset-password": typeof reset;
  "user/public/reset-password/confirm": typeof resetConfirm;
  "user/public/reset-password/request": typeof resetRequest;
  "user/public/signup": typeof signup;
  "user/public/verify-email": typeof verifyEmail;
  "users/create": typeof createUser;
}
