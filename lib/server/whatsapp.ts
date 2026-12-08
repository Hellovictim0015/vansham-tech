/**
 * Fast2SMS WhatsApp sender. Used ONLY for the registration OTP.
 * Env: FAST2SMS_API_KEY, FAST2SMS_WA_OTP_MESSAGE_ID (approved OTP template id),
 *      optional FAST2SMS_WA_OTP_VARIABLES (e.g. "{otp}|5" — "{otp}" is replaced by the code).
 */
export function whatsappOtpConfigured(): boolean {
  return !!(process.env.FAST2SMS_API_KEY && process.env.FAST2SMS_WA_OTP_MESSAGE_ID);
}

export async function sendWhatsappOtp(mobile: string, otp: string): Promise<void> {
  const number = mobile.replace(/\D/g, "").slice(-10);
  const vars = (process.env.FAST2SMS_WA_OTP_VARIABLES || "{otp}").replace(/\{otp\}/g, otp);
  const qs = new URLSearchParams({
    authorization: process.env.FAST2SMS_API_KEY as string,
    message_id: process.env.FAST2SMS_WA_OTP_MESSAGE_ID as string,
    numbers: number,
    variables_values: vars,
  });
  const res = await fetch(`https://www.fast2sms.com/dev/whatsapp?${qs.toString()}`);
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body?.return === false) {
    console.error("Fast2SMS WhatsApp failed:", res.status, body?.message ?? body);
    throw new Error("OTP भेजा नहीं जा सका");
  }
}
