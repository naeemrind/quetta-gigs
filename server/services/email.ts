import nodemailer from "nodemailer";

const appUrl = process.env.VITE_APP_URL || "http://localhost:3000";

const gmailUser = process.env.GMAIL_USER;
const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;

// Build transporter only if credentials are present
const transporter =
  gmailUser && gmailAppPassword
    ? nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: gmailUser,
          pass: gmailAppPassword,
        },
      })
    : null;

export async function sendVerificationEmail(
  email: string,
  token: string
): Promise<boolean> {
  const verificationUrl = `${appUrl}/verify-email?token=${token}`;

  // No credentials configured — print link to terminal so dev can still test
  if (!transporter) {
    console.warn("=".repeat(60));
    console.warn("⚠️  Gmail credentials not set in .env");
    console.warn("    Add GMAIL_USER and GMAIL_APP_PASSWORD to your .env");
    console.warn("");
    console.warn("    For now, use this link to verify manually:");
    console.warn(`    👉  ${verificationUrl}`);
    console.warn("=".repeat(60));
    return true;
  }

  try {
    await transporter.sendMail({
      from: `"QuettaGigs" <${gmailUser}>`,
      to: email,
      subject: "Verify Your QuettaGigs Account",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 10px;">
          <h2 style="color: #333;">Welcome to QuettaGigs!</h2>
          <p style="color: #555; line-height: 1.5;">
            Thank you for signing up. Please verify your email address
            to activate your account and start using our platform.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            
              href="${verificationUrl}"
              style="display: inline-block; padding: 12px 24px; background-color: #f97316; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold;"
            >
              Verify Email Address
            </a>
          </div>
          <p style="color: #777; font-size: 14px;">
            If the button doesn't work, copy and paste this link into your browser:
          </p>
          <p style="color: #0066cc; font-size: 14px; word-break: break-all;">
            ${verificationUrl}
          </p>
          <hr style="border: none; border-top: 1px solid #eaeaea; margin-top: 30px;" />
          <p style="color: #999; font-size: 12px; margin-top: 20px;">
            If you didn't request this email, you can safely ignore it.
          </p>
        </div>
      `,
    });

    console.log(`[Email Service] ✅ Verification email sent to ${email}`);
    return true;
  } catch (error) {
    console.error("[Email Service] ❌ Failed to send email:", error);
    console.warn(`[Email Service] Verification URL: ${verificationUrl}`);
    return false;
  }
}
