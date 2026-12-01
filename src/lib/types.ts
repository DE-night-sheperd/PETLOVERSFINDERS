import type { Profile } from "@/db/schema";

export type ActionResult =
  | { ok: true; message?: string }
  | { ok: false; error: string };

/** Contact details are never shown on public pages – PLF is the middleman. */
export type PublicRehomer = Pick<Profile, "id" | "fullName" | "city" | "province" | "verified">;

export type Role = Profile["role"];
