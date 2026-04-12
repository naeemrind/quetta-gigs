// server/db.ts
import { ENV } from "./_core/env";
import {
  User,
  ProviderProfile,
  Job,
  Service,
  ServiceImage,
  JobApplication,
  Review,
  Message,
  JobTemplate,
  ProviderTemplate,
  JobPhoto,
  Payment,
  NotificationPreferences,
  Notification,
} from "./models";

const leanOpts = { virtuals: true };

// ────────────────────────────────────────────────────────────
// USER QUERIES
// ────────────────────────────────────────────────────────────

export async function upsertUser(user: any): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const updateSet: any = { ...user };
  if (!updateSet.lastSignedIn) updateSet.lastSignedIn = new Date();
  await User.findOneAndUpdate({ openId: user.openId }, updateSet, {
    upsert: true,
    new: true,
  }).exec();
}

export async function getUserByOpenId(openId: string) {
  return User.findOne({ openId }).lean(leanOpts).exec();
}

// ────────────────────────────────────────────────────────────
// PROVIDER PROFILE QUERIES
// ────────────────────────────────────────────────────────────

export async function getOrCreateProviderProfile(userId: string) {
  let profile = await ProviderProfile.findOne({ userId }).lean(leanOpts).exec();
  if (!profile) {
    await ProviderProfile.create({ userId });
    profile = await ProviderProfile.findOne({ userId }).lean(leanOpts).exec();
  }
  return profile;
}

export async function updateProviderProfile(userId: string, data: any) {
  await ProviderProfile.findOneAndUpdate({ userId }, data).exec();
  return getOrCreateProviderProfile(userId);
}

// ────────────────────────────────────────────────────────────
// JOB QUERIES
// ────────────────────────────────────────────────────────────

export async function createJob(data: any) {
  const doc = await Job.create(data);
  return doc.toObject(leanOpts);
}

export async function getJobById(jobId: string) {
  return Job.findById(jobId).lean(leanOpts).exec();
}

export async function listJobs(filters?: any) {
  const query: any = {};
  if (filters?.category) query.category = filters.category;
  if (filters?.status) query.status = filters.status;
  if (filters?.customerId) query.customerId = filters.customerId;
  return Job.find(query).lean(leanOpts).exec();
}

export async function updateJob(jobId: string, data: any) {
  return Job.findByIdAndUpdate(jobId, data, { new: true })
    .lean(leanOpts)
    .exec();
}

export async function deleteJob(jobId: string) {
  await Job.findByIdAndDelete(jobId).exec();
  return true;
}

// ────────────────────────────────────────────────────────────
// SERVICE QUERIES
// ────────────────────────────────────────────────────────────

export async function createService(data: any) {
  const doc = await Service.create(data);
  return doc.toObject(leanOpts);
}

export async function getServiceById(serviceId: string) {
  return Service.findById(serviceId).lean(leanOpts).exec();
}

export async function listServices(filters?: any) {
  const query: any = {};
  if (filters?.category) query.category = filters.category;
  if (filters?.providerId) query.providerId = filters.providerId;
  return Service.find(query).lean(leanOpts).exec();
}

export async function updateService(serviceId: string, data: any) {
  return Service.findByIdAndUpdate(serviceId, data, { new: true })
    .lean(leanOpts)
    .exec();
}

export async function deleteService(serviceId: string) {
  await Service.findByIdAndDelete(serviceId).exec();
  return true;
}

// ────────────────────────────────────────────────────────────
// SERVICE IMAGE QUERIES
// ────────────────────────────────────────────────────────────

export async function addServiceImage(
  serviceId: string,
  imageUrl: string,
  publicId: string = ""
) {
  const doc = await ServiceImage.create({ serviceId, imageUrl, publicId });
  return doc.toObject(leanOpts);
}

export async function getServiceImages(serviceId: string) {
  return ServiceImage.find({ serviceId }).lean(leanOpts).exec();
}

// ────────────────────────────────────────────────────────────
// JOB APPLICATION QUERIES
// ────────────────────────────────────────────────────────────

export async function createJobApplication(data: any) {
  const doc = await JobApplication.create(data);
  return doc.toObject(leanOpts);
}

export async function getJobApplicationById(appId: string) {
  return JobApplication.findById(appId).lean(leanOpts).exec();
}

export async function getJobApplications(jobId: string) {
  return JobApplication.find({ jobId }).lean(leanOpts).exec();
}

export async function updateJobApplication(appId: string, data: any) {
  return JobApplication.findByIdAndUpdate(appId, data, { new: true })
    .lean(leanOpts)
    .exec();
}

// ────────────────────────────────────────────────────────────
// REVIEW QUERIES
// ────────────────────────────────────────────────────────────

export async function createReview(data: any) {
  const doc = await Review.create(data);

  const allReviews = await Review.find({ providerId: data.providerId }).exec();
  if (allReviews.length > 0) {
    const avgRating = Math.round(
      (allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length) *
        10
    );
    await updateProviderProfile(data.providerId, {
      averageRating: avgRating,
      totalReviews: allReviews.length,
    });
  }

  return doc.toObject(leanOpts);
}

export async function getReviewById(reviewId: string) {
  return Review.findById(reviewId).lean(leanOpts).exec();
}

export async function getProviderReviews(providerId: string) {
  return Review.find({ providerId }).lean(leanOpts).exec();
}

// ────────────────────────────────────────────────────────────
// MESSAGE QUERIES
// ────────────────────────────────────────────────────────────

export async function createMessage(data: any) {
  const doc = await Message.create(data);
  return doc.toObject(leanOpts);
}

export async function getMessageById(messageId: string) {
  return Message.findById(messageId).lean(leanOpts).exec();
}

export async function getConversation(userId1: string, userId2: string) {
  return Message.find({
    $or: [
      { senderId: userId1, receiverId: userId2 },
      { senderId: userId2, receiverId: userId1 },
    ],
  })
    .sort({ createdAt: 1 })
    .lean(leanOpts)
    .exec();
}

export async function markMessagesAsRead(senderId: string, receiverId: string) {
  await Message.updateMany(
    { senderId, receiverId },
    { $set: { isRead: 1 } }
  ).exec();
  return true;
}

// ────────────────────────────────────────────────────────────
// JOB TEMPLATE QUERIES
// ────────────────────────────────────────────────────────────

export async function listJobTemplates(category?: string) {
  return category
    ? JobTemplate.find({ category }).lean(leanOpts).exec()
    : JobTemplate.find().lean(leanOpts).exec();
}

export async function getJobTemplateById(templateId: string) {
  return JobTemplate.findById(templateId).lean(leanOpts).exec();
}

// ────────────────────────────────────────────────────────────
// PROVIDER TEMPLATE QUERIES
// ────────────────────────────────────────────────────────────

export async function listProviderTemplates(category?: string) {
  return category
    ? ProviderTemplate.find({ category }).lean(leanOpts).exec()
    : ProviderTemplate.find().lean(leanOpts).exec();
}

export async function getProviderTemplateById(templateId: string) {
  return ProviderTemplate.findById(templateId).lean(leanOpts).exec();
}

// ────────────────────────────────────────────────────────────
// JOB PHOTO QUERIES
// ────────────────────────────────────────────────────────────

export async function addJobPhoto(data: any) {
  const doc = await JobPhoto.create(data);
  return doc.toObject(leanOpts);
}

export async function getJobPhotos(jobId: string) {
  return JobPhoto.find({ jobId }).lean(leanOpts).exec();
}

export async function getJobPhotoById(photoId: string) {
  return JobPhoto.findById(photoId).lean(leanOpts).exec();
}

// ────────────────────────────────────────────────────────────
// PAYMENT QUERIES
// ────────────────────────────────────────────────────────────

export async function createPayment(data: any) {
  const doc = await Payment.create(data);
  return doc.toObject(leanOpts);
}

export async function getPaymentById(paymentId: string) {
  return Payment.findById(paymentId).lean(leanOpts).exec();
}

export async function getPaymentsByJobId(jobId: string) {
  return Payment.find({ jobId }).lean(leanOpts).exec();
}

export async function updatePayment(paymentId: string, data: any) {
  return Payment.findByIdAndUpdate(paymentId, data, { new: true })
    .lean(leanOpts)
    .exec();
}

// ────────────────────────────────────────────────────────────
// NOTIFICATION PREFERENCE QUERIES
// ────────────────────────────────────────────────────────────

export async function getNotificationPreferences(userId: string) {
  return NotificationPreferences.findOne({ userId }).lean(leanOpts).exec();
}

export async function createOrUpdateNotificationPreferences(data: any) {
  const doc = await NotificationPreferences.findOneAndUpdate(
    { userId: data.userId },
    data,
    { upsert: true, new: true }
  ).exec();
  return doc ? doc.toObject(leanOpts) : null;
}

// ────────────────────────────────────────────────────────────
// NOTIFICATION QUERIES (NEW)
// ────────────────────────────────────────────────────────────

export async function createNotification(data: any) {
  const doc = await Notification.create(data);
  return doc.toObject(leanOpts);
}

export async function getUserNotifications(userId: string, limit = 50) {
  return Notification.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean(leanOpts)
    .exec();
}

export async function getUnreadNotificationsCount(userId: string) {
  return Notification.countDocuments({ userId, isRead: false }).exec();
}

export async function markNotificationAsRead(notificationId: string) {
  return Notification.findByIdAndUpdate(
    notificationId,
    { isRead: true },
    { new: true }
  )
    .lean(leanOpts)
    .exec();
}

export async function markAllNotificationsAsRead(userId: string) {
  await Notification.updateMany(
    { userId, isRead: false },
    { $set: { isRead: true } }
  ).exec();
  return true;
}
