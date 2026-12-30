"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "./ui/button";

export function Gavel() {
  const arm = useRef<SVGGElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const el = arm.current;
    if (!el || paused || !el.animate) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animation: Animation | undefined;
    let visible = false;
    function sync() {
      if (!visible || document.hidden || motion.matches) {
        animation?.cancel();
        animation = undefined;
        return;
      }
      if (!animation)
        animation = el!.animate(
          [
            { transform: "rotate(13deg)", offset: 0, easing: "ease-out" },
            { transform: "rotate(21deg)", offset: 0.125, easing: "cubic-bezier(.5,0,1,.65)" },
            { transform: "rotate(0deg)", offset: 0.215, easing: "ease-out" },
            { transform: "rotate(3deg)", offset: 0.245, easing: "ease-in" },
            { transform: "rotate(0deg)", offset: 0.275, easing: "ease-in-out" },
            { transform: "rotate(13deg)", offset: 0.38 },
            { transform: "rotate(13deg)", offset: 1 },
          ],
          { duration: 4000, iterations: Infinity },
        );
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.45;
        sync();
      },
      { threshold: 0.45 },
    );
    observer.observe(el);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      animation?.cancel();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, [paused]);
  const label = paused ? "Resume gavel animation" : "Pause gavel animation";
  return (
    <figure className="relative mx-auto w-full max-w-lg">
      <svg
        viewBox="0 -55 500 415"
        className="w-full text-primary"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      >
        <defs>
          <pattern
            id="gavel-grain"
            width="4"
            height="4"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(32)"
          >
            <path d="M0 0V4" opacity=".6" />
          </pattern>
          <linearGradient id="walnut">
            <stop stopColor="currentColor" stopOpacity=".36" />
            <stop offset=".28" stopColor="currentColor" stopOpacity=".04" />
            <stop offset=".68" stopColor="currentColor" stopOpacity=".2" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".55" />
          </linearGradient>
          <g id="gavel-end">
            <path
              d="M93 181Q84 181 84 189V203Q84 209 94 209H176Q186 209 186 203V189Q186 181 177 181Z"
              fill="url(#walnut)"
            />
            <path d="M85 186H185M85 204H185M91 209Q101 217 100 222H170Q169 217 179 209M96 222H174V227H96Z" />
            <path d="M90 187H113V203H90ZM146 187H182V203H146Z" fill="url(#gavel-grain)" stroke="none" />
            <path d="M100 213H170M98 219H172" />
          </g>
        </defs>
        <circle cx="237" cy="173" r="154" fill="var(--accent)" opacity=".45" stroke="none" />
        <g opacity=".26" strokeWidth=".9">
          <circle cx="237" cy="173" r="153" />
          <circle cx="237" cy="173" r="167" strokeDasharray="2 5" />
          <path d="M11 247H485M14 319H441M135 12V347M237 12V347M67 172H414M18 92H356" />
          <path d="M115 249A318 318 0 0 1 181 55" strokeDasharray="4 4" />
        </g>
        <ellipse cx="162" cy="324" rx="126" ry="9" fill="url(#gavel-grain)" stroke="none" />
        <g fill="var(--background)">
          <path d="M40 308Q40 301 56 298L61 278H209L214 298Q230 301 230 308V318H40Z" />
          <rect x="48" y="270" width="174" height="13" rx="6" />
        </g>
        <path
          d="M44 305H226M57 298H213M61 294H209M41 309H229V314H41ZM51 274H219M69 283H202V293H69Z"
          fill="url(#gavel-grain)"
        />
        <g ref={arm} style={{ transformOrigin: "441px 183px", transform: "rotate(13deg)" }}>
          <g transform="translate(0 -42)">
            <path
              d="M170 213Q218 224 309 211Q365 205 420 211Q429 213 431 207H445Q464 225 445 243H431Q429 237 420 239Q365 245 309 239Q218 226 170 237Z"
              fill="var(--background)"
            />
            <path d="M179 218Q231 227 320 214L420 214M181 233Q237 223 334 236L418 236M430 209V241M439 207V243M445 210V240M203 218V232M208 218V232" />
            <path
              d="M266 230Q377 224 429 227L426 238Q364 247 266 230"
              fill="url(#gavel-grain)"
              stroke="none"
            />
            <g transform="translate(0 -43)" fill="var(--background)">
              <use href="#gavel-end" transform="translate(0 536) scale(1 -1)" />
              <use href="#gavel-end" transform="translate(0 0)" />
              <rect x="91" y="226" width="88" height="84" rx="9" />
              <rect x="91" y="226" width="88" height="84" rx="9" fill="url(#walnut)" />
              <path d="M93 235H177M93 301H177M95 243H175V292H95Z" fill="url(#gavel-grain)" />
              <rect x="87" y="248" width="96" height="39" rx="3" stroke="var(--brand)" />
              <path
                stroke="var(--brand)"
                d="M88 253H182M88 282H182M135 257L146 267 135 278 124 267ZM99 267H118M152 267H171"
              />
            </g>
          </g>
        </g>
      </svg>
      <Button
        variant="ghost"
        size="icon"
        aria-label={label}
        title={label}
        onClick={() => setPaused(!paused)}
        className="absolute right-0 bottom-0 text-muted-foreground motion-reduce:hidden"
      >
        {paused ? <Play /> : <Pause />}
      </Button>
    </figure>
  );
}
