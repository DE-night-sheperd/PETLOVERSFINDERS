import Link from "next/link";
import { ActionForm } from "@/components/ActionForm";
import { PawMark } from "@/components/ui";
import { signInAction } from "@/lib/actions";
import { initials } from "@/lib/format";
import { getProfiles } from "@/lib/queries";
import { getSessionProfile, HOME_FOR_ROLE } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata = { title: "Sign in" };

const ROLE_COPY: Record<string, { title: string; body: string }> = {
  adopter: {
    title: "Adopter",
    body: "Browse the catalogue, apply for a dog, pay the escrow deposit and follow your case.",
  },
  rehomer: {
    title: "Rehomer",
    body: "List a dog, set your own adoption price, upload vet clearance documents and get paid after handover.",
  },
  admin: {
    title: "PLF admin",
    body: "Review listings and applications, issue escrow instructions and vet vouchers, verify documents, release funds.",
  },
};

export default async function LoginPage() {
  const profiles = await getProfiles();
  const current = await getSessionProfile();
  const grouped = (["admin", "rehomer", "adopter"] as const)
    .map((role) => ({ role, people: profiles.filter((p) => p.role === role) }))
    .filter((group) => group.people.length);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="max-w-2xl">
        <span className="chip border-forest-200 bg-white text-forest-800">
          <PawMark className="h-3.5 w-3.5 text-clay-600" />
          Demo sign-in
        </span>
        <h1 className="mt-4 font-display text-3xl font-semibold text-forest-900 sm:text-4xl">
          Choose who you are on PLF
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-forest-900/70">
          This build ships with a role switcher instead of Supabase auth, so you can walk the whole workflow:
          rehomer lists a dog, PLF reviews it, an adopter applies and pays escrow, the rehomer completes the vet
          clearance and an admin releases the funds after handover.
        </p>
        {current ? (
          <p className="mt-4 rounded-xl border border-forest-200 bg-forest-50 px-4 py-3 text-sm text-forest-900">
            Currently signed in as <strong>{current.fullName}</strong> ({current.role}).{" "}
            <Link href={HOME_FOR_ROLE[current.role]} className="font-semibold underline">
              Go to your dashboard →
            </Link>
          </p>
        ) : null}
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {grouped.map((group) => (
          <section key={group.role} className="card flex flex-col p-5">
            <h2 className="font-display text-lg font-semibold text-forest-900">
              {ROLE_COPY[group.role]?.title ?? group.role}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-forest-900/60">
              {ROLE_COPY[group.role]?.body}
            </p>

            <ul className="mt-5 space-y-2">
              {group.people.map((person) => (
                <li key={person.id}>
                  <ActionForm
                    action={signInAction}
                    submitLabel={`Sign in as ${person.fullName.split(" ")[0]}`}
                    submitVariant={group.role === "admin" ? "clay" : "outline"}
                    buttonClassName="w-full justify-start gap-3 px-3 py-2.5"
                    onSuccessRedirect={HOME_FOR_ROLE[person.role]}
                  >
                    <input type="hidden" name="profileId" value={person.id} />
                    <span className="flex items-center gap-3 text-left">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-forest-100 text-xs font-bold text-forest-800">
                        {initials(person.fullName)}
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-forest-900">{person.fullName}</span>
                        <span className="block text-[11px] text-forest-900/55">
                          {person.city}, {person.province}
                        </span>
                      </span>
                    </span>
                  </ActionForm>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="mt-8 text-xs text-forest-900/50">
        Signing in stores your profile id in a session cookie. Production replaces this with Supabase auth plus RLS
        policies on every table.
      </p>
    </div>
  );
}
