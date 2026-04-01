import axios from "axios";
import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import { siteSettingsService } from "../app/modules/siteSettings/siteSettings.service";
import { errorLogger, logger } from "../shared/logger";

let smtpCached: Transporter | null | undefined;

let notifyInboxCache: { email: string; expires: number } | null = null;
const NOTIFY_INBOX_CACHE_MS = 60_000;

/**
 * Where form notifications are sent. Order: CONTACT_NOTIFY_EMAIL env (ops override),
 * then Site Settings `notificationEmail`, then default inbox.
 */
export async function resolveNotifyInboxEmail(): Promise<string> {
  const envOverride = process.env.CONTACT_NOTIFY_EMAIL?.trim();
  if (envOverride) return envOverride;

  const now = Date.now();
  if (notifyInboxCache && notifyInboxCache.expires > now) {
    return notifyInboxCache.email;
  }

  try {
    const s = await siteSettingsService.get();
    const email =
      s.notificationEmail?.trim() || "sk.leon667@gmail.com";
    notifyInboxCache = { email, expires: now + NOTIFY_INBOX_CACHE_MS };
    return email;
  } catch {
    return "sk.leon667@gmail.com";
  }
}

/** Call after updating notification email in site settings so the next send uses the new value. */
export function clearNotifyInboxCache(): void {
  notifyInboxCache = null;
}

function getSmtpTransporter(): Transporter | null {
  if (smtpCached !== undefined) return smtpCached;

  const host = process.env.EMAIL_HOST?.trim();
  const user = process.env.EMAIL_USER?.trim();
  const pass = process.env.EMAIL_PASSWORD?.trim();
  if (!host || !user || !pass) {
    smtpCached = null;
    return null;
  }

  const port = Number(process.env.EMAIL_PORT || 587);
  const secure = process.env.EMAIL_SECURE === "true";

  smtpCached = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
  return smtpCached;
}

function mailgunBaseUrl(): string {
  const region = process.env.MAILGUN_REGION?.trim().toLowerCase();
  if (region === "eu") return "https://api.eu.mailgun.net/v3";
  return "https://api.mailgun.net/v3";
}

export function isMailgunConfigured(): boolean {
  return Boolean(
    process.env.MAILGUN_API_KEY?.trim() &&
      process.env.MAILGUN_DOMAIN?.trim()
  );
}

async function sendViaMailgun(
  to: string,
  subject: string,
  text: string,
  html: string,
  replyTo?: string
): Promise<void> {
  const key = process.env.MAILGUN_API_KEY?.trim();
  const domain = process.env.MAILGUN_DOMAIN?.trim();
  if (!key || !domain) {
    throw new Error("Mailgun key/domain missing");
  }

  const from =
    process.env.EMAIL_FROM?.trim() || `DVR Website <noreply@${domain}>`;

  const body = new URLSearchParams({
    from,
    to,
    subject,
    text,
    html,
  });
  const rt = replyTo?.trim();
  if (rt) body.set("h:Reply-To", rt);

  const url = `${mailgunBaseUrl()}/${domain}/messages`;

  await axios.post(url, body.toString(), {
    auth: { username: "api", password: key },
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    timeout: 25_000,
  });
}

export type SiteNotificationPayload = {
  subject: string;
  text: string;
  html: string;
  /** Shown to admin; replies go to the submitter when set. */
  replyTo?: string;
  /** Console / winston prefix, e.g. `[contact-notify]` */
  logTag?: string;
};

export async function sendSiteNotification(
  payload: SiteNotificationPayload
): Promise<void> {
  const to = await resolveNotifyInboxEmail();
  const { subject, text, html, replyTo } = payload;
  const logTag = payload.logTag || "[site-notify]";
  const useMailgun = isMailgunConfigured();

  try {
    if (useMailgun) {
      await sendViaMailgun(to, subject, text, html, replyTo);
      const msg = `${logTag} Mailgun sent to ${to}${replyTo ? ` (reply-to ${replyTo})` : ""}`;
      logger.info(msg);
      console.log(msg);
      return;
    }

    console.log(
      `${logTag} Mailgun not configured; falling back to SMTP (set MAILGUN_API_KEY + MAILGUN_DOMAIN).`
    );

    const transport = getSmtpTransporter();
    if (!transport) {
      const msg =
        "Email not configured: set MAILGUN_API_KEY + MAILGUN_DOMAIN, or EMAIL_HOST + EMAIL_USER + EMAIL_PASSWORD";
      logger.warn(msg);
      console.warn(msg);
      return;
    }

    const from =
      process.env.EMAIL_FROM?.trim() ||
      process.env.EMAIL_USER?.trim() ||
      "noreply@localhost";

    const info = await transport.sendMail({
      from,
      to,
      ...(replyTo?.trim() ? { replyTo: replyTo.trim() } : {}),
      subject,
      text,
      html,
    });
    const msg = `${logTag} SMTP OK messageId=${info.messageId} to ${to}`;
    logger.info(msg);
    console.log(msg);
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    const msg = `${logTag} FAILED: ${detail}`;
    errorLogger.error(msg);
    console.error(msg);
    if (axios.isAxiosError(err) && err.response?.data) {
      console.error(`${logTag} Mailgun response:`, err.response.data);
    }
  }
}
