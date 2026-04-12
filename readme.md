# QuettaGigs 🛠️

A local services marketplace connecting residents of Quetta with skilled service providers — think plumbers, tutors, electricians, and more.

🌐 **Live Demo:** [quetta-gigs-production.up.railway.app](https://quetta-gigs-production.up.railway.app/)

---

## What It Does

- Customers browse, book, and review local service providers
- Providers manage their listings, bookings, and earnings via a dashboard
- Admins oversee all users, bookings, and platform activity
- Real-time chat between customers and providers

---

## Tech Stack

**Frontend:** React 19, TypeScript, Tailwind CSS, Redux Tookit, Radix UI
**Backend:** Node.js, Express, tRPC, Socket.io  
**Database:** MongoDB  
**Auth:** JWT, Google OAuth 2.0  
**Storage:** Cloudinary · **Notifications:** Twilio, Nodemailer  
**Tooling:** Vite, pnpm, Vitest

---

## Try It Out

All accounts use the password: **`password123`**

| Role        | Email                                               |
| ----------- | --------------------------------------------------- |
| 👑 Admin    | admin@quettagigs.com                                |
| 👤 Customer | customer1@quettagigs.com — customer4@quettagigs.com |
| 🔧 Provider | provider1@quettagigs.com — provider4@quettagigs.com |

> **Tip:** Open a customer and provider account side by side to see the full booking and chat flow.

---

See `.env.example` for required environment variables (MongoDB, Cloudinary, Twilio, Google OAuth, Gmail).

---

Built by [naeemrind](https://github.com/naeemrind)
