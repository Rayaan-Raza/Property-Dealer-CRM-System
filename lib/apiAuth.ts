import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "./auth";
import { checkRateLimit } from "./rateLimiter";

export async function getAuthenticatedUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  return session.user as { id: string; role: "admin" | "agent"; name?: string; email?: string };
}

export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export function forbidden() {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export function rateLimited() {
  return NextResponse.json(
    { error: "Too many requests. Please try again later." },
    { status: 429 }
  );
}

export async function withAuth(
  requiredRole?: "admin" | "agent"
): Promise<
  | { user: { id: string; role: "admin" | "agent"; name?: string; email?: string }; error: null }
  | { user: null; error: NextResponse }
> {
  const user = await getAuthenticatedUser();
  if (!user) return { user: null, error: unauthorized() };

  const { allowed } = checkRateLimit(user.id, user.role);
  if (!allowed) return { user: null, error: rateLimited() };

  if (requiredRole && user.role !== requiredRole) {
    return { user: null, error: forbidden() };
  }

  return { user, error: null };
}
