import type { IExclusiveListing } from "../app/modules/exclusiveListing/exclusiveListing.interface";
import type { IRealEstateGuide } from "../app/modules/realEstateGuide/realEstateGuide.interface";

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function mailtoHref(email: string): string {
  return `mailto:${email.trim()}`;
}

function mailtoAttr(email: string): string {
  return mailtoHref(email).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

function emailLinkHtml(email: string): string {
  const t = escapeHtml(email);
  return `<a href="${mailtoAttr(email)}" style="color:#1a2a52;text-decoration:none;border-bottom:1px solid #B19D78;">${t}</a>`;
}

export function templateRow(label: string, valueHtml: string): string {
  return `<tr>
  <td style="padding:0 0 20px 0;">
    <p style="margin:0 0 6px 0;font-family:Georgia,'Times New Roman',serif;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#B19D78;font-weight:600;">${label}</p>
    <p style="margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;font-size:16px;line-height:1.5;color:#0F1B3D;font-weight:500;">${valueHtml}</p>
  </td>
</tr>`;
}

function messageBox(heading: string, innerHtml: string): string {
  return `<tr>
          <td style="padding:0 40px 36px 40px;">
            <p style="margin:0 0 10px 0;font-family:Georgia,'Times New Roman',serif;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#B19D78;font-weight:600;">${heading}</p>
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F7F4EF;border-radius:12px;border-left:4px solid #B19D78;">
              <tr>
                <td style="padding:20px 22px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:15px;line-height:1.65;color:#2d3748;">${innerHtml}</td>
              </tr>
            </table>
          </td>
        </tr>`;
}

export function buildDvrEmailDocument(opts: {
  pageTitle: string;
  badge: string;
  subtitle: string;
  rowsHtml: string;
  messageSection?: { heading: string; innerHtml: string };
  footerLeadHtml: string;
  footerSmall: string;
}): string {
  const msg = opts.messageSection
    ? messageBox(opts.messageSection.heading, opts.messageSection.innerHtml)
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<title>${escapeHtml(opts.pageTitle)}</title>
<!--[if mso]>
<noscript>
<xml>
<o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings>
</xml>
</noscript>
<![endif]-->
</head>
<body style="margin:0;padding:0;background-color:#ECE6DC;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
<table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color:#ECE6DC;">
  <tr>
    <td align="center" style="padding:40px 16px;">
      <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 24px 48px rgba(15,27,61,0.12);">
        <tr>
          <td style="background:linear-gradient(135deg,#1a2a52 0%,#0F1B3D 55%,#0B1530 100%);background-color:#0F1B3D;padding:36px 40px 32px 40px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
              <tr>
                <td>
                  <p style="margin:0 0 8px 0;font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;letter-spacing:-0.02em;color:#ffffff;">DVR Website</p>
                  <p style="margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:13px;line-height:1.5;color:rgba(255,255,255,0.72);max-width:420px;">${opts.subtitle}</p>
                </td>
                <td align="right" valign="top" style="vertical-align:top;">
                  <span style="display:inline-block;padding:8px 14px;border-radius:999px;background-color:rgba(177,157,120,0.25);border:1px solid rgba(177,157,120,0.45);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:11px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:#E8DCC8;">${opts.badge}</span>
                </td>
              </tr>
            </table>
            <div style="height:3px;width:72px;background-color:#B19D78;border-radius:2px;margin-top:24px;"></div>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 40px 8px 40px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
              ${opts.rowsHtml}
            </table>
          </td>
        </tr>
        ${msg}
        <tr>
          <td style="padding:0 40px 32px 40px;border-top:1px solid #E8E2D6;">
            <p style="margin:24px 0 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:12px;line-height:1.6;color:#718096;">${opts.footerLeadHtml}</p>
            <p style="margin:16px 0 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;font-size:11px;line-height:1.5;color:#A0AEC0;">${opts.footerSmall}</p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

// ——— Contact ———

export function buildContactEmail(params: {
  name: string;
  email: string;
  phone: string;
  message: string;
}): { subject: string; text: string; html: string } {
  const subject = `New contact message — ${params.name}`;
  const text = [
    `Name: ${params.name}`,
    `Email: ${params.email}`,
    `Phone: ${params.phone}`,
    "",
    "Message:",
    params.message,
  ].join("\n");

  const emailText = escapeHtml(params.email);
  const rows =
    templateRow("Full name", escapeHtml(params.name)) +
    templateRow("Email", emailLinkHtml(params.email)) +
    templateRow("Phone", escapeHtml(params.phone));

  const html = buildDvrEmailDocument({
    pageTitle: "New contact",
    badge: "Contact",
    subtitle: "Someone submitted your website contact form.",
    rowsHtml: rows,
    messageSection: {
      heading: "Message",
      innerHtml: `<span style="white-space:pre-wrap;">${escapeHtml(params.message)}</span>`,
    },
    footerLeadHtml: `Reply directly to this email to reach <strong style="color:#0F1B3D;">${emailText}</strong> (Reply-To is set to the sender).`,
    footerSmall: "DVR Website · Contact · Automated notification.",
  });

  return { subject, text, html };
}

// ——— Newsletter ———

export function buildNewsletterEmail(subscriberEmail: string): {
  subject: string;
  text: string;
  html: string;
} {
  const subject = `New newsletter signup — ${subscriberEmail}`;
  const text = [`A new subscriber joined your newsletter.`, "", `Email: ${subscriberEmail}`].join(
    "\n"
  );
  const et = escapeHtml(subscriberEmail);
  const rows = templateRow("Subscriber email", emailLinkHtml(subscriberEmail));

  const html = buildDvrEmailDocument({
    pageTitle: "Newsletter signup",
    badge: "Newsletter",
    subtitle: "A visitor subscribed to updates on your website.",
    rowsHtml: rows,
    footerLeadHtml: `Follow up from <strong style="color:#0F1B3D;">${et}</strong> using Reply-To.`,
    footerSmall: "DVR Website · Newsletter · Automated notification.",
  });

  return { subject, text, html };
}

// ——— Listing alert ———

export function formatListingAlertType(type: string): string {
  const map: Record<string, string> = {
    "new-listing": "New listings",
    "price-drop": "Price drops",
    "open-house": "Open houses",
  };
  return map[type] || type;
}

export function buildListingAlertEmail(params: {
  city: string;
  email: string;
  type: string;
}): { subject: string; text: string; html: string } {
  const typeLabel = formatListingAlertType(params.type);
  const subject = `New listing alert — ${params.city} (${typeLabel})`;
  const text = [
    "Someone signed up for listing alerts.",
    "",
    `City / area: ${params.city}`,
    `Email: ${params.email}`,
    `Alert type: ${typeLabel}`,
  ].join("\n");

  const et = escapeHtml(params.email);
  const rows =
    templateRow("City / area", escapeHtml(params.city)) +
    templateRow("Email", emailLinkHtml(params.email)) +
    templateRow("Alert type", escapeHtml(typeLabel));

  const html = buildDvrEmailDocument({
    pageTitle: "Listing alert",
    badge: "Listing alert",
    subtitle: "A visitor requested email alerts for new activity.",
    rowsHtml: rows,
    footerLeadHtml: `Reach the subscriber at <strong style="color:#0F1B3D;">${et}</strong> via Reply-To.`,
    footerSmall: "DVR Website · Listing alerts · Automated notification.",
  });

  return { subject, text, html };
}

// ——— Exclusive listing ———

function labelBestTime(v: string): string {
  const m: Record<string, string> = {
    morning: "Morning",
    afternoon: "Afternoon",
    evening: "Evening",
    anytime: "Any time",
  };
  return m[v] || v;
}

function labelOwnRent(v: string): string {
  if (v === "currently-rent") return "Currently renting";
  if (v === "currently-own") return "Currently own";
  return v;
}

function labelAgent(v: string): string {
  return v === "yes" ? "Yes" : v === "no" ? "No" : v;
}

export function buildExclusiveListingEmail(
  data: Omit<IExclusiveListing, "status">
): { subject: string; text: string; html: string } {
  const subject = `Exclusive listing request — ${data.name}`;
  const lines = [
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
    `Email: ${data.email}`,
    `Best time to contact: ${labelBestTime(data.bestTimeToContact)}`,
    `Own / rent: ${labelOwnRent(data.currentlyOwnOrRent)}`,
    `Looking to purchase: ${data.lookingToPurchase}`,
    `Budget: ${data.minPurchasePrice} — ${data.maxPurchasePrice}`,
    `Working with an agent: ${labelAgent(data.workingWithAgent)}`,
    `Role: ${data.role}`,
  ];
  if (data.specialRequirements?.trim()) {
    lines.push("", "Special requirements:", data.specialRequirements);
  }
  const text = lines.join("\n");

  const spec = data.specialRequirements?.trim();
  const et = escapeHtml(data.email);

  const rows =
    templateRow("Full name", escapeHtml(data.name)) +
    templateRow("Phone", escapeHtml(data.phone)) +
    templateRow("Email", emailLinkHtml(data.email)) +
    templateRow("Best time to call", escapeHtml(labelBestTime(data.bestTimeToContact))) +
    templateRow("Housing situation", escapeHtml(labelOwnRent(data.currentlyOwnOrRent))) +
    templateRow("Looking to purchase", escapeHtml(data.lookingToPurchase)) +
    templateRow(
      "Budget range",
      escapeHtml(`${data.minPurchasePrice} — ${data.maxPurchasePrice}`)
    ) +
    templateRow("Working with an agent", escapeHtml(labelAgent(data.workingWithAgent))) +
    templateRow("Role", escapeHtml(data.role));

  const html = buildDvrEmailDocument({
    pageTitle: "Exclusive listing",
    badge: "Exclusive",
    subtitle: "A new exclusive listing inquiry was submitted.",
    rowsHtml: rows,
    messageSection: spec
      ? {
          heading: "Special requirements",
          innerHtml: `<span style="white-space:pre-wrap;">${escapeHtml(spec)}</span>`,
        }
      : undefined,
    footerLeadHtml: `Respond to <strong style="color:#0F1B3D;">${et}</strong> using Reply-To.`,
    footerSmall: "DVR Website · Exclusive listings · Automated notification.",
  });

  return { subject, text, html };
}

// ——— Real estate guides ———

export function buildRealEstateGuideEmail(
  data: Omit<IRealEstateGuide, "status">
): { subject: string; text: string; html: string } {
  const subject = `Guide download request — ${data.name}`;
  const text = [
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone}`,
    `Role: ${data.role}`,
    "",
    "Selected reports:",
    ...(data.selectedReports?.length
      ? data.selectedReports.map((r) => ` • ${r}`)
      : [" — none listed —"]),
  ].join("\n");

  const et = escapeHtml(data.email);
  const listItems = (data.selectedReports || [])
    .map(
      (r) =>
        `<li style="margin:0 0 8px 0;">${escapeHtml(r)}</li>`
    )
    .join("");
  const reportsHtml = data.selectedReports?.length
    ? `<ul style="margin:0;padding-left:20px;">${listItems}</ul>`
    : `<span style="color:#718096;font-style:italic;">No specific titles listed</span>`;

  const rows =
    templateRow("Full name", escapeHtml(data.name)) +
    templateRow("Email", emailLinkHtml(data.email)) +
    templateRow("Phone", escapeHtml(data.phone)) +
    templateRow("Role", escapeHtml(data.role));

  const html = buildDvrEmailDocument({
    pageTitle: "Guide request",
    badge: "Guides",
    subtitle: "Someone requested real estate guides or reports.",
    rowsHtml: rows,
    messageSection: {
      heading: "Selected reports",
      innerHtml: reportsHtml,
    },
    footerLeadHtml: `Reach them at <strong style="color:#0F1B3D;">${et}</strong> with Reply-To.`,
    footerSmall: "DVR Website · Real estate guides · Automated notification.",
  });

  return { subject, text, html };
}
