// server/seed.ts
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "./lib/mongodb";
import {
  User,
  ProviderProfile,
  Service,
  Job,
  Review,
  JobApplication,
} from "./models";

const MOCK_PASSWORD = "password123";

// Realistic Quetta Locations
const QUETTA_LOCATIONS = [
  "Satellite Town, Quetta",
  "Jinnah Road, Quetta",
  "Zarghoon Road, Quetta",
  "Airport Road, Quetta",
  "Sariab Road, Quetta",
  "Spini Road, Quetta",
  "Alamdar Road, Quetta",
];

async function seedDatabase() {
  try {
    console.log("⏳ Connecting to Database...");
    await connectDB();
    console.log("✅ Connected to Database.");

    console.log("🧹 Clearing old mock data...");
    await User.deleteMany({});
    await ProviderProfile.deleteMany({});
    await Service.deleteMany({});
    await Job.deleteMany({});
    await Review.deleteMany({});
    await JobApplication.deleteMany({});

    console.log("🔐 Hashing default password...");
    const hashedPassword = await bcrypt.hash(MOCK_PASSWORD, 10);

    // ==========================================
    // 0. SEED ADMIN ACCOUNT
    // ==========================================
    console.log("🛡️ Seeding Admin Account...");
    await User.create({
      openId: "admin@quettagigs.com",
      name: "System Administrator",
      email: "admin@quettagigs.com",
      password: hashedPassword,
      userRole: "customer", // Admin still needs a base userRole (customer/provider)
      role: "admin", // This is the critical part for AdminDashboard access
      loginMethod: "email",
      emailVerified: true,
    });

    // ==========================================
    // 1. SEED PROVIDERS
    // ==========================================
    console.log("👷 Seeding Providers...");
    const providersData = [
      { name: "Kamran Khan", category: "Electrical", phone: "03001112233" },
      { name: "Bilal Ahmed", category: "Plumbing", phone: "03332223344" },
      { name: "Tariq Mahmood", category: "AC Repair", phone: "03453334455" },
      { name: "Usman Ali", category: "Painting", phone: "03114445566" },
      { name: "Farooq Baloch", category: "Carpentry", phone: "03005556677" },
    ];

    const createdProviders = [];

    for (let i = 0; i < providersData.length; i++) {
      const p = providersData[i];
      const email = `provider${i + 1}@quettagigs.com`;

      const user = await User.create({
        openId: email,
        name: p.name,
        email: email,
        password: hashedPassword,
        phoneNumber: p.phone,
        userRole: "provider",
        role: "user",
        loginMethod: "email",
        emailVerified: true,
        phoneVerified: true,
      });

      createdProviders.push(user);

      // Create Profile
      await ProviderProfile.create({
        userId: user._id,
        bio: `Hi, I am ${p.name}. I have over 8 years of experience in ${p.category} services across Quetta. Customer satisfaction is my top priority.`,
        location: QUETTA_LOCATIONS[i],
        serviceArea: "All over Quetta",
        averageRating: 48, // 4.8
        totalReviews: 12,
        totalJobs: 25,
        totalEarnings: 4500000, // PKR 45,000
      });

      // Create Service
      await Service.create({
        providerId: user._id,
        title: `Professional ${p.category} Services in Quetta`,
        description: `I provide top-notch ${p.category.toLowerCase()} work. Whether it is an emergency repair or a new installation, I guarantee clean and reliable work using the best materials.`,
        category: p.category,
        price: 150000, // PKR 1,500
        priceType: "fixed",
        deliveryTime: "Same day",
        isActive: 1,
      });
    }

    // ==========================================
    // 2. SEED CUSTOMERS
    // ==========================================
    console.log("👤 Seeding Customers...");
    const customersData = [
      "Muhammad Raza",
      "Hassan Abbas",
      "Imran Shah",
      "Rizwan Qureshi",
      "Ali Jafri",
    ];

    const createdCustomers = [];

    for (let i = 0; i < customersData.length; i++) {
      const email = `customer${i + 1}@quettagigs.com`;

      const user = await User.create({
        openId: email,
        name: customersData[i],
        email: email,
        password: hashedPassword,
        userRole: "customer",
        role: "user",
        loginMethod: "email",
        emailVerified: true,
      });

      createdCustomers.push(user);
    }

    // ==========================================
    // 3. SEED JOBS & INTERACTIONS
    // ==========================================
    console.log("📝 Seeding Jobs and Reviews...");

    const jobDataList = [
      {
        title: "Need UPS and battery installed urgently",
        desc: "My old UPS burnt out due to load shedding. Need a reliable electrician to install a new Homage UPS and two tubular batteries at my house in Satellite Town.",
        cat: "Electrical",
        budget: 3000,
        loc: QUETTA_LOCATIONS[0],
      },
      {
        title: "Kitchen sink pipe is leaking",
        desc: "The main drainage pipe under the kitchen sink is leaking heavily. Need it replaced with a new PVC pipe.",
        cat: "Plumbing",
        budget: 1500,
        loc: QUETTA_LOCATIONS[1],
      },
      {
        title: "Split AC Gas refilling and service",
        desc: "1.5 Ton Dawlance AC is not cooling properly. Need complete service and gas refilling before summer peaks.",
        cat: "AC Repair",
        budget: 4500,
        loc: QUETTA_LOCATIONS[2],
      },
      {
        title: "Full house whitewash for Eid",
        desc: "Need to paint 3 rooms and a lounge. I will provide the Berger paints, I just need the labor cost for 2 days of work.",
        cat: "Painting",
        budget: 12000,
        loc: QUETTA_LOCATIONS[3],
      },
      {
        title: "Custom wooden wardrobe repair",
        desc: "The hinges on my bedroom wardrobe are broken and the wood is chipping. Need a carpenter to fix the doors.",
        cat: "Carpentry",
        budget: 2500,
        loc: QUETTA_LOCATIONS[4],
      },
    ];

    for (let i = 0; i < jobDataList.length; i++) {
      const jData = jobDataList[i];
      const customer = createdCustomers[i];
      const matchingProvider = createdProviders.find(p => {
        const pIndex = createdProviders.indexOf(p);
        const pCat = [
          "Electrical",
          "Plumbing",
          "AC Repair",
          "Painting",
          "Carpentry",
        ][pIndex];
        return pCat === jData.cat;
      });

      const job = await Job.create({
        customerId: customer._id,
        title: jData.title,
        description: jData.desc,
        category: jData.cat,
        budget: jData.budget * 100,
        location: jData.loc,
        status: i % 2 === 0 ? "completed" : "open",
        hiredProviderId:
          i % 2 === 0 && matchingProvider ? matchingProvider._id : undefined,
      });

      if (job.status === "completed" && matchingProvider) {
        await JobApplication.create({
          jobId: job._id,
          providerId: matchingProvider._id,
          proposedPrice: jData.budget * 100,
          message: "I can do this today. I have all the tools required.",
          status: "accepted",
        });

        await Review.create({
          jobId: job._id,
          providerId: matchingProvider._id,
          reviewerId: customer._id,
          rating: 5,
          comment:
            "Excellent work! Very punctual and professional. Will definitely hire again.",
        });
      } else if (job.status === "open" && matchingProvider) {
        await JobApplication.create({
          jobId: job._id,
          providerId: matchingProvider._id,
          proposedPrice: (jData.budget - 500) * 100,
          message: `Hello sir, I am near ${jData.loc}. I can come over and check the issue right now.`,
          status: "pending",
        });
      }
    }

    console.log("🎉 Database seeded successfully!");
    console.log("-------------------------------------------------");
    console.log("Use the following credentials to test your app:");
    console.log("PASSWORD FOR ALL ACCOUNTS: password123");
    console.log("");
    console.log("🛡️  ADMIN ACCOUNT:");
    console.log("   Email: admin@quettagigs.com");
    console.log("");
    console.log("👉 Customers:");
    for (let i = 1; i <= 5; i++) console.log(`   customer${i}@quettagigs.com`);
    console.log("");
    console.log("👉 Providers:");
    for (let i = 1; i <= 5; i++) console.log(`   provider${i}@quettagigs.com`);
    console.log("-------------------------------------------------");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
