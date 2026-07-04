/**
 * SMS / WhatsApp service via Twilio.
 *
 * Credentials are read from the admin site settings (site_settings table),
 * falling back to TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_PHONE_NUMBER
 * env vars. When no credentials are configured, messages are logged to the
 * console (dev mode) instead of being sent.
 */
import { db, siteSettingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "./logger";

export type MessageChannel = "sms" | "whatsapp";

interface SmsOptions {
  to: string;
  body: string;
  channel?: MessageChannel;
}

interface TwilioConfig {
  accountSid: string;
  authToken: string;
  smsFrom: string | null;
  whatsappFrom: string | null;
  smsEnabled: boolean;
  whatsappEnabled: boolean;
}

export async function getTwilioConfig(): Promise<TwilioConfig | null> {
  try {
    const rows = await db
      .select({
        accountSid: siteSettingsTable.twilioAccountSid,
        authToken: siteSettingsTable.twilioAuthToken,
        smsFrom: siteSettingsTable.twilioSmsFrom,
        whatsappFrom: siteSettingsTable.twilioWhatsappFrom,
        smsEnabled: siteSettingsTable.twilioSmsEnabled,
        whatsappEnabled: siteSettingsTable.twilioWhatsappEnabled,
      })
      .from(siteSettingsTable)
      .where(eq(siteSettingsTable.id, "default"));
    const r = rows[0];
    if (r?.accountSid && r?.authToken) {
      return {
        accountSid: r.accountSid,
        authToken: r.authToken,
        smsFrom: r.smsFrom,
        whatsappFrom: r.whatsappFrom,
        smsEnabled: r.smsEnabled,
        whatsappEnabled: r.whatsappEnabled,
      };
    }
  } catch (err) {
    logger.warn({ err }, "Failed to load Twilio settings from DB");
  }

  const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER } = process.env;
  if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN) {
    return {
      accountSid: TWILIO_ACCOUNT_SID,
      authToken: TWILIO_AUTH_TOKEN,
      smsFrom: TWILIO_PHONE_NUMBER ?? null,
      whatsappFrom: null,
      smsEnabled: Boolean(TWILIO_PHONE_NUMBER),
      whatsappEnabled: false,
    };
  }
  return null;
}

function logMessage(opts: SmsOptions, reason: string) {
  const channel = (opts.channel ?? "sms").toUpperCase();
  if (process.env.NODE_ENV !== "production") {
    logger.info(
      { to: opts.to, channel, reason },
      `${channel} (dev mode — not actually sent): ${opts.body}`,
    );
  } else {
    logger.warn(
      { to: opts.to, channel, reason },
      `${channel} message was not sent (Twilio unavailable); body redacted`,
    );
  }
}

/**
 * Send a message via Twilio. channel defaults to "sms"; use "whatsapp" for
 * WhatsApp delivery (requires a WhatsApp-enabled Twilio sender).
 * Falls back to console logging when Twilio is not configured or disabled.
 */
export async function sendSMS(opts: SmsOptions): Promise<void> {
  const channel: MessageChannel = opts.channel ?? "sms";
  const config = await getTwilioConfig();

  if (!config) {
    logMessage(opts, "twilio_not_configured");
    return;
  }

  const enabled = channel === "whatsapp" ? config.whatsappEnabled : config.smsEnabled;
  const from = channel === "whatsapp" ? config.whatsappFrom : config.smsFrom;
  if (!enabled || !from) {
    logMessage(opts, `${channel}_disabled_or_missing_sender`);
    return;
  }

  const prefix = channel === "whatsapp" ? "whatsapp:" : "";
  const to = channel === "whatsapp" && !opts.to.startsWith("whatsapp:") ? `${prefix}${opts.to}` : opts.to;
  const fromAddr = channel === "whatsapp" && !from.startsWith("whatsapp:") ? `${prefix}${from}` : from;

  try {
    const auth = Buffer.from(`${config.accountSid}:${config.authToken}`).toString("base64");
    const params = new URLSearchParams({ To: to, From: fromAddr, Body: opts.body });
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${config.accountSid}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      },
    );
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Twilio error ${response.status}: ${text}`);
    }
    logger.info({ to: opts.to, channel }, "Twilio message sent");
  } catch (err) {
    logger.error({ err, to: opts.to, channel }, "Twilio send failed");
    logMessage(opts, "twilio_send_failed");
  }
}

/** Verify Twilio credentials by fetching the account resource. */
export async function testTwilioCredentials(accountSid: string, authToken: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const auth = Buffer.from(`${accountSid}:${authToken}`).toString("base64");
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}.json`,
      { headers: { Authorization: `Basic ${auth}` } },
    );
    if (!response.ok) {
      return { ok: false, error: `Twilio responded with status ${response.status}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Connection failed" };
  }
}
