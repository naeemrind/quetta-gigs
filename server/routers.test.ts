import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1, role: "user" | "admin" = "user"): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `user-${userId}`,
    email: `user${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "manus",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Auth Router", () => {
  it("gets current user", async () => {
    const ctx = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    const user = await caller.auth.me();
    expect(user).toBeDefined();
    expect(user?.id).toBe(1);
    expect(user?.email).toBe("user1@example.com");
  });

  it("logs out user", async () => {
    const ctx = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
  });
});

describe("Input Validation", () => {
  it("validates job creation requires title", async () => {
    const ctx = createAuthContext(1);
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.jobs.create({
        title: "",
        description: "Test",
        category: "Plumbing",
        budget: 1000,
      });
      expect.fail("Should have thrown validation error");
    } catch (error: any) {
      expect(error.code).toBe("BAD_REQUEST");
    }
  });

  it("validates service creation requires title", async () => {
    const ctx = createAuthContext(2);
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.services.create({
        title: "",
        description: "Test",
        category: "Plumbing",
        price: 1000,
        priceType: "fixed",
      });
      expect.fail("Should have thrown validation error");
    } catch (error: any) {
      expect(error.code).toBe("BAD_REQUEST");
    }
  });
});

describe("Authentication & Authorization", () => {
  it("requires authentication for protected procedures", async () => {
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
      await caller.jobs.create({
        title: "Test",
        description: "Test",
        category: "Plumbing",
        budget: 1000,
      });
      expect.fail("Should require authentication");
    } catch (error: any) {
      expect(error.code).toBe("UNAUTHORIZED");
    }
  });

  it("allows public access to list procedures", async () => {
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

    const jobs = await caller.jobs.list({});
    expect(Array.isArray(jobs)).toBe(true);

    const services = await caller.services.list({});
    expect(Array.isArray(services)).toBe(true);
  });
});

describe("Data Type Conversions", () => {
  it("converts prices to cents correctly", () => {
    const priceInPKR = 5000;
    const priceInCents = Math.round(priceInPKR * 100);
    expect(priceInCents).toBe(500000);
  });

  it("converts prices back to PKR correctly", () => {
    const priceInCents = 500000;
    const priceInPKR = priceInCents / 100;
    expect(priceInPKR).toBe(5000);
  });

  it("calculates average rating correctly", () => {
    const ratings = [5, 4, 5, 3];
    const average = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
    const averageInTenths = Math.round(average * 10);
    expect(averageInTenths).toBe(43);
  });
});
