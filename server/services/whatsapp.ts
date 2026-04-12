import twilio from "twilio";

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioWhatsAppNumber = process.env.TWILIO_WHATSAPP_NUMBER;

if (!accountSid || !authToken || !twilioWhatsAppNumber) {
  console.warn(
    "Twilio credentials not configured. WhatsApp notifications will be disabled."
  );
}

const client = accountSid && authToken ? twilio(accountSid, authToken) : null;

export interface WhatsAppMessage {
  to: string; // Phone number with country code (e.g., +923001234567)
  message: string;
}

export interface WhatsAppResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * Send a WhatsApp message via Twilio
 * @param to - Recipient phone number with country code (e.g., +923001234567)
 * @param message - Message content
 */
export async function sendWhatsAppMessage(
  to: string,
  message: string
): Promise<WhatsAppResponse> {
  if (!client || !twilioWhatsAppNumber) {
    console.warn("Twilio not configured. Simulating WhatsApp message:", {
      to,
      message,
    });
    return {
      success: true,
      messageId: `mock_${Date.now()}`,
    };
  }

  try {
    const result = await client.messages.create({
      from: `whatsapp:${twilioWhatsAppNumber}`,
      to: `whatsapp:${to}`,
      body: message,
    });

    return {
      success: true,
      messageId: result.sid,
    };
  } catch (error: any) {
    console.error("Failed to send WhatsApp message:", error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Send a WhatsApp message with template (useful for notifications)
 * @param to - Recipient phone number
 * @param templateName - Template name
 * @param variables - Template variables
 */
export async function sendWhatsAppTemplate(
  to: string,
  templateName: string,
  variables: string[]
): Promise<WhatsAppResponse> {
  if (!client || !twilioWhatsAppNumber) {
    console.warn("Twilio not configured. Simulating WhatsApp template:", {
      to,
      templateName,
      variables,
    });
    return {
      success: true,
      messageId: `mock_${Date.now()}`,
    };
  }

  try {
    const result = await client.messages.create({
      from: `whatsapp:${twilioWhatsAppNumber}`,
      to: `whatsapp:${to}`,
      contentSid: templateName,
      contentVariables: JSON.stringify(variables),
    });

    return {
      success: true,
      messageId: result.sid,
    };
  } catch (error: any) {
    console.error("Failed to send WhatsApp template:", error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Send notification messages for common events
 */

export async function notifyJobPosted(
  phoneNumber: string,
  jobTitle: string
): Promise<WhatsAppResponse> {
  const message = `🎉 New job posted: "${jobTitle}"\n\nCheck it out and apply now! 📱`;
  return sendWhatsAppMessage(phoneNumber, message);
}

export async function notifyJobAccepted(
  phoneNumber: string,
  jobTitle: string,
  providerName: string
): Promise<WhatsAppResponse> {
  const message = `✅ Your job "${jobTitle}" has been accepted by ${providerName}!\n\nChat with them to discuss details. 💬`;
  return sendWhatsAppMessage(phoneNumber, message);
}

export async function notifyJobCompleted(
  phoneNumber: string,
  jobTitle: string
): Promise<WhatsAppResponse> {
  const message = `🎊 Job completed: "${jobTitle}"\n\nPlease review and rate your provider. ⭐`;
  return sendWhatsAppMessage(phoneNumber, message);
}

export async function notifyNewApplication(
  phoneNumber: string,
  jobTitle: string,
  providerName: string,
  proposedPrice: number
): Promise<WhatsAppResponse> {
  const message = `📨 New application for "${jobTitle}"\n\nProvider: ${providerName}\nProposed Price: $${proposedPrice}\n\nReview and accept/reject. 👍`;
  return sendWhatsAppMessage(phoneNumber, message);
}

export async function notifyPaymentReceived(
  phoneNumber: string,
  amount: number,
  jobTitle: string
): Promise<WhatsAppResponse> {
  const message = `💰 Payment received: $${amount} for "${jobTitle}"\n\nThank you! 🙏`;
  return sendWhatsAppMessage(phoneNumber, message);
}

export async function notifyReviewReceived(
  phoneNumber: string,
  rating: number,
  jobTitle: string
): Promise<WhatsAppResponse> {
  const message = `⭐ You received a ${rating}-star review for "${jobTitle}"\n\nKeep up the great work! 🌟`;
  return sendWhatsAppMessage(phoneNumber, message);
}
