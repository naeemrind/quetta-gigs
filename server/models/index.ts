// server/models/index.ts
import mongoose, { Schema, Document } from "mongoose";

// User Model
export interface IUser extends Document {
  openId: string;
  name?: string;
  email?: string;
  profileImage?: string;
  emailVerified?: boolean;
  emailVerificationToken?: string;
  emailVerificationExpires?: Date;
  password?: string;
  phoneNumber?: string;
  phoneVerified?: boolean;
  phoneVerificationCode?: string;
  phoneVerificationCodeExpires?: Date;
  loginMethod?: string;
  userRole: "customer" | "provider";
  role: "admin" | "user" | "banned";
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
}

const UserSchema = new Schema<IUser>(
  {
    openId: { type: String, required: true, unique: true },
    name: String,
    email: String,
    profileImage: String,
    emailVerified: { type: Boolean, default: false },
    emailVerificationToken: String,
    emailVerificationExpires: Date,
    password: String,
    phoneNumber: String,
    phoneVerified: { type: Boolean, default: false },
    phoneVerificationCode: String,
    phoneVerificationCodeExpires: Date,
    loginMethod: String,
    userRole: {
      type: String,
      enum: ["customer", "provider"],
      default: "customer",
    },
    role: { type: String, enum: ["admin", "user", "banned"], default: "user" },
    lastSignedIn: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>("User", UserSchema);

// Job Model
export interface IJob extends Document {
  customerId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  category: string;
  budget: number;
  location?: string;
  latitude?: string;
  longitude?: string;
  images?: string[];
  status: "open" | "in-progress" | "completed" | "cancelled";
  isUrgent: boolean;
  hiredProviderId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const JobSchema = new Schema<IJob>(
  {
    customerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    budget: { type: Number, required: true },
    location: String,
    latitude: String,
    longitude: String,
    images: [{ type: String }],
    status: {
      type: String,
      enum: ["open", "in-progress", "completed", "cancelled"],
      default: "open",
    },
    isUrgent: { type: Boolean, default: false },
    hiredProviderId: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export const Job = mongoose.model<IJob>("Job", JobSchema);

// Service Model
export interface IService extends Document {
  providerId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  category: string;
  price: number;
  priceType: "fixed" | "hourly" | "negotiable";
  deliveryTime: string;
  isActive: number;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceSchema = new Schema<IService>(
  {
    providerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    priceType: {
      type: String,
      enum: ["fixed", "hourly", "negotiable"],
      default: "fixed",
    },
    deliveryTime: String,
    isActive: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export const Service = mongoose.model<IService>("Service", ServiceSchema);

// Service Images Model
export interface IServiceImage extends Document {
  serviceId: mongoose.Types.ObjectId;
  imageUrl: string;
  publicId: string;
  createdAt: Date;
}

const ServiceImageSchema = new Schema<IServiceImage>(
  {
    serviceId: { type: Schema.Types.ObjectId, ref: "Service", required: true },
    imageUrl: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { timestamps: true }
);

export const ServiceImage = mongoose.model<IServiceImage>(
  "ServiceImage",
  ServiceImageSchema
);

// Job Application Model
export interface IJobApplication extends Document {
  jobId: mongoose.Types.ObjectId;
  providerId: mongoose.Types.ObjectId;
  proposedPrice?: number;
  message?: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: Date;
  updatedAt: Date;
}

const JobApplicationSchema = new Schema<IJobApplication>(
  {
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    providerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    proposedPrice: { type: Number },
    message: String,
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

export const JobApplication = mongoose.model<IJobApplication>(
  "JobApplication",
  JobApplicationSchema
);

// Review Model
export interface IReview extends Document {
  jobId: mongoose.Types.ObjectId;
  providerId: mongoose.Types.ObjectId;
  reviewerId: mongoose.Types.ObjectId; // Customer writing the review
  rating: number;
  comment?: string;
  createdAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    providerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    reviewerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: String,
  },
  { timestamps: true }
);

export const Review = mongoose.model<IReview>("Review", ReviewSchema);

// Message Model
export interface IMessage extends Document {
  senderId: mongoose.Types.ObjectId;
  receiverId: mongoose.Types.ObjectId;
  jobId?: mongoose.Types.ObjectId;
  message: string;
  isRead: number;
  isFlagged: boolean; // For admin moderation
  createdAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    receiverId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    jobId: { type: Schema.Types.ObjectId, ref: "Job" },
    message: { type: String, required: true },
    isRead: { type: Number, default: 0 },
    isFlagged: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Message = mongoose.model<IMessage>("Message", MessageSchema);

// Provider Profile Model
export interface IProviderProfile extends Document {
  userId: mongoose.Types.ObjectId;
  bio?: string;
  location?: string;
  serviceArea?: string;
  latitude?: string;
  longitude?: string;
  profileImage?: string;
  averageRating: number;
  totalEarnings: number;
  totalReviews: number;
  totalJobs: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProviderProfileSchema = new Schema<IProviderProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    bio: String,
    location: String,
    serviceArea: String,
    latitude: String,
    longitude: String,
    profileImage: String,
    averageRating: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    totalJobs: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const ProviderProfile = mongoose.model<IProviderProfile>(
  "ProviderProfile",
  ProviderProfileSchema
);

// Job Photo Model
export interface IJobPhoto extends Document {
  jobId: mongoose.Types.ObjectId;
  providerId: mongoose.Types.ObjectId;
  photoUrl: string;
  publicId: string;
  caption?: string;
  createdAt: Date;
}

const JobPhotoSchema = new Schema<IJobPhoto>(
  {
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    providerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    photoUrl: { type: String, required: true },
    publicId: { type: String, required: true },
    caption: String,
  },
  { timestamps: true }
);

export const JobPhoto = mongoose.model<IJobPhoto>("JobPhoto", JobPhotoSchema);

// Payment Model
export interface IPayment extends Document {
  jobId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  providerId: mongoose.Types.ObjectId;
  amount: number;
  status: "pending" | "completed" | "failed";
  stripePaymentIntentId: string;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    customerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    providerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },
    stripePaymentIntentId: String,
  },
  { timestamps: true }
);

export const Payment = mongoose.model<IPayment>("Payment", PaymentSchema);

// Notification Preferences Model
export interface INotificationPreferences extends Document {
  userId: mongoose.Types.ObjectId;
  enableSMS: boolean;
  enableWhatsApp: boolean;
  enableEmail: boolean;
  phoneNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationPreferencesSchema = new Schema<INotificationPreferences>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    enableSMS: { type: Boolean, default: false },
    enableWhatsApp: { type: Boolean, default: true },
    enableEmail: { type: Boolean, default: true },
    phoneNumber: String,
  },
  { timestamps: true }
);

export const NotificationPreferences = mongoose.model<INotificationPreferences>(
  "NotificationPreferences",
  NotificationPreferencesSchema
);

// Job Template Model
export interface IJobTemplate extends Document {
  title: string;
  description: string;
  category: string;
  suggestedBudget: number;
  createdAt: Date;
}

const JobTemplateSchema = new Schema<IJobTemplate>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    suggestedBudget: { type: Number, required: true },
  },
  { timestamps: true }
);

export const JobTemplate = mongoose.model<IJobTemplate>(
  "JobTemplate",
  JobTemplateSchema
);

// Provider Template Model
export interface IProviderTemplate extends Document {
  title: string;
  description: string;
  category: string;
  suggestedPrice: number;
  priceType: "fixed" | "hourly" | "negotiable";
  createdAt: Date;
}

const ProviderTemplateSchema = new Schema<IProviderTemplate>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    suggestedPrice: { type: Number, required: true },
    priceType: {
      type: String,
      enum: ["fixed", "hourly", "negotiable"],
      default: "fixed",
    },
  },
  { timestamps: true }
);

export const ProviderTemplate = mongoose.model<IProviderTemplate>(
  "ProviderTemplate",
  ProviderTemplateSchema
);

// ────────────────────────────────────────────────────────────
// Notification Model (NEW)
// ────────────────────────────────────────────────────────────
export interface INotification extends Document {
  userId: mongoose.Types.ObjectId; // recipient
  type: string;
  title: string;
  message: string;
  jobId?: mongoose.Types.ObjectId;
  senderId?: mongoose.Types.ObjectId;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    jobId: { type: Schema.Types.ObjectId, ref: "Job" },
    senderId: { type: Schema.Types.ObjectId, ref: "User" },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Notification = mongoose.model<INotification>(
  "Notification",
  NotificationSchema
);
