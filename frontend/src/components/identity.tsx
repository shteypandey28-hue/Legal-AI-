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
export function Courthouse() {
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
    </svg>
  );
}
export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto grid min-h-dvh max-w-[1400px] items-center gap-7 px-4 pt-7 pb-20 lg:grid-cols-2 lg:gap-16 lg:px-16 lg:py-14">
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
