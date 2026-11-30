"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ShieldCheck,
  HeartHandshake,
  Search,
  CheckCircle2,
  Lock,
  Stethoscope,
  Coins,
  ChevronRight,
  Award,
  Heart,
  Dog,
} from "lucide-react";
import { DogCard } from "@/components/DogCard";
import { usePLFStore } from "@/lib/store";

export default function HomePage() {
  const router = useRouter();
  const { dogs, donationPoolStats } = usePLFStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [selectedSize, setSelectedSize] = useState("All");

  const featuredDogs = dogs.filter((d) => d.status === "active").slice(0, 3);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (selectedLocation !== "All") params.set("location", selectedLocation);
    if (selectedSize !== "All") params.set("size", selectedSize);
    router.push(`/dogs?${params.toString()}`);
  };

  return (
    <div className="flex flex-col">
      {/* Hero Section floating over the ambient dog background */}
      <section className="relative min-h-[580px] lg:min-h-[640px] flex items-center pt-8 pb-16 sm:pt-14 sm:pb-20 overflow-hidden">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Content */}
            <div className="lg:col-span-7 xl:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-600/30 bg-emerald-50/90 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 shadow-xs backdrop-blur-md">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>South Africa's Verified Dog Rehoming Network</span>
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-stone-900 sm:text-5xl lg:text-6xl leading-[1.12]">
                Find a safe, loving home for every{" "}
                <span className="text-brand-600">dog</span>.
              </h1>

              <p className="mt-4 max-w-xl text-base sm:text-lg text-stone-700 leading-relaxed font-normal">
                Rehoming done right. No scams, no puppy mills, and no unsafe handovers.
                Every adoption is secured with <strong>Central Escrow</strong> and verified with mandatory{" "}
                <strong>SAVC Veterinary Health Clearance</strong>.
              </p>

              {/* Glassmorphic Search Box */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-8 rounded-2xl border border-stone-200/90 bg-white/90 p-3 shadow-warm backdrop-blur-md sm:p-4 text-stone-900"
              >
                <div className="grid gap-3 sm:grid-cols-12 sm:items-center">
                  <div className="relative sm:col-span-5">
                    <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    <input
                      type="text"
                      placeholder="Breed, temperament, or name..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50/80 py-3 pl-10 pr-3 text-sm text-stone-900 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <select
                      value={selectedLocation}
                      onChange={(e) => setSelectedLocation(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50/80 py-3 px-3 text-sm text-stone-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    >
                      <option value="All">All Regions</option>
                      <option value="Johannesburg">Johannesburg</option>
                      <option value="Cape Town">Cape Town</option>
                      <option value="Pretoria">Pretoria</option>
                      <option value="Durban">Durban</option>
                      <option value="Bloemfontein">Bloemfontein</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <select
                      value={selectedSize}
                      onChange={(e) => setSelectedSize(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50/80 py-3 px-3 text-sm text-stone-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    >
                      <option value="All">Any Size</option>
                      <option value="Small">Small</option>
                      <option value="Medium">Medium</option>
                      <option value="Large">Large</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-3 px-4 text-sm font-bold text-white shadow-xs transition hover:bg-brand-700"
                    >
                      <span>Search</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 px-1 text-xs text-stone-500">
                  <span className="font-semibold text-stone-700">Popular:</span>
                  {["Labrador", "Africanis", "Puppies", "Cape Town", "Apartment Friendly"].map((pill) => (
                    <button
                      key={pill}
                      type="button"
                      onClick={() => {
                        setSearchQuery(pill);
                        router.push(`/dogs?q=${encodeURIComponent(pill)}`);
                      }}
                      className="rounded-lg bg-stone-100/90 px-2.5 py-1 text-stone-600 transition hover:bg-brand-50 hover:text-brand-700"
                    >
                      {pill}
                    </button>
                  ))}
                </div>
              </form>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <Link
                  href="/dogs"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-brand-700"
                >
                  Browse Available Dogs
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/rehomer/new-dog"
                  className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white/80 px-6 py-3.5 text-sm font-bold text-stone-800 backdrop-blur-md transition hover:bg-white shadow-xs"
                >
                  List a Dog for Rehoming
                </Link>
              </div>
            </div>

            {/* Right Badge / Trust Floating Card */}
            <div className="hidden lg:col-span-5 xl:col-span-4 lg:flex flex-col justify-end items-end">
              <div className="rounded-3xl bg-white/85 backdrop-blur-md border border-stone-200/80 p-6 shadow-soft text-xs max-w-xs space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="font-bold text-stone-900 text-sm">Escrow Protected</div>
                    <div className="text-stone-500 text-xs">Funds held safely until physical handover</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 border-t border-stone-100 pt-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 border border-purple-200">
                    <Stethoscope className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="font-bold text-stone-900 text-sm">SAVC Certified Vets</div>
                    <div className="text-stone-500 text-xs">Pre-adoption medical exam and vaccination check</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Clean Trust Stats Row */}
          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: "Active Companion Dogs", value: `${dogs.length}+`, icon: Dog },
              { label: "SAVC Vet Clearance", value: "100%", icon: Stethoscope },
              { label: "Escrow Deposit Safety", value: "100%", icon: ShieldCheck },
              { label: "Community Rating", value: "4.9 / 5", icon: Award },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-stone-200/80 bg-white/80 p-5 shadow-xs backdrop-blur-md"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900">
                      {stat.value}
                    </span>
                    <div className="rounded-xl bg-brand-50 p-2 text-brand-600 border border-brand-100">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-2 text-xs font-semibold text-stone-600">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* The 4-Step Protection Model */}
      <section className="border-b border-stone-200/80 bg-white/70 backdrop-blur-xs py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
              Rehoming With Integrity
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              How PetLoversFinders Protects Every Adoption
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              Direct peer-to-peer pet transactions expose adopters to scams and rehomers to unvetted buyers.
              PLF acts as the verified intermediary at every step:
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                title: "Vetted Dog Profiles",
                desc: "Rehomers submit canine profiles with photographs and health history. PLF administrators verify authenticity prior to publication.",
                icon: ShieldCheck,
                color: "bg-emerald-50 text-emerald-700 border-emerald-200",
              },
              {
                step: "02",
                title: "Central Escrow Vault",
                desc: "The adopter applies and deposits the fee into PLF trust escrow. The rehomer never receives funds until the handover is verified.",
                icon: Coins,
                color: "bg-amber-50 text-amber-700 border-amber-200",
              },
              {
                step: "03",
                title: "SAVC Vet Clearance",
                desc: "PLF issues a subsidized voucher for an accredited veterinary clinic. The dog completes a health check and vaccination verification.",
                icon: Stethoscope,
                color: "bg-purple-50 text-purple-700 border-purple-200",
              },
              {
                step: "04",
                title: "Safe Handover",
                desc: "Both parties meet for an in-person handover. Upon confirmation, PLF releases the escrow payment (90%) directly to the rehomer.",
                icon: HeartHandshake,
                color: "bg-blue-50 text-blue-700 border-blue-200",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.step}
                  className="relative flex flex-col rounded-2xl border border-stone-200 bg-stone-50/50 p-6 shadow-xs transition hover:bg-white hover:shadow-soft"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-wider text-stone-400">
                      STEP {card.step}
                    </span>
                    <div className={`rounded-xl border p-2.5 ${card.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{card.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Dogs Section */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
                Available Companions
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Ready for Safe Adoption
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Explore recently listed dogs with verified profiles and health records.
              </p>
            </div>

            <Link
              href="/dogs"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 hover:text-brand-700"
            >
              <span>View all {dogs.length} available dogs</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredDogs.map((dog) => (
              <DogCard key={dog.id} dog={dog} />
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/dogs"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-8 py-3.5 text-sm font-bold text-white shadow-xs transition hover:bg-brand-700"
            >
              Browse Complete Catalog
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* The Bark Back Community Fund */}
      <section className="bg-[#17362c] py-16 sm:py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-800/60 border border-emerald-700 px-3.5 py-1 text-xs font-bold text-emerald-200">
                <Heart className="h-3.5 w-3.5 fill-emerald-300 text-emerald-300" />
                <span>The Bark Back Community Fund</span>
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Help feed rescue dogs and fund critical vaccinations.
              </h2>
              <p className="text-sm sm:text-base text-emerald-100/90 max-w-xl leading-relaxed">
                Every donation goes directly toward nutritious meals for dogs in foster care
                and subsidizing vital SAVC Rabies and 5-in-1 vaccinations for South African families in financial hardship.
              </p>

              <div className="grid grid-cols-3 gap-3 pt-2 text-slate-900 max-w-lg">
                <div className="rounded-xl bg-white p-3.5 text-center shadow-xs">
                  <span className="text-xl sm:text-2xl font-extrabold block text-brand-700">
                    R {donationPoolStats.total_donated_zar.toLocaleString("en-ZA")}
                  </span>
                  <span className="text-[10px] sm:text-xs text-stone-500 font-bold">Total Donated</span>
                </div>
                <div className="rounded-xl bg-white p-3.5 text-center shadow-xs">
                  <span className="text-xl sm:text-2xl font-extrabold block text-emerald-600">
                    {donationPoolStats.meals_funded_count}
                  </span>
                  <span className="text-[10px] sm:text-xs text-stone-500 font-bold">Meals Funded</span>
                </div>
                <div className="rounded-xl bg-white p-3.5 text-center shadow-xs">
                  <span className="text-xl sm:text-2xl font-extrabold block text-purple-700">
                    {donationPoolStats.vaccinations_funded_count}
                  </span>
                  <span className="text-[10px] sm:text-xs text-stone-500 font-bold">Vaccines Funded</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-stone-900/90 p-6 sm:p-8 border border-white/10 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  How Donations Help
                </span>
                <span className="text-[10px] rounded-full bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 font-bold border border-emerald-500/30">
                  Direct Welfare Aid
                </span>
              </div>

              <div className="space-y-3 text-xs text-stone-300">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>R 25</strong> feeds 1 rescued foster dog for a full day.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>R 350</strong> pays for a full SAVC Rabies + 5-in-1 vaccination course.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Admin-vetted grants ensure aid goes directly to registered SAVC vets.</span>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-2">
                <Link
                  href="/donate"
                  className="flex-1 text-center rounded-xl bg-emerald-500 py-3 text-xs font-bold text-stone-950 shadow-xs hover:bg-emerald-400 transition"
                >
                  Donate to Feed & Vaccinate
                </Link>
                <Link
                  href="/vaccine-incentive"
                  className="flex-1 text-center rounded-xl border border-white/30 py-3 text-xs font-bold text-white hover:bg-white/10 transition"
                >
                  Apply for Subsidy
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Middleman Protection & Confidential Escrow Protocol */}
      <section className="border-t border-stone-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-stone-800 bg-stone-950 p-8 sm:p-12 text-white shadow-xl">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-3 py-1 text-xs font-bold text-emerald-300">
                  Strict Middleman Protocol
                </span>
                <h3 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight">
                  Zero Direct Cash &amp; 100% Intermediary Safety
                </h3>
                <p className="mt-3 text-xs sm:text-sm text-stone-300 leading-relaxed">
                  Unlike unregulated classifieds, petLoversFinders enforces a complete intermediary model.
                  Adopters and rehomers never communicate directly or negotiate cash. All financial listings,
                  security escrows, identity screenings, and vet clearances are strictly administered by PLF Operations.
                </p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="rounded-2xl bg-stone-900 border border-stone-800 p-4">
                    <div className="text-emerald-400 font-bold text-xs uppercase tracking-wider">
                      Confidential Escrow
                    </div>
                    <div className="text-xs text-stone-300 mt-1 leading-relaxed">
                      Placement fees and escrow custody are managed exclusively through PLF Operations trust accounts.
                    </div>
                  </div>
                  <div className="rounded-2xl bg-stone-900 border border-stone-800 p-4">
                    <div className="text-emerald-400 font-bold text-xs uppercase tracking-wider">
                      Admin-Led Communication
                    </div>
                    <div className="text-xs text-stone-300 mt-1 leading-relaxed">
                      Every message, screening check, and meet-and-greet is coordinated by our central welfare desk.
                    </div>
                  </div>
                </div>
              </div>

              {/* Protocol Highlights Card */}
              <div className="lg:col-span-5 rounded-2xl bg-stone-900 border border-stone-800 p-6 backdrop-blur-md">
                <div className="text-xs font-bold uppercase tracking-wider text-stone-400">
                  Safe Placement Standard
                </div>

                <div className="mt-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs text-stone-200">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>No member-to-member direct messaging</span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-stone-200">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>No public or rehomer dog pricing</span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-stone-200">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Mandatory SAVC licensed vet health check</span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-stone-200">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>100% refundable escrow if medical check fails</span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-stone-200 border-b border-stone-800 pb-3">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Full POPIA identity and residence verification</span>
                  </div>

                  <div className="pt-2 text-[11px] text-stone-400 leading-relaxed">
                    Operated under South African animal welfare guidelines to eradicate puppy scams and illegal breeding.
                  </div>
                </div>

                <Link
                  href="/rehomer/new-dog"
                  className="mt-6 flex w-full items-center justify-center rounded-xl bg-emerald-500 py-3 text-xs font-bold text-stone-950 transition hover:bg-emerald-400"
                >
                  List a Dog for Verified Placement
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Community Testimonials */}
      <section className="py-16 sm:py-20 border-b border-stone-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
              Community Experiences
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Trusted by Hundreds of Pet Parents
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                quote:
                  "Having PLF hold the escrow deposit gave me complete peace of mind. The vet clearance voucher was honored immediately at our local clinic in Randburg.",
                author: "Sipho D.",
                city: "Johannesburg",
                dog: "Luna (Africanis Mix)",
                avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
              },
              {
                quote:
                  "I was moving abroad and terrified of giving Milo to unknown online buyers. PLF vetted the applicants and the payout arrived cleanly after handover.",
                author: "Anika V.",
                city: "Cape Town",
                dog: "Milo (Labrador)",
                avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80",
              },
              {
                quote:
                  "The application process is structured and transparent. The SAVC health certificate guaranteed that Ruby had all her puppy deworming and microchip checks.",
                author: "Lerato M.",
                city: "Pretoria",
                dog: "Ruby (Beagle)",
                avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
              },
            ].map((item) => (
              <div
                key={item.author}
                className="flex flex-col justify-between rounded-2xl border border-stone-200/80 bg-white/85 backdrop-blur-md p-6 shadow-xs"
              >
                <div className="flex gap-1 text-amber-500 text-sm">★★★★★</div>
                <p className="mt-3 text-xs sm:text-sm text-stone-600 leading-relaxed italic">
                  "{item.quote}"
                </p>
                <div className="mt-6 flex items-center gap-3 border-t border-stone-100 pt-4">
                  <img
                    src={item.avatar}
                    alt={item.author}
                    className="h-10 w-10 rounded-full object-cover border border-stone-200"
                  />
                  <div>
                    <div className="text-xs font-bold text-slate-900">{item.author}</div>
                    <div className="text-[11px] text-stone-500">
                      {item.city} • Rehomed {item.dog}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="rounded-3xl bg-brand-700 p-10 sm:p-16 text-white shadow-xl">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ready to give a dog their forever home?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base text-brand-100 leading-relaxed">
              Join pet lovers across South Africa. Browse verified companions or list your
              dog safely with PLF escrow and veterinary protection.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/dogs"
                className="rounded-xl bg-white px-8 py-3.5 text-sm font-bold text-brand-700 shadow-xs transition hover:bg-brand-50"
              >
                Browse Dogs
              </Link>
              <Link
                href="/rehomer/new-dog"
                className="rounded-xl border border-brand-500 bg-brand-800/80 px-8 py-3.5 text-sm font-bold text-white transition hover:bg-brand-800"
              >
                List a Dog
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
