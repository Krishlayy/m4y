import { auth } from "@/auth";

export async function requireAdmin() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized: No active session");
  }
  return session.user as { id: string; name?: string | null; email?: string | null };
}
