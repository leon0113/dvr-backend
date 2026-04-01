import type { IExclusiveListing } from "../app/modules/exclusiveListing/exclusiveListing.interface";
import type { IRealEstateGuide } from "../app/modules/realEstateGuide/realEstateGuide.interface";
import { sendSiteNotification } from "./siteNotifyEmail";
import {
  buildContactEmail,
  buildExclusiveListingEmail,
  buildListingAlertEmail,
  buildNewsletterEmail,
  buildRealEstateGuideEmail,
} from "./siteFormEmailTemplates";

export async function sendNewContactNotification(params: {
  name: string;
  email: string;
  phone?: string;
  message: string;
}): Promise<void> {
  const phone = params.phone?.trim() || "—";
  const { subject, text, html } = buildContactEmail({
    name: params.name,
    email: params.email,
    phone,
    message: params.message,
  });
  await sendSiteNotification({
    subject,
    text,
    html,
    replyTo: params.email,
    logTag: "[contact-notify]",
  });
}

export async function sendNewsletterSignupNotification(
  subscriberEmail: string
): Promise<void> {
  const { subject, text, html } = buildNewsletterEmail(subscriberEmail);
  await sendSiteNotification({
    subject,
    text,
    html,
    replyTo: subscriberEmail,
    logTag: "[newsletter-notify]",
  });
}

export async function sendListingAlertNotification(params: {
  city: string;
  email: string;
  type: string;
}): Promise<void> {
  const { subject, text, html } = buildListingAlertEmail(params);
  await sendSiteNotification({
    subject,
    text,
    html,
    replyTo: params.email,
    logTag: "[listing-alert-notify]",
  });
}

export async function sendExclusiveListingNotification(
  data: Omit<IExclusiveListing, "status">
): Promise<void> {
  const { subject, text, html } = buildExclusiveListingEmail(data);
  await sendSiteNotification({
    subject,
    text,
    html,
    replyTo: data.email,
    logTag: "[exclusive-listing-notify]",
  });
}

export async function sendRealEstateGuideNotification(
  data: Omit<IRealEstateGuide, "status">
): Promise<void> {
  const { subject, text, html } = buildRealEstateGuideEmail(data);
  await sendSiteNotification({
    subject,
    text,
    html,
    replyTo: data.email,
    logTag: "[guides-notify]",
  });
}
