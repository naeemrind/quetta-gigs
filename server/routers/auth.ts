import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import {
  User,
  Job,
  Service,
  ProviderProfile,
  Review,
  Message,
  JobApplication,
} from "../models";
import { sdk } from "../_core/sdk";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "../_core/cookies";
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import { randomBytes } from "crypto";
import { sendVerificationEmail } from "../services/email";

// Initialize Google OAuth client
// Handle the case where GOOGLE_CLIENT_ID isn't set during tests or local dev
const googleClientId =
  process.env.VITE_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID;
const googleClient = googleClientId ? new OAuth2Client(googleClientId) : null;

// Helper to generate a verification token
function generateVerificationToken() {
  return randomBytes(32).toString("hex");
}

export const authRouter = router({
  // 1. GET CURRENT USER
  me: publicProcedure.query(opts => opts.ctx.user),

  // 2. LOGOUT
  logout: publicProcedure.mutation(({ ctx }) => {
    const cookieOptions = getSessionCookieOptions(ctx.req);
    // Overriding maxAge to -1 removes the cookie immediately
    ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
    return { success: true } as const;
  }),

  // 3. EMAIL / PASSWORD REGISTRATION
  registerEmail: publicProcedure
    .input(
      z.object({
        name: z.string().min(2),
        email: z.string().email(),
        password: z.string().min(6),
        userRole: z.enum(["customer", "provider"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const existingUser = await User.findOne({ email: input.email }).exec();
      if (existingUser) {
        if (
          !existingUser.emailVerified &&
          existingUser.loginMethod === "email"
        ) {
          // Allow re-registration or resending token if not verified
          throw new Error(
            "Email exists but is not verified. Please check your inbox or reset your password."
          );
        }
        throw new Error("Email is already registered");
      }

      const hashedPassword = await bcrypt.hash(input.password, 10);
      const verificationToken = generateVerificationToken();
      // Token expires in 24 hours
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24);

      const user = new User({
        openId: input.email, // Using email as openId for email/password users
        name: input.name,
        email: input.email,
        password: hashedPassword,
        userRole: input.userRole,
        loginMethod: "email",
        phoneVerified: false,
        emailVerified: false,
        emailVerificationToken: verificationToken,
        emailVerificationExpires: expiresAt,
      });
      await user.save();

      // Send the verification email using input.email to satisfy strict TypeScript checks
      const emailSent = await sendVerificationEmail(
        input.email,
        verificationToken
      );

      if (!emailSent) {
        console.warn(
          `[Auth] Failed to send verification email to ${input.email}`
        );
        // We still return success to the frontend so it shows the "check your email" message
      }

      // DO NOT log them in automatically. They must verify their email.
      return {
        success: true,
        message:
          "Registration successful. Please check your email to verify your account.",
      };
    }),

  // 4. EMAIL / PASSWORD LOGIN
  loginEmail: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await User.findOne({ email: input.email }).exec();
      if (!user || !user.password) throw new Error("Invalid email or password");

      const isMatch = await bcrypt.compare(input.password, user.password);
      if (!isMatch) throw new Error("Invalid email or password");

      // Enforce Email Verification
      if (user.loginMethod === "email" && !user.emailVerified) {
        throw new Error(
          "Please verify your email address before logging in. Check your inbox."
        );
      }

      // Update lastSignedIn
      user.lastSignedIn = new Date();
      await user.save();

      const token = await sdk.createSessionToken(user.openId, {
        name: user.name,
      });
      ctx.res.cookie(COOKIE_NAME, token, getSessionCookieOptions(ctx.req));

      return {
        success: true,
        user: { id: user._id, userRole: user.userRole, role: user.role },
      };
    }),

  // 5. VERIFY EMAIL
  verifyEmail: publicProcedure
    .input(
      z.object({
        token: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await User.findOne({
        emailVerificationToken: input.token,
        emailVerificationExpires: { $gt: new Date() }, // Token must not be expired
      }).exec();

      if (!user) {
        throw new Error("Invalid or expired verification token.");
      }

      // Mark user as verified
      user.emailVerified = true;
      user.emailVerificationToken = undefined;
      user.emailVerificationExpires = undefined;
      user.lastSignedIn = new Date();
      await user.save();

      // Automatically log them in after verifying
      const token = await sdk.createSessionToken(user.openId, {
        name: user.name,
      });
      ctx.res.cookie(COOKIE_NAME, token, getSessionCookieOptions(ctx.req));

      return {
        success: true,
        user: { id: user._id, userRole: user.userRole, role: user.role },
      };
    }),

  // 6. GOOGLE LOGIN / REGISTRATION
  loginGoogle: publicProcedure
    .input(
      z.object({
        credential: z.string(),
        userRole: z.enum(["customer", "provider"]).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!googleClient) {
        throw new Error("Google OAuth is not configured on the server.");
      }

      const ticket = await googleClient.verifyIdToken({
        idToken: input.credential,
        audience: googleClientId,
      });
      const payload = ticket.getPayload();
      if (!payload) throw new Error("Invalid Google token");

      const googleId = payload.sub;
      const email = payload.email;
      const name = payload.name;

      let user = await User.findOne({ openId: googleId }).exec();

      if (!user) {
        // If user logged in with google but exists via email, link them?
        // For simplicity, we just check if the email exists.
        const existingEmailUser = await User.findOne({ email }).exec();
        if (existingEmailUser) {
          throw new Error(
            "An account with this email already exists. Please login with Email/Password."
          );
        }

        if (!input.userRole)
          throw new Error("Role is required for new accounts");

        user = new User({
          openId: googleId,
          name: name,
          email: email,
          userRole: input.userRole,
          loginMethod: "google",
          phoneVerified: false,
          emailVerified: true, // Google emails are already verified
        });
        await user.save();
      } else {
        // Update last signed in
        user.lastSignedIn = new Date();
        await user.save();
      }

      const token = await sdk.createSessionToken(user.openId, {
        name: user.name,
      });
      ctx.res.cookie(COOKIE_NAME, token, getSessionCookieOptions(ctx.req));

      return {
        success: true,
        user: { id: user._id, userRole: user.userRole, role: user.role },
      };
    }),

  // 7. UPDATE PROFILE (Name, Phone, Image)
  updateProfile: protectedProcedure
    .input(
      z.object({
        name: z.string().min(2).optional(),
        phoneNumber: z.string().optional(),
        profileImage: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await User.findById(ctx.user._id).exec();
      if (!user) throw new Error("User not found");

      if (input.name) user.name = input.name;
      if (input.phoneNumber !== undefined) user.phoneNumber = input.phoneNumber;
      if (input.profileImage !== undefined)
        user.profileImage = input.profileImage;

      await user.save();

      return {
        success: true,
        user: {
          id: user._id,
          name: user.name,
          profileImage: user.profileImage,
        },
      };
    }),

  // 8. DELETE ACCOUNT
  deleteAccount: protectedProcedure.mutation(async ({ ctx }) => {
    const userId = String(ctx.user._id);

    try {
      // Cascading deletions to keep database clean
      await Job.deleteMany({ customerId: userId });
      await Service.deleteMany({ providerId: userId });
      await ProviderProfile.findOneAndDelete({ userId });
      await Review.deleteMany({
        $or: [{ customerId: userId }, { providerId: userId }],
      });
      await JobApplication.deleteMany({ providerId: userId });
      await Message.deleteMany({
        $or: [{ senderId: userId }, { receiverId: userId }],
      });

      // Finally delete the user
      await User.findByIdAndDelete(userId);

      // Clear the session cookie
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });

      return { success: true };
    } catch (error: any) {
      throw new Error(`Failed to delete account: ${error.message}`);
    }
  }),
});
