import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";
import { jwt } from "better-auth/plugins";

const client = new MongoClient(
  process.env.BETTER_AUTH_MONGODB_URI || process.env.MONGODB_URI
);

// RoktoSetu uses its own `roktoSetu` database.
const DB_NAME = process.env.DB_NAME || "roktoSetu";
const db = client.db(DB_NAME);

// Normalize BETTER_AUTH_URL: BA appends /api/auth itself.
const AUTH_BASE_URL = (process.env.BETTER_AUTH_URL || "").trim().replace(/\/+$/, "").replace(/\/api\/auth$/, "");
console.log("Application: RoktoSetu");
console.log(`BetterAuth Database: ${DB_NAME}`);

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: AUTH_BASE_URL || undefined,

  // Email verification is intentionally NOT required for login in this
  // assignment (accounts start emailVerified=false and can still sign in).
  emailAndPassword: { enabled: true, requireEmailVerification: false },

  // Public signup always creates a Donor; admin/volunteer can never be self-selected.
  // Roles/status change only via trusted Express backend code or admin scripts.
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            role: "donor",
            status: "active",
            bloodGroup: BLOOD_GROUPS.includes(user.bloodGroup) ? user.bloodGroup : "",
            district: typeof user.district === "string" ? user.district : "",
            upazila: typeof user.upazila === "string" ? user.upazila : "",
          },
        }),
      },
      update: {
        before: async (user) => {
          if ("role" in user || "status" in user || "isDisabled" in user) return false;
          return { data: user };
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          try {
            const { ObjectId } = await import("mongodb");
            const candidates = [session.userId];
            try { candidates.push(new ObjectId(String(session.userId))); } catch { /* ignore */ }
            const user = await db.collection("user").findOne({ _id: { $in: candidates } });
            if (user?.status === "blocked" || user?.isDisabled === true) return false;
          } catch { /* lookup failure must not break legitimate logins */ }
          return undefined;
        },
      },
    },
  },

  user: {
    additionalFields: {
      // `input: false`: clients can never submit or change role/status at signup
      // or profile update — only trusted server code / DB scripts set them.
      role: { type: "string", required: false, defaultValue: "donor", input: false },
      status: { type: "string", required: false, defaultValue: "active", input: false },
      bloodGroup: { type: "string", required: false, defaultValue: "", input: true },
      district: { type: "string", required: false, defaultValue: "", input: true },
      upazila: { type: "string", required: false, defaultValue: "", input: true },
      isDisabled: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },

  plugins: [jwt()],
});
