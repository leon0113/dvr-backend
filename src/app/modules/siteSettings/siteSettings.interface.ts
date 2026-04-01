export interface ISiteSettings {
  mobile:  string;
  office:  string;
  email:   string;
  address: string;
  /** Inbox for admin alerts (contact form, newsletter, etc.). Not exposed on public API. */
  notificationEmail: string;
  /** Full profile URLs; empty string = hidden on site */
  facebook:  string;
  twitter:   string;
  instagram: string;
  youtube:   string;
  linkedin:  string;
}
