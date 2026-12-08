import { useRef, type ReactNode } from "react";
import { Link } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { img } from "../../api/client";
import type { CtaContent, HeroContent } from "../../api/types";
import { useLang } from "../../i18n/LangProvider";
import { useDonate } from "./Layout";
import { Magnetic } from "../fx/Effects";
import { SplitHeading } from "../fx/Text";
import { LiveTicker } from "../live/LiveTicker";
import { KineticBands } from "../type/Kinetic";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export const container = "mx-auto w-full max-w-[1320px] px-5 sm:px-8";

const btnBase =
  "inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-sm px-7 text-base font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
export const btnPrimary = `${btnBase} bg-brand text-white hover:bg-brand-hover`;
export const btnOutline = `${btnBase} border border-heading text-heading hover:bg-heading hover:text-white`;
export const btnLight = `${btnBase} bg-white text-heading hover:bg-brand-soft`;

/** Gentle scroll reveal; renders plainly when the visitor prefers reduced motion. */
export function Reveal({ children, className, delay = 0, immediate }: { children: ReactNode; className?: string; delay?: number; immediate?: boolean }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  const shown = { opacity: 1, y: 0 };
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      animate={immediate ? shown : undefined}
      whileInView={immediate ? undefined : shown}
      viewport={{ once: true }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Kicker({ children, light }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={`flex items-center gap-3 text-sm font-semibold ${light ? "text-white/85" : "text-brand"}`}>
      <span className={`h-px w-10 ${light ? "bg-white/60" : "bg-brand"}`} aria-hidden />
      {children}
    </p>
  );
}

export function Breadcrumb({ current }: { current: string }) {
  const { t, href, dir } = useLang();
  const Sep = dir === "rtl" ? ChevronLeft : ChevronRight;
  return (
    <nav aria-label={t("common.breadcrumb")} className="flex items-center gap-2 text-sm text-white/75">
      <Link to={href("/projects")} className="hover:text-white">
        {t("nav.home")}
      </Link>
      <Sep className="h-4 w-4" aria-hidden />
      <span aria-current="page" className="text-white">
        {current}
      </span>
    </nav>
  );
}

/** Full-bleed photograph with an oversized headline set at its foot. */
export function PageHero({ hero, crumb }: { hero: HeroContent | undefined; crumb: string }) {
  const root = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  // GSAP: the headline rises word by word, and the photo drifts slower than the page.
  useGSAP(
    () => {
      if (reduce || !hero) return;
      gsap.from(".hero-word", { yPercent: 115, duration: 1, ease: "power4.out", stagger: 0.07, delay: 0.1 });
      // Settle in, then keep breathing (slow Ken Burns), and lean with the pointer.
      gsap
        .timeline()
        // Zoom stays small: the art is composed edge to edge, a deep zoom cuts it.
        .fromTo(".hero-photo", { scale: 1.12 }, { scale: 1.02, duration: 1.8, ease: "power3.out" })
        .to(".hero-photo", { scale: 1.05, duration: 14, ease: "sine.inOut", yoyo: true, repeat: -1 });
      const el = root.current;
      if (el) {
        const moveX = gsap.quickTo(".hero-photo", "x", { duration: 0.9, ease: "power3" });
        const moveY = gsap.quickTo(".hero-photo", "y", { duration: 0.9, ease: "power3" });
        const onMove = (e: PointerEvent) => {
          moveX((e.clientX / window.innerWidth - 0.5) * -28);
          moveY((e.clientY / window.innerHeight - 0.5) * -18);
        };
        el.addEventListener("pointermove", onMove);
        return () => el.removeEventListener("pointermove", onMove);
      }
      gsap.to(".hero-drift", {
        yPercent: 18,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
    },
    { scope: root, dependencies: [reduce, hero?.title], revertOnUpdate: true },
  );

  if (!hero) return <div className="h-[70vh] bg-heading" />;
  const pos = hero.image_focus === "left" ? "25% top" : hero.image_focus === "right" ? "70% top" : "center top";
  const quote = [hero.quote_title, hero.quote_text].filter(Boolean).join(" ").replace(/\n/g, " ");
  return (
    <>
    <section ref={root} className="relative isolate flex min-h-[560px] items-end overflow-hidden bg-heading lg:min-h-[min(calc(100vh-8.25rem),56.25vw)]">
      {hero.image && (
        <div className="hero-drift absolute inset-0 -z-20">
          <img
            src={img(hero.image)}
            sizes="100vw"
            alt=""
            className="hero-photo h-full w-full object-cover"
            style={{ objectPosition: pos }}
          />
        </div>
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-footer via-footer/55 via-45% to-footer/5" />
      <div className={`${container} pb-12 pt-40 sm:pb-16`}>
        <Reveal immediate>
          <Breadcrumb current={crumb} />
          <h1 aria-label={hero.title} className="mt-3 max-w-5xl font-display text-5xl font-bold leading-[1.25] text-white sm:text-7xl lg:text-[96px]">
            {(hero.title ?? "").split(" ").map((word, i) => (
              <span key={`${word}-${i}`} aria-hidden>
                <span className="-mx-[0.06em] -my-[0.22em] inline-block overflow-hidden px-[0.06em] py-[0.3em] align-bottom">
                  <span className="hero-word inline-block">{word}</span>
                </span>{" "}
              </span>
            ))}
          </h1>
        </Reveal>
        <Reveal immediate delay={0.12} className="mt-8 grid gap-6 border-t border-white/25 pt-6 lg:grid-cols-12">
          <p className="text-lg leading-8 text-white sm:text-xl sm:leading-9 lg:col-span-7">{hero.subtitle}</p>
          <div className="lg:col-span-4 lg:col-start-9">
            {hero.text && <p className="text-base leading-7 text-white/75">{hero.text}</p>}
            {quote && <p className="mt-4 font-display text-2xl text-white">«{quote}»</p>}
          </div>
        </Reveal>
      </div>
    </section>
    <LiveTicker />
    </>
  );
}

/** Closing full-width band over a photograph. */
export function CtaBanner({ cta }: { cta: CtaContent | undefined }) {
  const { href, t } = useLang();
  const { open } = useDonate();
  const root = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  // GSAP ScrollTrigger: parallax on the photograph behind the closing band.
  useGSAP(
    () => {
      if (reduce || !cta?.image) return;
      gsap.fromTo(
        ".cta-photo",
        { yPercent: -14 },
        { yPercent: 14, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
      );
    },
    { scope: root, dependencies: [reduce, cta?.image], revertOnUpdate: true },
  );

  if (!cta) return null;
  const isDonate = !cta.button_url || cta.button_url.includes("donate");
  return (
    <>
    <KineticBands />
    <section ref={root} className="relative isolate overflow-hidden bg-heading">
      {cta.image && (
        <img src={img(cta.image)} sizes="100vw" alt="" loading="lazy" className="cta-photo absolute inset-x-0 -inset-y-[16%] -z-20 h-[132%] w-full object-cover" />
      )}
      <div className="absolute inset-0 -z-10 bg-footer/70" />
      <div className={`${container} py-28 text-center sm:py-40`}>
        <Reveal>
          <h2 className="mx-auto max-w-4xl font-display text-5xl font-bold leading-[1.25] text-white sm:text-7xl">{cta.title}</h2>
          {cta.subtitle && <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-white/85">{cta.subtitle}</p>}
          <div className="mt-10">
            <Magnetic>
              {isDonate ? (
                <button type="button" onClick={() => open()} className={btnLight}>
                  {cta.button_label || t("common.donate_now")}
                </button>
              ) : (
                <Link to={href(cta.button_url ?? "/")} className={btnLight}>
                  {cta.button_label}
                </Link>
              )}
            </Magnetic>
          </div>
        </Reveal>
      </div>
    </section>
    </>
  );
}

export function SectionHeading({ kicker, title, subtitle }: { kicker?: string; title?: string; subtitle?: string }) {
  return (
    <Reveal>
      {kicker && <Kicker>{kicker}</Kicker>}
      <div className="mt-3 grid items-end gap-4 lg:grid-cols-12">
        <SplitHeading text={title} className="font-display text-4xl font-bold leading-[1.3] text-heading sm:text-6xl lg:col-span-7" />
        {subtitle && <p className="text-lg leading-8 text-ink lg:col-span-4 lg:col-start-9">{subtitle}</p>}
      </div>
    </Reveal>
  );
}

export function LoadState({ loading, error, children }: { loading: boolean; error: string | null; children: ReactNode }) {
  const { t } = useLang();
  if (error) return <p className={`${container} py-24 text-center text-red-700`}>{t("common.load_error")}</p>;
  if (loading) return <p className={`${container} py-24 text-center text-ink/70`}>{t("common.loading")}</p>;
  return <>{children}</>;
}
