"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  FilePenLine,
  Files,
  MapPin,
  Scale,
  GitCompare,
  FileDown,
} from "lucide-react";
import { Gavel } from "@/components/gavel";
import { Menu, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ThemeControl } from "@/components/theme-control";
import { Brand, Courthouse } from "@/components/identity";
import { MATTER_TYPES } from "@/lib/constants";
import ChatbotWidget from "@/components/ChatbotWidget";

const UP_DISTRICTS: {
  name: string;
  x: number;
  y: number; // percent position on the SVG map
  court?: string;
  highlight?: boolean;
}[] = [
  { name: "Lucknow", x: 48, y: 42, court: "Lucknow Bench, Allahabad HC", highlight: true },
  {
    name: "Allahabad (Prayagraj)",
    x: 60,
    y: 58,
    court: "Allahabad High Court (Principal Seat)",
    highlight: true,
  },
  { name: "Varanasi", x: 70, y: 60, court: "District Court Varanasi" },
  { name: "Agra", x: 25, y: 42, court: "District Court Agra" },
  { name: "Kanpur", x: 44, y: 50, court: "District Court Kanpur Nagar" },
  { name: "Meerut", x: 28, y: 18, court: "District Court Meerut" },
  { name: "Gorakhpur", x: 73, y: 38, court: "District Court Gorakhpur" },
  { name: "Bareilly", x: 35, y: 24, court: "District Court Bareilly" },
  { name: "Ghaziabad", x: 24, y: 22, court: "District Court Ghaziabad" },
  { name: "Noida (G.B. Nagar)", x: 22, y: 26 },
  { name: "Jhansi", x: 28, y: 62, court: "District Court Jhansi" },
  { name: "Moradabad", x: 33, y: 20 },
  { name: "Aligarh", x: 28, y: 34 },
  { name: "Mathura", x: 23, y: 38 },
  { name: "Saharanpur", x: 30, y: 10 },
  { name: "Faizabad (Ayodhya)", x: 62, y: 42, court: "District Court Ayodhya" },
  { name: "Sultanpur", x: 58, y: 48 },
  { name: "Mirzapur", x: 66, y: 64 },
  { name: "Azamgarh", x: 72, y: 50 },
  { name: "Basti", x: 68, y: 35 },
  { name: "Ballia", x: 78, y: 52 },
  { name: "Etawah", x: 35, y: 50 },
  { name: "Unnao", x: 46, y: 48 },
  { name: "Sitapur", x: 48, y: 34 },
  { name: "Hardoi", x: 42, y: 36 },
  { name: "Banda", x: 42, y: 62 },
  { name: "Hamirpur", x: 36, y: 58 },
  { name: "Deoria", x: 76, y: 42 },
  { name: "Pratapgarh", x: 56, y: 54 },
  { name: "Rae Bareli", x: 50, y: 50 },
  { name: "Lakhimpur Kheri", x: 46, y: 26 },
  { name: "Shahjahanpur", x: 38, y: 28 },
  { name: "Mainpuri", x: 32, y: 44 },
  { name: "Firozabad", x: 28, y: 48 },
  { name: "Gonda", x: 62, y: 36 },
  { name: "Bahraich", x: 54, y: 28 },
];

/* ================================================================
   UTTAR PRADESH SVG MAP (simplified outline)
   ================================================================ */
function UPMapSVG() {
  return (
    <path
      d="M 180 22 L 210 18 L 240 14 L 268 22 L 290 40 L 302 55
         L 316 48 L 340 52 L 365 60 L 380 55 L 400 48
         L 420 55 L 445 62 L 460 78 L 478 85 L 490 100
         L 498 118 L 505 140 L 498 160 L 488 175 L 475 185
         L 458 195 L 440 210 L 420 218 L 400 225 L 380 230
         L 360 240 L 340 245 L 320 250 L 300 248 L 280 242
         L 260 235 L 240 230 L 220 240 L 200 245 L 180 248
         L 165 242 L 150 232 L 138 218 L 128 200 L 120 182
         L 115 162 L 112 145 L 115 128 L 122 110 L 130 95
         L 140 82 L 152 65 L 162 48 L 170 35 Z"
      fill="var(--accent)"
      stroke="var(--ring)"
      strokeWidth="2"
      className="drop-shadow-2xl"
    />
  );
}

const features = [
  [Files, "Case files", "Keep parties, counsel, case details and uploaded documents together."],
  [
    BookOpen,
    "Legal Library",
    "Read legal texts alongside AI explanations and keep your own research notes.",
  ],
  [
    FilePenLine,
    "Drafting studio",
    "Prepare writ petitions, representations and affidavits using your case materials.",
  ],
  [
    GitCompare,
    "Rejoinder review",
    "Review each proposed reply against the corresponding counter-affidavit paragraph.",
  ],
  [Scale, "Court objections", "Inspect suggested changes in context before applying a revision."],
  [FileDown, "Document export", "Download a working DOCX or prepare a PDF for final review."],
] as const;
export default function LandingPage() {
  const [open, setOpen] = useState(false);
  const [district, setDistrict] = useState(UP_DISTRICTS[0]);
  return (
    <>
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur-lg">
        <div className="mx-auto flex min-h-16 sm:min-h-18 max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-8">
          <Brand />
          <nav
            id="site-nav"
            onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}
            className={
              "items-center gap-5 xl:gap-8 text-sm text-muted-foreground lg:flex " +
              (open
                ? "max-lg:max-h-[calc(100dvh-4rem)] max-lg:overflow-auto max-lg:absolute max-lg:inset-x-0 max-lg:top-full max-lg:grid max-lg:gap-5 max-lg:border-b max-lg:bg-card max-lg:p-5"
                : "hidden")
            }
          >
            {[
              ["Features", "features"],
              ["Workflow", "workflow"],
              ["Districts", "map"],
              ["Service matters", "metrics"],
            ].map(([label, id]) => (
              <a key={id} onClick={() => setOpen(false)} className="hover:text-primary" href={"#" + id}>
                {label}
              </a>
            ))}
            <div className="flex items-center justify-between border-t pt-4 md:hidden">
              Appearance
              <ThemeControl />
            </div>
          </nav>
          <div className="flex items-center gap-2">
            <div className="hidden md:block">
              <ThemeControl />
            </div>
            <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              Sign in
            </Link>
            <Link
              href="/register"
              className={buttonVariants({ size: "sm", className: "max-[440px]:hidden" })}
            >
              Get started
            </Link>
            <Button
              variant="ghost"
              size="icon"
              aria-controls="site-nav"
              aria-expanded={open}
              aria-label="Site navigation"
              className="lg:hidden"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </header>
      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-7 px-5 pt-9 pb-9 sm:px-8 sm:pt-14 lg:min-h-[min(740px,79dvh)] md:grid-cols-[1fr_1.06fr] lg:py-20">
          <div>
            <p className="eyebrow mb-6 flex items-center gap-3 text-brand">
              <span className="h-px w-8 bg-brand" />
              Uttar Pradesh · Service matters
            </p>
            <h1 className="font-legal text-[clamp(2.4rem,11.5vw,3.6rem)] lg:text-[clamp(2.8rem,5.5vw,5rem)] leading-[1.04] tracking-[-.045em]">
              From case file
              <br />
              to <em className="text-primary">first draft.</em>
            </h1>
            <p className="mt-5 max-w-md text-base sm:text-lg leading-relaxed text-muted-foreground">
              Organise documents, research legal provisions and draft writ petitions with AI assistance
              built for advocates in Uttar Pradesh.
            </p>
            <div className="mt-7 flex flex-wrap gap-3 max-[390px]:flex-col">
              <Link href="/register" className={buttonVariants({ size: "lg" })}>
                Get started <ArrowRight />
              </Link>
              <a href="#workflow" className={buttonVariants({ variant: "outline", size: "lg" })}>
                See how it works
              </a>
            </div>
          </div>
          <div className="mx-auto w-full max-w-xl">
            <Courthouse populated />
          </div>
        </section>
        <section id="features" className="scroll-mt-20 border-y bg-card">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
            <p className="eyebrow mb-4 text-brand">The workspace</p>
            <h2 className="font-legal text-4xl sm:text-5xl">One place for each matter.</h2>
            <div className="mt-12 grid gap-x-14 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(([Icon, title, desc]) => (
                <article key={title} className="border-t pt-6">
                  <Icon className="mb-5 text-primary" strokeWidth={1.6} />
                  <h3 className="mb-2 text-xl font-medium">{title}</h3>
                  <p className="leading-relaxed text-muted-foreground">{desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section
          id="workflow"
          className="mx-auto grid max-w-7xl scroll-mt-20 gap-10 px-5 py-20 sm:px-8 lg:grid-cols-2"
        >
          <div>
            <p className="eyebrow mb-4 text-brand">Workflow</p>
            <h2 className="mb-6 font-legal text-4xl sm:text-5xl">You direct the draft.</h2>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 font-medium text-primary hover:underline"
            >
              Create your workspace <ArrowRight size={16} />
            </Link>
          </div>
          <ol className="divide-y">
            {[
              [
                "Open a case",
                "Enter the parties, court and matter type. Upload supporting documents and check the extracted text.",
              ],
              [
                "Prepare your arguments",
                "Consult the library, ask questions about the case and add drafting instructions.",
              ],
              [
                "Review and export",
                "Check facts, citations and formatting. Save a version and export the draft for review.",
              ],
            ].map(([label, desc], i) => (
              <li className="flex gap-6 py-6 first:pt-0" key={label}>
                <span className="font-legal text-2xl text-brand">0{i + 1}</span>
                <div>
                  <h3 className="mb-2 text-xl font-medium">{label}</h3>
                  <p className="leading-relaxed text-muted-foreground">{desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section id="map" className="scroll-mt-20 border-y bg-card">
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_1.3fr]">
            <div>
              <p className="eyebrow text-brand">District guide</p>
              <h2 className="my-5 font-legal text-4xl sm:text-5xl">Across Uttar Pradesh</h2>
              <p className="mb-5 text-muted-foreground">
                Select a district using the guide or the list below.
              </p>
              <select
                aria-label="Explore districts"
                value={district.name}
                onChange={(e) => setDistrict(UP_DISTRICTS.find((d) => d.name === e.target.value)!)}
                className="h-11 w-full max-w-sm rounded-lg border bg-background px-3"
              >
                {[...UP_DISTRICTS]
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((d) => (
                    <option key={d.name}>{d.name}</option>
                  ))}
              </select>
              <p className="mt-4 flex items-center gap-2 text-sm text-primary" aria-live="polite">
                <MapPin size={16} />
                {district.court || district.name}
              </p>
            </div>
            <figure>
              <svg viewBox="90 0 430 264" className="w-full" aria-label="Illustrative district guide">
                <UPMapSVG />
                {UP_DISTRICTS.map((d) => (
                  <g
                    key={d.name}
                    transform={`translate(${100 + d.x * 4.2},${10 + d.y * 2.5})`}
                    onMouseEnter={() => setDistrict(d)}
                    onClick={() => setDistrict(d)}
                    className="cursor-pointer"
                  >
                    <title>{d.name}</title>
                    <circle r="7" fill="transparent" />
                    <circle
                      r={district === d ? 6 : d.highlight ? 4 : 3}
                      fill={district === d ? "var(--brand)" : "var(--primary)"}
                    />
                    {d.highlight && (
                      <text x="9" y="-6" fontSize="9" fill="var(--foreground)">
                        {d.name.split(" ")[0]}
                      </text>
                    )}
                  </g>
                ))}
              </svg>
              <figcaption className="mt-2 text-center text-xs text-muted-foreground">
                Schematic view · District locations are approximate
              </figcaption>
            </figure>
          </div>
        </section>
        <section
          id="metrics"
          className="mx-auto grid max-w-7xl scroll-mt-20 items-center gap-8 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_1.15fr] lg:gap-20 lg:py-24"
        >
          <Gavel />
          <div>
            <p className="eyebrow mb-4 text-brand">Practice areas</p>
            <h2 className="font-legal text-4xl sm:text-5xl">Service matters</h2>
            <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
              Start with the employment issue, then bring the relevant orders, notices and replies into
              one case file.
            </p>
            <ul className="my-7 grid gap-x-5 text-sm sm:grid-cols-2">
              {MATTER_TYPES.map((m) => (
                <li key={m.value} className="flex items-center gap-3 border-b py-2.5">
                  <span className="size-1.5 rotate-45 bg-brand/70" />
                  {m.label}
                </li>
              ))}
            </ul>
            <Link href="/register" className={buttonVariants({ size: "lg" })}>
              Start drafting <ArrowRight />
            </Link>
          </div>
        </section>
      </main>
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t px-6 py-8 text-sm text-muted-foreground">
        <span>© {new Date().getFullYear()} LexDraft AI</span>
        <div className="md:hidden">
          <ThemeControl />
        </div>
        <ChatbotWidget />
      </footer>
    </>
  );
}
