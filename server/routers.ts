// server/routers.ts
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import {
  publicProcedure,
  router,
  protectedProcedure,
  adminProcedure,
} from "./_core/trpc";
import { systemRouter } from "./_core/systemRouter";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { notifyOwner } from "./_core/notification";
import { io } from "./_core/index";
import { uploadImage, deleteImage } from "./services/cloudinary";
import { User, Review, Message, JobApplication, Job } from "./models";
import {
  getOrCreateProviderProfile,
  updateProviderProfile,
  createJob,
  getJobById,
  listJobs,
  updateJob,
  deleteJob,
  createService,
  getServiceById,
  listServices,
  updateService,
  deleteService,
  addServiceImage,
  getServiceImages,
  createJobApplication,
  getJobApplications,
  updateJobApplication,
  createReview,
  getProviderReviews,
  createMessage,
  getConversation,
  markMessagesAsRead,
  listJobTemplates,
  listProviderTemplates,
  addJobPhoto,
  getJobPhotos,
  createPayment,
  getPaymentsByJobId,
  updatePayment,
  getNotificationPreferences,
  createOrUpdateNotificationPreferences,
  createNotification,
  getUserNotifications,
  getUnreadNotificationsCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "./db";
import {
  notifyJobPosted,
  notifyNewApplication,
  notifyJobAccepted,
  notifyJobCompleted,
  notifyReviewReceived,
  notifyPaymentReceived,
} from "./services/whatsapp";
import { authRouter } from "./routers/auth";

// ────────────────────────────────────────────────────────────
// HELPERS
// ────────────────────────────────────────────────────────────

async function sendNotificationIfEnabled(
  userId: string,
  fn: (phone: string) => Promise<unknown>
) {
  try {
    const prefs = await getNotificationPreferences(userId);
    if (!prefs || !prefs.enableWhatsApp) return;

    const user = await User.findById(userId).exec();
    if (!user?.phoneNumber) return;

    await fn(user.phoneNumber);
  } catch (err) {
    console.warn("[Notification] Failed to send:", err);
  }
}

// ────────────────────────────────────────────────────────────
// NOTIFICATIONS ROUTER
// ────────────────────────────────────────────────────────────

const notificationsRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
    return getUserNotifications(String(ctx.user._id));
  }),

  unreadCount: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
    return getUnreadNotificationsCount(String(ctx.user._id));
  }),

  markAsRead: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
      return markNotificationAsRead(input.id);
    }),

  markAllAsRead: protectedProcedure.mutation(async ({ ctx }) => {
    if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
    return markAllNotificationsAsRead(String(ctx.user._id));
  }),
});

// ────────────────────────────────────────────────────────────
// JOBS ROUTER
// ────────────────────────────────────────────────────────────

const jobsRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1).max(255),
        description: z.string().min(10).max(5000),
        category: z.string(),
        budget: z.number().min(0),
        latitude: z.string().optional(),
        longitude: z.string().optional(),
        location: z.string().optional(),
        images: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });

      const customerId = String(ctx.user._id);

      const job = await createJob({
        customerId: customerId,
        title: input.title,
        description: input.description,
        category: input.category,
        budget: Math.round(input.budget * 100),
        latitude: input.latitude,
        longitude: input.longitude,
        location: input.location,
        images: input.images || [],
        status: "open",
      });

      notifyOwner({
        title: "New job posted",
        content: `${ctx.user.name || "A user"} posted: "${input.title}"`,
      }).catch(() => {});

      sendNotificationIfEnabled(customerId, phone =>
        notifyJobPosted(phone, input.title)
      );

      return job;
    }),

  getDetail: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      const job = await getJobById(input.id);
      if (!job) throw new TRPCError({ code: "NOT_FOUND" });

      const applications = await getJobApplications(input.id);

      // Fetch provider details for the applications
      const providerIds = applications.map(a => a.providerId);
      const providers = await User.find({ _id: { $in: providerIds } })
        .select("name profileImage")
        .lean()
        .exec();

      const enrichedApplications = applications.map(app => {
        const provider = providers.find(
          p => String(p._id) === String(app.providerId)
        );
        return {
          ...app,
          provider: provider
            ? { name: provider.name, profileImage: provider.profileImage }
            : null,
        };
      });

      return { job, applications: enrichedApplications };
    }),

  list: publicProcedure
    .input(
      z.object({
        category: z.string().optional(),
        status: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      return listJobs({ category: input.category, status: input.status });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().optional(),
        description: z.string().optional(),
        status: z
          .enum(["open", "in-progress", "completed", "cancelled"])
          .optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
      const job = await getJobById(input.id);
      if (!job) throw new TRPCError({ code: "NOT_FOUND" });
      if (job.customerId.toString() !== String(ctx.user._id))
        throw new TRPCError({ code: "FORBIDDEN" });
      return updateJob(input.id, {
        title: input.title,
        description: input.description,
        status: input.status,
      });
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
      const job = await getJobById(input.id);
      if (!job) throw new TRPCError({ code: "NOT_FOUND" });
      if (job.customerId.toString() !== String(ctx.user._id))
        throw new TRPCError({ code: "FORBIDDEN" });
      return deleteJob(input.id);
    }),

  applyToJob: protectedProcedure
    .input(
      z.object({
        jobId: z.string(),
        proposedPrice: z.number().optional(),
        message: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
      const job = await getJobById(input.jobId);
      if (!job) throw new TRPCError({ code: "NOT_FOUND" });

      const application = await createJobApplication({
        jobId: input.jobId,
        providerId: String(ctx.user._id),
        proposedPrice: input.proposedPrice
          ? Math.round(input.proposedPrice * 100)
          : null,
        message: input.message,
        status: "pending",
      });

      // 1. Create Notification in DB
      const notification = await createNotification({
        userId: job.customerId,
        type: "new_application",
        title: "New Application Received",
        message: `${ctx.user.name || "A provider"} applied to "${job.title}"`,
        jobId: job._id,
        senderId: ctx.user._id,
      });

      // 2. Send real-time Socket.io Notification
      if (io && job.customerId) {
        io.to(`user:${job.customerId.toString()}`).emit(
          "notification",
          notification
        );
      }

      sendNotificationIfEnabled(job.customerId.toString(), phone =>
        notifyNewApplication(
          phone,
          job.title,
          ctx.user!.name || "A provider",
          input.proposedPrice ?? job.budget / 100
        )
      );

      return application;
    }),

  hireProvider: protectedProcedure
    .input(
      z.object({
        jobId: z.string(),
        applicationId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
      const job = await getJobById(input.jobId);
      if (!job) throw new TRPCError({ code: "NOT_FOUND" });
      if (job.customerId.toString() !== String(ctx.user._id))
        throw new TRPCError({ code: "FORBIDDEN" });

      const acceptedApp = await updateJobApplication(input.applicationId, {
        status: "accepted",
      });

      await updateJob(input.jobId, {
        status: "in-progress",
        hiredProviderId: acceptedApp?.providerId,
      });

      if (acceptedApp?.providerId) {
        // 1. Create Notification in DB
        const notification = await createNotification({
          userId: acceptedApp.providerId,
          type: "application_accepted",
          title: "Application Accepted!",
          message: `${ctx.user.name || "A customer"} hired you for "${job.title}"`,
          jobId: job._id,
          senderId: ctx.user._id,
        });

        // 2. Send real-time Socket.io Notification
        if (io) {
          io.to(`user:${acceptedApp.providerId.toString()}`).emit(
            "notification",
            notification
          );
        }

        sendNotificationIfEnabled(acceptedApp.providerId.toString(), phone =>
          notifyJobAccepted(phone, job.title, ctx.user!.name || "Customer")
        );
      }

      return getJobById(input.jobId);
    }),

  complete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
      const job = await getJobById(input.id);
      if (!job) throw new TRPCError({ code: "NOT_FOUND" });
      if (job.customerId.toString() !== String(ctx.user._id))
        throw new TRPCError({ code: "FORBIDDEN" });

      const updated = await updateJob(input.id, { status: "completed" });

      if (job.hiredProviderId) {
        // 1. Create Notification in DB
        const notification = await createNotification({
          userId: job.hiredProviderId,
          type: "job_completed",
          title: "Job Completed",
          message: `The job "${job.title}" has been marked as completed by the customer.`,
          jobId: job._id,
          senderId: ctx.user._id,
        });

        // 2. Send real-time Socket.io Notification
        if (io) {
          io.to(`user:${job.hiredProviderId.toString()}`).emit(
            "notification",
            notification
          );
        }

        sendNotificationIfEnabled(job.hiredProviderId.toString(), phone =>
          notifyJobCompleted(phone, job.title)
        );
      }

      return updated;
    }),

  myApplications: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });

    const applications = await JobApplication.find({ providerId: ctx.user._id })
      .sort({ createdAt: -1 })
      .lean({ virtuals: true })
      .exec();

    if (!applications.length) return [];

    const jobIds = applications.map(app => app.jobId);
    const jobs = await Job.find({ _id: { $in: jobIds } })
      .lean({ virtuals: true })
      .exec();

    return applications.map(app => {
      const job = jobs.find(j => String(j._id) === String(app.jobId));
      return {
        ...app,
        job: job || null,
      };
    });
  }),
});

// ────────────────────────────────────────────────────────────
// SERVICES ROUTER
// ────────────────────────────────────────────────────────────

const servicesRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1).max(255),
        description: z.string().min(10).max(5000),
        category: z.string(),
        price: z.number().min(0),
        priceType: z.enum(["fixed", "hourly", "negotiable"]),
        deliveryTime: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
      await getOrCreateProviderProfile(String(ctx.user._id));
      return createService({
        providerId: String(ctx.user._id),
        title: input.title,
        description: input.description,
        category: input.category,
        price: Math.round(input.price * 100),
        priceType: input.priceType,
        deliveryTime: input.deliveryTime || "Same day",
        isActive: 1,
      });
    }),

  getDetail: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      const service = await getServiceById(input.id);
      if (!service) throw new TRPCError({ code: "NOT_FOUND" });
      const images = await getServiceImages(input.id);
      return { service, images };
    }),

  list: publicProcedure
    .input(
      z.object({
        category: z.string().optional(),
        providerId: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      return listServices({
        category: input.category,
        providerId: input.providerId,
      });
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().optional(),
        description: z.string().optional(),
        price: z.number().optional(),
        isActive: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
      const service = await getServiceById(input.id);
      if (!service) throw new TRPCError({ code: "NOT_FOUND" });
      if (service.providerId.toString() !== String(ctx.user._id))
        throw new TRPCError({ code: "FORBIDDEN" });
      return updateService(input.id, {
        title: input.title,
        description: input.description,
        price: input.price ? Math.round(input.price * 100) : undefined,
        isActive: input.isActive,
      });
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
      const service = await getServiceById(input.id);
      if (!service) throw new TRPCError({ code: "NOT_FOUND" });
      if (service.providerId.toString() !== String(ctx.user._id))
        throw new TRPCError({ code: "FORBIDDEN" });
      return deleteService(input.id);
    }),

  addImage: protectedProcedure
    .input(
      z.object({
        serviceId: z.string(),
        imageUrl: z.string().url(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
      const service = await getServiceById(input.serviceId);
      if (!service) throw new TRPCError({ code: "NOT_FOUND" });
      if (service.providerId.toString() !== String(ctx.user._id))
        throw new TRPCError({ code: "FORBIDDEN" });
      const images = await getServiceImages(input.serviceId);
      if (images.length >= 5)
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Maximum 5 images allowed",
        });
      return addServiceImage(input.serviceId, input.imageUrl);
    }),
});

// ────────────────────────────────────────────────────────────
// REVIEWS ROUTER
// ────────────────────────────────────────────────────────────

const reviewsRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        jobId: z.string(),
        providerId: z.string(),
        rating: z.number().min(1).max(5),
        comment: z.string().max(500),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
      const job = await getJobById(input.jobId);
      if (!job) throw new TRPCError({ code: "NOT_FOUND" });
      if (job.customerId.toString() !== String(ctx.user._id))
        throw new TRPCError({ code: "FORBIDDEN" });

      const review = await createReview({
        jobId: input.jobId,
        reviewerId: String(ctx.user._id),
        providerId: input.providerId,
        rating: input.rating,
        comment: input.comment,
      });

      // 1. Create Notification in DB
      const notification = await createNotification({
        userId: input.providerId,
        type: "new_review",
        title: "New Review Received",
        message: `You received a ${input.rating}-star review for "${job.title}"`,
        jobId: job._id,
        senderId: ctx.user._id,
      });

      // 2. Send real-time Socket.io Notification
      if (io) {
        io.to(`user:${input.providerId}`).emit("notification", notification);
      }

      sendNotificationIfEnabled(input.providerId, phone =>
        notifyReviewReceived(phone, input.rating, job.title)
      );

      return review;
    }),

  getProviderReviews: publicProcedure
    .input(z.object({ providerId: z.string() }))
    .query(async ({ input }) => {
      return getProviderReviews(input.providerId);
    }),
});

// ────────────────────────────────────────────────────────────
// MESSAGES ROUTER
// ────────────────────────────────────────────────────────────

const messagesRouter = router({
  send: protectedProcedure
    .input(
      z.object({
        receiverId: z.string(),
        message: z.string().min(1).max(1000),
        jobId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });

      const newMessage = await createMessage({
        senderId: String(ctx.user._id),
        receiverId: input.receiverId,
        message: input.message,
        jobId: input.jobId,
        isRead: 0,
      });

      if (io && newMessage) {
        io.to(`user:${input.receiverId}`).emit("new_message", newMessage);

        // Let's also create a standard notification so the bell lights up
        const notification = await createNotification({
          userId: input.receiverId,
          type: "new_message",
          title: "New Message",
          message: `You received a new message from ${ctx.user.name || "someone"}.`,
          senderId: ctx.user._id,
          jobId: input.jobId,
        });
        io.to(`user:${input.receiverId}`).emit("notification", notification);
      }

      return newMessage;
    }),

  getConversation: protectedProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });

      // Mark messages as read and notify the sender via sockets
      await markMessagesAsRead(input.userId, String(ctx.user._id));
      if (io) {
        io.to(`user:${input.userId}`).emit("messages_read", {
          readerId: String(ctx.user._id),
        });
      }

      const messages = await getConversation(
        String(ctx.user._id),
        input.userId
      );
      const otherUser = await User.findById(input.userId)
        .select("name profileImage")
        .lean()
        .exec();

      return {
        messages,
        otherUser: otherUser
          ? { name: otherUser.name, profileImage: otherUser.profileImage }
          : null,
      };
    }),
});

// ────────────────────────────────────────────────────────────
// PROVIDER PROFILE ROUTER
// ────────────────────────────────────────────────────────────

const providerRouter = router({
  getProfile: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ input }) => {
      return getOrCreateProviderProfile(input.userId);
    }),

  updateProfile: protectedProcedure
    .input(
      z.object({
        bio: z.string().optional(),
        latitude: z.string().optional(),
        longitude: z.string().optional(),
        serviceArea: z.string().optional(),
        profileImage: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });

      if (input.profileImage) {
        await User.findByIdAndUpdate(ctx.user._id, {
          profileImage: input.profileImage,
        });
      }

      return updateProviderProfile(String(ctx.user._id), {
        bio: input.bio,
        latitude: input.latitude,
        longitude: input.longitude,
        serviceArea: input.serviceArea,
        profileImage: input.profileImage,
      });
    }),
});

// ────────────────────────────────────────────────────────────
// CLOUDINARY UPLOAD ROUTER
// ────────────────────────────────────────────────────────────

const uploadRouter = router({
  image: protectedProcedure
    .input(
      z.object({
        data: z.string().min(1),
        folder: z.string().default("quettagigs/general"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });

      try {
        const base64 = input.data.includes(",")
          ? input.data.split(",")[1]
          : input.data;

        const buffer = Buffer.from(base64, "base64");
        const result = await uploadImage(buffer, input.folder);
        return { url: result.url, publicId: result.publicId };
      } catch (err: any) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: err?.message || "Image upload failed",
        });
      }
    }),

  deleteImage: protectedProcedure
    .input(z.object({ publicId: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
      try {
        await deleteImage(input.publicId);
        return { success: true };
      } catch (err: any) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: err?.message || "Image deletion failed",
        });
      }
    }),
});

// ────────────────────────────────────────────────────────────
// JOB TEMPLATES ROUTER
// ────────────────────────────────────────────────────────────

const jobTemplatesRouter = router({
  list: publicProcedure
    .input(z.object({ category: z.string().optional() }))
    .query(async ({ input }) => {
      return listJobTemplates(input.category);
    }),
});

// ────────────────────────────────────────────────────────────
// PROVIDER TEMPLATES ROUTER
// ────────────────────────────────────────────────────────────

const providerTemplatesRouter = router({
  list: publicProcedure
    .input(z.object({ category: z.string().optional() }))
    .query(async ({ input }) => {
      return listProviderTemplates(input.category);
    }),
});

// ────────────────────────────────────────────────────────────
// JOB PHOTOS ROUTER
// ────────────────────────────────────────────────────────────

const jobPhotosRouter = router({
  add: protectedProcedure
    .input(
      z.object({
        jobId: z.string(),
        photoUrl: z.string().url(),
        caption: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
      const job = await getJobById(input.jobId);
      if (!job) throw new TRPCError({ code: "NOT_FOUND" });
      if (job.hiredProviderId?.toString() !== String(ctx.user._id))
        throw new TRPCError({ code: "FORBIDDEN" });
      return addJobPhoto({
        jobId: input.jobId,
        providerId: String(ctx.user._id),
        photoUrl: input.photoUrl,
        caption: input.caption,
      });
    }),

  getByJob: publicProcedure
    .input(z.object({ jobId: z.string() }))
    .query(async ({ input }) => {
      return getJobPhotos(input.jobId);
    }),
});

// ────────────────────────────────────────────────────────────
// PAYMENTS ROUTER
// ────────────────────────────────────────────────────────────

const paymentsRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        jobId: z.string(),
        providerId: z.string(),
        amount: z.number().min(0),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
      const job = await getJobById(input.jobId);
      if (!job) throw new TRPCError({ code: "NOT_FOUND" });
      if (job.customerId.toString() !== String(ctx.user._id))
        throw new TRPCError({ code: "FORBIDDEN" });

      const mockStripeId = `pi_mock_${Date.now()}`;
      const payment = await createPayment({
        jobId: input.jobId,
        customerId: String(ctx.user._id),
        providerId: input.providerId,
        amount: input.amount,
        status: "pending",
        stripePaymentIntentId: mockStripeId,
      });

      // 1. Create Notification in DB
      const notification = await createNotification({
        userId: input.providerId,
        type: "payment_received",
        title: "Payment Received",
        message: `You received a payment of PKR ${(input.amount / 100).toFixed(0)} for "${job.title}"`,
        jobId: job._id,
        senderId: ctx.user._id,
      });

      // 2. Send real-time Socket.io Notification
      if (io) {
        io.to(`user:${input.providerId}`).emit("notification", notification);
      }

      sendNotificationIfEnabled(input.providerId, phone =>
        notifyPaymentReceived(phone, input.amount / 100, job.title)
      );

      return payment;
    }),

  getByJob: publicProcedure
    .input(z.object({ jobId: z.string() }))
    .query(async ({ input }) => {
      return getPaymentsByJobId(input.jobId);
    }),

  complete: protectedProcedure
    .input(z.object({ paymentId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
      return updatePayment(input.paymentId, { status: "completed" });
    }),
});

// ────────────────────────────────────────────────────────────
// NOTIFICATION PREFERENCES ROUTER
// ────────────────────────────────────────────────────────────

const notificationPreferencesRouter = router({
  get: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
    return getNotificationPreferences(String(ctx.user._id));
  }),

  update: protectedProcedure
    .input(
      z.object({
        enableSMS: z.number().optional(),
        enableWhatsApp: z.number().optional(),
        enableEmail: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
      return createOrUpdateNotificationPreferences({
        userId: String(ctx.user._id),
        enableSMS: input.enableSMS,
        enableWhatsApp: input.enableWhatsApp,
        enableEmail: input.enableEmail,
      });
    }),
});

// ────────────────────────────────────────────────────────────
// ADMIN ROUTER
// ────────────────────────────────────────────────────────────

const adminRouter = router({
  listUsers: adminProcedure.query(async () => {
    return User.find().lean({ virtuals: true }).exec();
  }),

  setUserRole: adminProcedure
    .input(
      z.object({
        userId: z.string(),
        role: z.enum(["admin", "user", "banned"]),
      })
    )
    .mutation(async ({ input }) => {
      await User.findByIdAndUpdate(input.userId, { role: input.role });
      return { success: true };
    }),

  deleteJob: adminProcedure
    .input(z.object({ jobId: z.string() }))
    .mutation(async ({ input }) => {
      return deleteJob(input.jobId);
    }),

  deleteReview: adminProcedure
    .input(z.object({ reviewId: z.string() }))
    .mutation(async ({ input }) => {
      await Review.findByIdAndDelete(input.reviewId);
      return { success: true };
    }),

  listMessages: adminProcedure.query(async () => {
    return Message.find().lean({ virtuals: true }).exec();
  }),

  flagMessage: adminProcedure
    .input(
      z.object({
        messageId: z.string(),
        isFlagged: z.boolean(),
      })
    )
    .mutation(async ({ input }) => {
      await Message.findByIdAndUpdate(input.messageId, {
        isFlagged: input.isFlagged,
      });
      return { success: true };
    }),

  deleteMessage: adminProcedure
    .input(z.object({ messageId: z.string() }))
    .mutation(async ({ input }) => {
      await Message.findByIdAndDelete(input.messageId);
      return { success: true };
    }),

  listAllJobs: adminProcedure.query(async () => {
    return listJobs();
  }),

  listAllReviews: adminProcedure.query(async () => {
    return Review.find().lean({ virtuals: true }).exec();
  }),
});

// ────────────────────────────────────────────────────────────
// MAIN APP ROUTER
// ────────────────────────────────────────────────────────────

export const appRouter = router({
  system: systemRouter,
  auth: authRouter,
  jobs: jobsRouter,
  services: servicesRouter,
  reviews: reviewsRouter,
  messages: messagesRouter,
  provider: providerRouter,
  upload: uploadRouter,
  jobTemplates: jobTemplatesRouter,
  providerTemplates: providerTemplatesRouter,
  jobPhotos: jobPhotosRouter,
  payments: paymentsRouter,
  notificationPreferences: notificationPreferencesRouter,
  admin: adminRouter,
  notifications: notificationsRouter,
});

export type AppRouter = typeof appRouter;
