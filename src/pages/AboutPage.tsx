import { Link } from "react-router";
import { Counter } from "../components/motion/Counter";
import { ScrubText } from "../components/fx/Text";
import { PinnedStatement } from "../components/type/Kinetic";
import { EventsCarousel } from "../components/live/EventsCarousel";
import { RevealImage } from "../components/motion/RevealImage";
import { img } from "../api/client";
import type { AreasContent, CtaContent, HeroContent, IntroContent, PillarItem, StatsContent } from "../api/types";
import { CtaBanner, Kicker, LoadState, PageHero, Reveal, SectionHeading, btnOutline, btnPrimary, container } from "../components/site/blocks";
import { usePage } from "../hooks/usePage";
import { useLang } from "../i18n/LangProvider";

interface StoryContent {
  badge?: string;
  title?: string;
  text?: string;
  image?: string | null;
  image_srcset?: string | null;
  button_label?: string;
  button_url?: string;
}

export function AboutPage() {
  const { href, settings } = useLang();
  const { section, loading, error } = usePage("about");
  const hero = section<HeroContent>("hero");
  const intro = section<IntroContent>("intro");
  const pillars = section<{ items?: PillarItem[] }>("pillars")?.items ?? [];
  const story = section<StoryContent>("story");
  const stats = section<StatsContent>("stats")?.items ?? [];
  const areas = section<AreasContent>("areas");
  const cta = section<CtaContent>("cta");

  return (
    <>
      <PageHero hero={hero} crumb={hero?.title ?? ""} />
      <LoadState loading={loading} error={error}>
        <PinnedStatement text={settings.footer_about} />
        {intro && (
          <section className={`${container} grid gap-12 py-24 sm:py-32 lg:grid-cols-12`}>
            <Reveal className="lg:col-span-5 lg:pt-10">
              {intro.badge && <Kicker>{intro.badge}</Kicker>}
              <h2 className="mt-5 font-display text-5xl font-bold leading-[1.3] text-heading sm:text-6xl">{intro.title}</h2>
              {intro.subtitle && <p className="mt-5 text-xl leading-9 text-heading">{intro.subtitle}</p>}
              {intro.text && <ScrubText text={intro.text} className="mt-6 text-xl leading-10 text-heading" />}
              {intro.button_label && (
                <Link to={href(intro.button_url ?? "/projects")} className={`${btnPrimary} mt-10`}>{intro.button_label}</Link>
              )}
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-6 lg:col-start-7">
              <figure>
                {intro.image && (
                  <RevealImage className="aspect-[4/5] w-full">
                    <img src={img(intro.image)} sizes="(min-width: 1024px) 50vw, 100vw" alt="" className="h-full w-full object-cover" />
                  </RevealImage>
                )}
                {intro.quote_title && (
                  <figcaption className="mt-6 border-s-4 border-brand ps-6">
                    <p className="font-display text-4xl font-bold leading-[1.4] text-heading">{intro.quote_title.replace(/\n/g, " ")}</p>
                    <p className="mt-1 text-lg">{intro.quote_text}</p>
                  </figcaption>
                )}
              </figure>
            </Reveal>
          </section>
        )}

        {pillars.length > 0 && (
          <section className={`${container} pb-24 sm:pb-32`}>
            <div className="grid gap-12 md:grid-cols-3">
              {pillars.map((p, i) => (
                <Reveal key={p.title} delay={i * 0.1} className="border-t-2 border-heading pt-6">
                  <h3 className="font-display text-4xl font-bold text-heading">{p.title}</h3>
                  <p className="mt-4 text-lg leading-9">{p.text}</p>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {story && (
          <section className="grid bg-surface lg:grid-cols-2">
            {story.image && <img src={img(story.image)} sizes="50vw" alt="" loading="lazy" className="h-full min-h-[420px] w-full object-cover" />}
            <div className="flex items-center px-6 py-20 sm:px-16">
              <Reveal>
                {story.badge && <Kicker>{story.badge}</Kicker>}
                <h2 className="mt-5 font-display text-5xl font-bold leading-[1.3] text-heading">{story.title}</h2>
                <ScrubText text={story.text} className="mt-6 max-w-xl text-xl leading-10 text-heading" />
                {story.button_label && <Link to={href(story.button_url ?? "/about")} className={`${btnOutline} mt-10`}>{story.button_label}</Link>}
              </Reveal>
            </div>
          </section>
        )}

        {stats.length > 0 && (
          <section className="bg-heading text-white">
            <ul className={`${container} grid grid-cols-2 gap-y-12 py-20 lg:grid-cols-4`}>
              {stats.map((s) => (
                <li key={s.label} className="border-s border-white/20 ps-6">
                  <p className="font-display text-6xl font-bold leading-none sm:text-7xl" dir="ltr"><Counter value={s.value} /></p>
                  <p className="mt-3 text-lg">{s.label}</p>
                  {s.note && <p className="text-sm text-white/60">{s.note}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {areas && (areas.items?.length ?? 0) > 0 && (
          <section className={`${container} py-24 sm:py-32`}>
            <SectionHeading kicker={areas.badge} title={areas.title} subtitle={areas.subtitle} />
            <ul className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-5">
              {areas.items?.slice(0, areas.limit ?? 5).map((a, i) => (
                <li key={a.slug}>
                  <Reveal delay={i * 0.07}>
                    <RevealImage className="aspect-[3/4] bg-heading">
                      {a.image && <img src={img(a.image)} alt="" className="h-full w-full object-cover transition duration-700 hover:scale-105" />}
                    </RevealImage>
                    <h3 className="mt-4 font-display text-3xl font-bold text-heading">{a.name}</h3>
                    <p className="mt-2 text-base leading-7">{a.description}</p>
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>
        )}

        <EventsCarousel />
        <CtaBanner cta={cta} />
      </LoadState>
    </>
  );
}
