import NextAuth from "next-auth";
import { authConfig } from "./auth.config";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { createHash, timingSafeEqual } from "crypto";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

/** Constant-time string comparison (hashes first so lengths always match). */
function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/**
 * Admin sign-in. Two sources, no hardcoded credentials:
 *  1. A user row in the database (bcrypt-hashed password).
 *  2. A single owner account from ADMIN_EMAIL + ADMIN_PASSWORD env vars,
 *     so the panel still works if the database is unreachable.
 * AUTH_SECRET must be set in the environment; there is no default.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = z
          .object({ email: z.string().email(), password: z.string().min(1) })
          .safeParse(credentials);
        if (!parsed.success) return null;

        const email = parsed.data.email.toLowerCase().trim();
        const password = parsed.data.password;

        const ownerEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
        const ownerPassword = process.env.ADMIN_PASSWORD;
        if (
          ownerEmail &&
          ownerPassword &&
          safeEqual(email, ownerEmail) &&
          safeEqual(password, ownerPassword)
        ) {
          return { id: "owner", email, name: "M4Y Admin", role: "ADMIN" };
        }

        try {
          const user = await prisma.user.findFirst({
            where: { email: { equals: email, mode: "insensitive" } },
          });
          if (user?.password && (await bcrypt.compare(password, user.password))) {
            return {
              id: user.id,
              email: user.email,
              name: user.name || "Admin",
              role: user.role || "ADMIN",
            };
          }
        } catch (dbError) {
          console.error("Database error during auth:", dbError);
        }

        return null;
      },
    }),
  ],
});
