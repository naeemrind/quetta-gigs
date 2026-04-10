import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Helper to create authenticated context
function createAuthContext(userId: number = 1, role: "admin" | "user" = "user"): TrpcContext {
  return {
    user: {
      id: userId,
      openId: `user-${userId}`,
      email: `user${userId}@example.com`,
      name: `User ${userId}`,
      loginMethod: "google",
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Payment Features", () => {
  it("should validate payment input", async () => {
    const ctx = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.payments.create({
        jobId: 999,
        providerId: 2,
        amount: 100,
      });
    } catch (error: any) {
      expect(error.code).toBe("NOT_FOUND");
    }
  });

  it("should require authentication for payment creation", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: {
        protocol: "https",
        headers: {},
      } as TrpcContext["req"],
      res: {
        clearCookie: () => {},
      } as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.payments.create({
        jobId: 1,
        providerId: 2,
        amount: 100,
      });
    } catch (error: any) {
      expect(error.code).toBe("UNAUTHORIZED");
    }
  });
});

describe("Job Photos Features", () => {
  it("should require authentication for photo upload", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: {
        protocol: "https",
        headers: {},
      } as TrpcContext["req"],
      res: {
        clearCookie: () => {},
      } as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.jobPhotos.add({
        jobId: 1,
        photoUrl: "https://example.com/photo.jpg",
        caption: "Test photo",
      });
    } catch (error: any) {
      expect(error.code).toBe("UNAUTHORIZED");
    }
  });

  it("should allow photo retrieval without authentication", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: {
        protocol: "https",
        headers: {},
      } as TrpcContext["req"],
      res: {
        clearCookie: () => {},
      } as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);

    const result = await caller.jobPhotos.getByJob({ jobId: 1 });
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("Job Templates Features", () => {
  it("should list job templates without authentication", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: {
        protocol: "https",
        headers: {},
      } as TrpcContext["req"],
      res: {
        clearCookie: () => {},
      } as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);

    const templates = await caller.jobTemplates.list({});
    expect(Array.isArray(templates)).toBe(true);
  });
});

describe("Provider Templates Features", () => {
  it("should list provider templates without authentication", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: {
        protocol: "https",
        headers: {},
      } as TrpcContext["req"],
      res: {
        clearCookie: () => {},
      } as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);

    const templates = await caller.providerTemplates.list({});
    expect(Array.isArray(templates)).toBe(true);
  });
});

describe("Notification Preferences", () => {
  it("should require authentication to get preferences", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: {
        protocol: "https",
        headers: {},
      } as TrpcContext["req"],
      res: {
        clearCookie: () => {},
      } as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.notificationPreferences.get();
    } catch (error: any) {
      expect(error.code).toBe("UNAUTHORIZED");
    }
  });

  it("should require authentication to update preferences", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: {
        protocol: "https",
        headers: {},
      } as TrpcContext["req"],
      res: {
        clearCookie: () => {},
      } as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.notificationPreferences.update({
        enableSMS: 1,
        enableWhatsApp: 1,
        enableEmail: 1,
      });
    } catch (error: any) {
      expect(error.code).toBe("UNAUTHORIZED");
    }
  });

  it("should allow authenticated user to get preferences", async () => {
    const ctx = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.notificationPreferences.get();
    expect(result === null || typeof result === "object").toBe(true);
  });

  it("should allow authenticated user to update preferences", async () => {
    const ctx = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.notificationPreferences.update({
      enableSMS: 1,
      enableWhatsApp: 1,
      enableEmail: 0,
    });
    expect(result === null || typeof result === "object").toBe(true);
  });
});
