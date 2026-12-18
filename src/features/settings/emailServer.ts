import type { ImapSettings, SmtpSettings } from "@/types";

// Common email providers: picking one fills the server address, port and encryption
export const EMAIL_PROVIDERS = [
  { id: "gmail", label: "Gmail", imap: "imap.gmail.com", smtp: "smtp.gmail.com", smtpPort: "587", encryption: "starttls", tip: "Gmail needs an App Password (Google account → Security → 2-Step Verification → App passwords)." },
  { id: "outlook", label: "Outlook / Microsoft 365", imap: "outlook.office365.com", smtp: "smtp.office365.com", smtpPort: "587", encryption: "starttls", tip: "Your Microsoft admin may need to turn on IMAP and SMTP AUTH for this mailbox." },
  { id: "zoho", label: "Zoho Mail", imap: "imap.zoho.com", smtp: "smtp.zoho.com", smtpPort: "465", encryption: "ssl", tip: "Turn on IMAP access in Zoho Mail → Settings → Mail accounts." },
  { id: "yahoo", label: "Yahoo Mail", imap: "imap.mail.yahoo.com", smtp: "smtp.mail.yahoo.com", smtpPort: "465", encryption: "ssl", tip: "Yahoo needs an app password (Account security → Generate app password)." },
] as const;

export const DEFAULT_IMAP: ImapSettings = { enabled: false, address: "", port: "993", login: "", password: "", ssl: true, auth: "plain" };

export const DEFAULT_SMTP: SmtpSettings = {
  enabled: false,
  address: "",
  port: "587",
  login: "",
  password: "",
  domain: "",
  encryption: "starttls",
  verifyMode: "none",
  auth: "login",
};

// Errors for the fields both IMAP and SMTP have (only checked when the switch is on)
export function serverErrors(s: { address: string; port: string; login: string; password: string }) {
  const port = Number(s.port);
  return {
    address: !s.address.trim() ? "Server address is required" : /\s|\/\//.test(s.address.trim()) ? "Only the server name, e.g. imap.gmail.com" : "",
    port: !Number.isInteger(port) || port < 1 || port > 65535 ? "Enter a port number (1–65535)" : "",
    login: !s.login.trim() ? "Login is required (usually your full email address)" : "",
    password: !s.password ? "Password is required" : "",
  };
}

export const hasErrors = (errors: Record<string, string>) => Object.values(errors).some(Boolean);
