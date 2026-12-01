import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { profiles, type Profile } from "@/db/schema";
import type { Role } from "@/lib/types";

export const SESSION_COOKIE = "plf_session";

export async function getSessionProfile(): Promise<Profile | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  const id = Number.parseInt(raw, 10);
  if (!Number.isFinite(id)) return null;
  const rows = await db.select().from(profiles).where(eq(profiles.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function requireProfile(): Promise<Profile> {
  const profile = await getSessionProfile();
  if (!profile) redirect("/login");
  return profile;
}

export async function requireRole(...roles: Role[]): Promise<Profile> {
  const profile = await requireProfile();
  if (!roles.includes(profile.role)) redirect("/login");
  return profile;
}

export const HOME_FOR_ROLE: Record<Role, string> = {
  admin: "/admin",
  rehomer: "/rehomer",
  adopter: "/adopter",
};
