import Link from "next/link";
import { ActionForm } from "@/components/ActionForm";
import { PawMark } from "@/components/ui";
import { signOutAction } from "@/lib/actions";
import { initials } from "@/lib/format";
import { HOME_FOR_ROLE, getSessionProfile } from "@/lib/session";

export async function Navbar() {
  const profile = await getSessionProfile();
  const home = profile ? HOME_FOR_ROLE[profile.role] : "/dogs";

  return (
    <header className="sticky top-0 z-40 border-b border-cream-200 bg-cream-50/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-700 text-cream-50">
            <PawMark className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg font-semibold text-forest-900">petLoversFinders</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-clay-600">
              Safe rehoming · ZA
            </span>
          </span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex">
          <Link href="/dogs" className="rounded-full px-3 py-2 text-sm font-medium text-forest-800 hover:bg-forest-100/60">
            Find a dog
          </Link>
          <Link href="/#how-it-works" className="rounded-full px-3 py-2 text-sm font-medium text-forest-800 hover:bg-forest-100/60">
            How it works
          </Link>
          <Link href="/rehomer/new" className="rounded-full px-3 py-2 text-sm font-medium text-forest-800 hover:bg-forest-100/60">
            Rehome a dog
          </Link>
          <Link
            href="/donate"
            className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-clay-700 hover:bg-clay-100/70"
          >
            <PawMark className="h-3.5 w-3.5 text-clay-600" />
            Donate
          </Link>
          {profile ? (
            <Link
              href={home}
              className="rounded-full px-3 py-2 text-sm font-medium text-forest-800 hover:bg-forest-100/60"
            >
              My dashboard
            </Link>
          ) : null}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {profile ? (
            <>
              <Link
                href={home}
                className="hidden items-center gap-2 rounded-full border border-cream-200 bg-white py-1 pl-1 pr-3 sm:flex"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest-100 text-[11px] font-bold text-forest-800">
                  {initials(profile.fullName)}
                </span>
                <span className="text-xs font-semibold text-forest-900">
                  {profile.fullName.split(" ")[0]}
                  <span className="ml-1.5 rounded-full bg-cream-100 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-forest-900/60">
                    {profile.role}
                  </span>
                </span>
              </Link>
              <ActionForm action={signOutAction} submitLabel="Sign out" submitVariant="ghost" buttonClassName="px-3 py-2 text-xs" />
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost px-3 py-2 text-xs sm:text-sm">
                Sign in
              </Link>
              <Link href="/dogs" className="btn-primary px-4 py-2 text-xs sm:text-sm">
                Browse dogs
              </Link>
            </>
          )}
        </div>
      </div>

      <nav className="flex items-center gap-1 overflow-x-auto border-t border-cream-200 px-4 py-2 md:hidden">
        <Link href="/dogs" className="rounded-full px-3 py-1.5 text-sm font-medium text-forest-800">
          Find a dog
        </Link>
        <Link href="/#how-it-works" className="rounded-full px-3 py-1.5 text-sm font-medium text-forest-800">
          How it works
        </Link>
        <Link href="/rehomer/new" className="rounded-full px-3 py-1.5 text-sm font-medium text-forest-800">
          Rehome a dog
        </Link>
        <Link href="/donate" className="rounded-full px-3 py-1.5 text-sm font-semibold text-clay-700 bg-clay-100/60">
          Donate
        </Link>
        {profile ? (
          <Link href={home} className="rounded-full px-3 py-1.5 text-sm font-medium text-forest-800">
            Dashboard
          </Link>
        ) : null}
      </nav>
    </header>
  );
}
