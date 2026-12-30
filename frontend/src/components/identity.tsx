import Link from "next/link";
import { Scale } from "lucide-react";
export function Brand() {
  return (
    <Link
      href="/"
      aria-label="LexDraft home"
      className="inline-flex shrink-0 items-center gap-2.5 text-xl font-semibold tracking-tight"
    >
      <span className="grid size-9 place-items-center rounded-[11px] bg-primary text-primary-foreground">
        <Scale size={21} />
      </span>
      <span>
        Lex<span className="text-brand">Draft</span>{" "}
        <span className="text-sm font-medium text-muted-foreground">AI</span>
      </span>
    </Link>
  );
}
// Original line drawing used on the public pages.
export function Courthouse({ populated = false }: { populated?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 640 440"
      className="w-full text-primary"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
    >
      <defs>
        <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 4 4 0" opacity=".45" strokeWidth=".75" />
        </pattern>
        <pattern id="courses" width="24" height="7" patternUnits="userSpaceOnUse">
          <path d="M0 0H24M12 0V7" opacity=".25" strokeWidth=".65" />
        </pattern>
        <g id="bay">
          <path d="M0 0H44V117H0Z" fill="url(#courses)" />
          <path d="M6 114V74a16 16 0 0 1 32 0v40M9 114V74a13 13 0 0 1 26 0v40Z" fill="url(#hatch)" />
          <path d="M12 114V75a10 10 0 0 1 20 0v39M10 75H34M22 62V114M12 85H32M12 98H32M9 44V22a13 13 0 0 1 26 0v22Z" />
          <path d="M12 43V22a10 10 0 0 1 20 0v21Z" fill="url(#hatch)" />
          <path d="M22 12V43M11 22H33M11 32H33M0 46H44M0 51H44M5 74H11M33 74H39" />
        </g>
        <g id="pillar" fill="var(--background)">
          <path d="M-11 0H11V5H8V10H6L8 122H11V128H-11V122H-8L-6 10H-8V5H-11Z" />
          <path d="M-9 5H9M-6 10H6M-8 119H8M-9 123H9M-3 12L-5 118M0 12V118M3 12L5 118" />
        </g>
        <g id="wing">
          <path d="M24 243H229V367H24Z" fill="var(--background)" />
          {[31, 75, 119, 163].map((x) => (
            <use key={x} href="#bay" x={x} y="249" />
          ))}
          <path d="M19 243H216M23 246H213M26 241V231H205M20 365H215M16 370H211M13 375H210" />
          {Array.from({ length: 28 }, (_, i) => (
            <path key={i} d={`M${30 + i * 6} 233v7`} />
          ))}
        </g>
      </defs>
      <g opacity=".25">
        <circle cx="320" cy="224" r="202" strokeDasharray="2 6" />
        <circle cx="320" cy="224" r="186" />
        <path
          d="M320 0V415M63 224H577M64 175H576M0 304H640M100 111H540M200 75V391M440 75V391"
          strokeWidth=".65"
        />
      </g>
      <circle cx="320" cy="224" r="166" fill="var(--primary)" opacity=".055" stroke="none" />
      <use href="#wing" />
      <use href="#wing" transform="translate(640 0) scale(-1 1)" />
      <g fill="var(--background)">
        <path d="M252 174V128C252 90 271 67 310 54V44H330V54C369 67 388 90 388 128V174Z" />
        <path d="M305 47H335L330 39H310ZM320 38V15M316 33L320 21 324 33Z" />
        <path d="M252 125C252 90 271 67 310 54H330C369 67 388 90 388 125Z" fill="url(#hatch)" />
        {[-1, -0.8, -0.56, -0.28, 0, 0.28, 0.56, 0.8, 1].map((n) => (
          <path key={n} d={`M${320 + n * 9} 54 Q${320 + n * 65} 76 ${320 + n * 68} 125`} />
        ))}
        <path d="M245 125H395V131H245ZM249 135H391V170H249Z" />
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={255 + i * 13.5} y="140" height="26" width="9" rx="4.5" fill="url(#hatch)" />
        ))}
        <path d="M194 216L320 153 446 216V235H194Z" />
        <path d="M199 215L320 158 441 215ZM214 210 320 165 426 210Z" fill="url(#hatch)" />
        <circle cx="320" cy="191" r="13" />
        <circle cx="320" cy="191" r="10" />
        <path d="M320 184V191L326 194M194 220H446M194 231H446" />
        <path d="M203 235H437V363H203Z" fill="var(--background)" />
        <path d="M203 235H437V363H203Z" fill="url(#hatch)" />
        {[256, 320, 384].map((x) => (
          <g key={x} transform={`translate(${x},0)`}>
            <path d="M-19 362V288a19 19 0 0 1 38 0V362Z" />
            <path d="M-15 362V288a15 15 0 0 1 30 0V362Z" fill="url(#hatch)" />
            <path d="M0 273V362M-16 289H16M-16 297H16M-16 345H16" />
          </g>
        ))}
        {[207, 229, 282, 302, 338, 358, 411, 433].map((x) => (
          <use key={x} href="#pillar" x={x} y="235" />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={192 - i * 6} y={363 + i * 4} width={256 + i * 12} height="4" />
        ))}
      </g>
      <path d="M0 383H640M42 388H598M147 395H493M200 402H440" />
      <path d="M275 415H365" stroke="var(--brand)" strokeWidth="2" />
      {populated && <Advocates />}
    </svg>
  );
}
export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto grid min-h-dvh max-w-[1400px] max-lg:content-center items-center gap-7 px-4 pt-7 pb-20 lg:grid-cols-2 lg:gap-16 lg:px-16 lg:py-14">
      <div className="mx-auto w-full max-w-lg max-lg:text-center">
        <Brand />
        <div className="hidden lg:block">
          <h1 className="mt-12 mb-2 font-legal text-5xl leading-[1.08] tracking-tight">
            A workspace for
            <br />
            <em className="text-primary">your legal practice.</em>
          </h1>
          <p className="mt-4 max-w-sm leading-relaxed text-muted-foreground">
            Bring your case files, legal research and drafting together in LexDraft.
          </p>
          <div className="mt-8">
            <Courthouse />
          </div>
        </div>
      </div>
      <div className="mx-auto w-full min-w-0 max-w-[470px]">{children}</div>
    </main>
  );
}

// Foreground figures use the same ink, paper and engraving as the courthouse.
function Advocates() {
  return (
    <g fill="var(--background)" strokeLinecap="round" strokeWidth="1.35">
      <path d="M67 411h61m9 0h54m276-4h96m-477 8h24m44 0h19m328-4h38" opacity=".55" />
      <path
        d="M74 411l17-6h37l-5 6zm64 0 12-6h30l7 6zm336-4 23-7h42l12 7z"
        fill="url(#hatch)"
        stroke="none"
      />
      {/* Two advocates consulting an open volume. */}
      <g transform="translate(99 305)">
        <path d="M-9 95v10H4q2-2-6-5v-6m6 0 1 11h13q1-2-7-5l-1-8" />
        <path d="M-10 48q-5 19-5 50l15 1 2-22 1 22 12-1-6-49z" />
        <path d="M-10 53-13 96h6l5-32 4 13 4 19h4L7 55z" fill="url(#hatch)" />
        <path d="M-4 11v9l10 6-1-11" />
        <circle cx="-10" cy="9" r="5" fill="currentColor" />
        <path d="M-6 11Q-8 1 1 1q7 0 7 7l2 4-2 .5q0 6-5 5l-5-3" />
        <path d="M-5 15Q-12 10-7 3q7-7 15 2L1 6l-3 5-2-1z" fill="currentColor" />
        <path d="M-6 6q3-4 8-3" stroke="var(--background)" strokeWidth=".7" fill="none" />
        <path d="M5 9h1m-8 2q-3-3-2 1l2 2" />
        <path d="M-4 17-13 22q-5 2-4 12l3 10-6 25 14 2 9-19 1 12 9-2-4-20 2-10-5-10z" />
        <path d="M-12 25q-6 1-3 15l3 5-6 22 10 1 7-24z" fill="url(#hatch)" />
        <path d="M-5 18l-2 7 5 1-3 3 10 14-4-20m3-3 4 6-2 9" />
        <path d="M-10 29-7 41l17 6-1 6q-23-2-24-7l-1-12" />
        <path d="M-12 43q8 4 18 6l-1 3-17-4z" fill="url(#hatch)" />
        <path d="M10 47l5 1 5-3 2 3-4 4-9 1z" />
        <g stroke="var(--brand)">
          <path d="M6 34q8 0 15 6 5-6 15-7l-4 12-11 5-11-5z" />
          <path d="M4 36l6 10 11 5 12-6 5-10-15 6-2 2-3-2z" />
          <path d="M21 43v7M8 39l4 6 7 3m5 0 7-4" fill="none" strokeWidth=".8" />
        </g>
      </g>
      <g transform="translate(155 298)">
        <path d="M-10 102l-2 5q-8 2-7 5H-5l2-9m11 0v9h14q0-2-7-5l-1-5" />
        <path d="M-11 55l-2 50 10 1L2 72l5 34 10-1-4-51z" />
        <path d="M-11 64l1 38h5l6-32 7 34h5L8 61z" fill="url(#hatch)" />
        <path d="M-5 87l-1 12m15-4 1 6M-4 16l-1 6 10 6 1-14" />
        <path d="M-8 6l-1 5-2 3 2 1q1 6 5 5l6-3 4-6 1-8z" />
        <path d="M-8 7q-5-4 2-6 11-3 14 4 2 5-3 12l-3-5-2-2-1-4z" fill="currentColor" />
        <path d="M-6 3q8-2 11 2" stroke="var(--background)" strokeWidth=".75" />
        <path d="M-9 10h6l-1 3h-4zm6 0 5 1q3-3 2 1l-2 2" />
        <path d="M-5 21-13 25l-4 13-8 1-1 7 10 1 5-3-4 24 13-1 3-8 3 10 15-2-5-28 1-9q-1-5-10-10z" />
        <path d="M-24 39l-5-2-9 4 1 2 7-1 1 3 5 1z" />
        <path d="M-6 21l3 21 8-23 3 6-5 3 2 3-8 11-6-12 2-4-2-1z" />
        <path d="M-11 44-13 65h6l4-20m9-5L3 57l3 10 11-2-4-19" fill="url(#hatch)" />
        <path d="M13 28q4 4 4 14l1 16-7 1-4-19 1-7M11 59l1 7q3 3 5-2v-6z" />
        <path d="M10 41l3 15h4l-2-12M-15 39l-1 5-6 1" fill="url(#hatch)" />
      </g>
      {/* A third advocate walking towards the entrance, carrying bound volumes. */}
      <g transform="translate(514 301)">
        <path d="M-16 95l-2 6q-9 1-8 4h15l2-8m27-6 4 5-4 7q2 3 11-7l-6-7" />
        <path d="M-9 54l-9 44 10 2L2 69l3 12 14 16 7-7-13-15-2-23z" />
        <path d="M-8 57l-7 40 5 1L2 68l5 12 13 14 3-3-13-15-3-18z" fill="url(#hatch)" />
        <path d="M-6 12v9l9 4 2-12" />
        <path d="M-9 6v4l-2 4 2 1q0 6 6 4l7-5V4z" />
        <path d="M-9 6q1-8 11-5 8 2 6 11l-4 6-4-6-3-6z" fill="currentColor" />
        <path d="M-6 4q7-3 11 2" stroke="var(--background)" strokeWidth=".8" />
        <path d="M-8 10h1m6 1q3-4 3 1l-2 2" />
        <path d="M-6 20l-8 7-2 14 3 7-4 14 13-1 3-6 3 8 19-4-6-18-1-12q0-5-10-10z" />
        <path d="M-5 21l-2 17 11-19 2 6-5 2 1 3-9 8-3-10z" />
        <path d="M-12 49l-3 11 9-1 4-10m5-1 1 13 14-3-5-16" fill="url(#hatch)" />
        <g transform="rotate(-9 -12 41)" stroke="var(--brand)">
          {[-1, 0, 1].map((i) => (
            <g key={i} transform={`translate(${i === 0 ? -3 : 0} ${39 + i * 6})`}>
              <rect x="-27" width="27" height="6" rx="1.5" />
              <path d="M-24 1v4m17-4v4m-14-2h10" strokeWidth=".9" />
            </g>
          ))}
        </g>
        <path d="M5 30 3 42l-16 5 1 7 21-4q5-2 4-19M-13 48l-5 1-4-1q0 5 10 6z" />
        <path d="M10 38 8 47l-17 4v2l19-4z" fill="url(#hatch)" />
      </g>
    </g>
  );
}
