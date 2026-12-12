import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe part of the auth setup (no Node-only imports), shared by the
 * middleware and by src/auth.ts, which adds the credentials provider.
 */
export const authConfig = {
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  providers: [],
  // Unauthenticated users never get redirected to a revealing admin URL.
  pages: { signIn: "/" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        token.role = (user as any).role || "ADMIN";
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (session.user as any).role = token.role as string;
      }
      return session;
    },
  },
  session: { strategy: "jwt", maxAge: 60 * 60 * 12 },
} satisfies NextAuthConfig;
