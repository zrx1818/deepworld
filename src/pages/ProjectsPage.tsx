import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { motion } from "motion/react";
import { Search } from "lucide-react";
import { api } from "../api/client";
import type { AreasContent, CtaContent, HeroContent, Paginated } from "../api/types";
import { EventsCarousel } from "../components/live/EventsCarousel";
import { CategoryTabs, FeaturedProject, ProjectGrid, pct, type ProjectItem } from "../components/projects/Showcase";
import { CtaBanner, LoadState, PageHero, container } from "../components/site/blocks";
import { ListHeading } from "../components/projects/ListHeading";
import { RotatingWords } from "../components/type/Kinetic";
import { categoryImage, projects as sampleProjects } from "../data/projects";
import { usePage } from "../hooks/usePage";
import { useLang } from "../i18n/LangProvider";

interface CatalogContent {
  items?: AreasContent["items"];
  per_page?: number;
}

const num = (v: unknown) => (typeof v === "number" ? v : Number(v) || 0);
const str = (v: unknown) => (typeof v === "string" ? v : "");

// Read defensively: the API names are short_description, goal_amount and
// raised_amount, and the older spellings are kept as fallbacks.
function toProject(raw: unknown): ProjectItem | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const slug = str(r.slug);
  if (!slug) return null;
  const cat = r.category;
  return {
    slug,
    title: str(r.title ?? r.name),
    summary: str(r.short_description ?? r.summary ?? r.description),
    image: typeof r.image === "string" ? r.image : null,
    category: typeof cat === "string" ? cat : cat && typeof cat === "object" ? str((cat as Record<string, unknown>).slug) : "",
    goal: num(r.goal_amount ?? r.goal ?? r.target_amount ?? r.target),
    raised: num(r.raised_amount ?? r.raised ?? r.collected),
    urgent: Boolean(r.is_urgent ?? r.urgent),
  };
}

// Shown in Arabic after the real projects while the live API has only a few. The
// illustrations were generated in Canva and live in public/images; every entry is
// labelled as a sample.
const samples: ProjectItem[] = sampleProjects.map((p) => ({
  slug: `sample-${p.id}`,
  title: p.title,
  summary: p.summary,
  image: categoryImage(p.category),
  category: p.category,
  goal: p.goal,
  raised: p.raised,
  urgent: false,
  sample: true,
}));

type Sort = "recommended" | "newest" | "progress" | "needed";
const sorts: Sort[] = ["recommended", "newest", "progress", "needed"];

export function ProjectsPage() {
  const { t, plural, lang } = useLang();
  const { section, loading, error } = usePage("projects");
  const [params] = useSearchParams();
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [sort, setSort] = useState<Sort>("recommended");
  const [items, setItems] = useState<ProjectItem[]>([]);
  const [listLoading, setListLoading] = useState(true);

  const hero = section<HeroContent>("hero");
  const catalog = section<CatalogContent>("catalog");
  const cta = section<CtaContent>("cta");
  const perPage = catalog?.per_page ?? 8;

  useEffect(() => setQuery(params.get("q") ?? ""), [params]);

  useEffect(() => {
    const controller = new AbortController();
    setListLoading(true);
    api<Paginated<unknown>>(`/projects?per_page=${perPage}`, lang, controller.signal)
      .then((r) => setItems(r.data.map(toProject).filter((p): p is ProjectItem => p !== null)))
      .catch(() => setItems([]))
      .finally(() => setListLoading(false));
    return () => controller.abort();
  }, [lang, perPage]);

  const showingSamples = !listLoading && items.length < samples.length && lang === "ar";

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pick = (source: ProjectItem[]) => {
      const list = source
        .filter((p) => category === "all" || p.category === category)
        .filter((p) => !q || p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q));
      if (sort === "progress") list.sort((a, b) => pct(b) - pct(a));
      if (sort === "needed") list.sort((a, b) => b.goal - b.raised - (a.goal - a.raised));
      return list;
    };
    // Real projects always come first; samples are sorted among themselves.
    return [...pick(items), ...(showingSamples ? pick(samples) : [])];
  }, [items, showingSamples, category, query, sort]);

  const filtering = category !== "all" || query.trim() !== "";
  const areas = catalog?.items ?? [];
  const tabs = [{ slug: "all", name: t("projects.all") }, ...areas];
  const nameOf = (slug: string) => areas.find((a) => a.slug === slug)?.name ?? "";
  const [first, ...rest] = visible;
  const field = "h-12 w-full bg-transparent text-base outline-none";
  const underline = "absolute inset-x-0 bottom-0 h-0.5 origin-center scale-x-0 bg-brand transition-transform duration-500 group-focus-within:scale-x-100";

  return (
    <>
      <PageHero hero={hero} crumb={hero?.title ?? ""} />
      <LoadState loading={loading} error={error}>
        <RotatingWords lead={cta?.title ?? ""} />
        <section id="catalog" className="scroll-mt-24 overflow-x-clip py-14 sm:py-20">
          <ListHeading title={t("projects.list_title")} words={areas.map((a) => a.name)} count={visible.length} />
          <div className={container}>
          <CategoryTabs tabs={tabs} active={category} onChange={setCategory} />

          <motion.div
            className="mt-6 flex flex-wrap items-center gap-6"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.25 }}
          >
            <label className="group relative block w-full border-b border-heading/30 sm:w-80 sm:transition-[width] sm:duration-500 sm:focus-within:w-[26rem]">
              <span className="sr-only">{t("common.search")}</span>
              <Search className="pointer-events-none absolute end-0 top-1/2 h-5 w-5 -translate-y-1/2 text-heading transition duration-500 group-focus-within:rotate-90 group-focus-within:text-brand" aria-hidden />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("projects.search_placeholder")} className={`${field} pe-8`} />
              <span aria-hidden className={underline} />
            </label>
            <label className="flex items-center gap-2 text-sm text-ink">
              {t("projects.sort_label")}
              <span className="group relative border-b border-heading/30">
                <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={`${field} font-semibold text-heading`}>
                  {sorts.map((s) => (
                    <option key={s} value={s}>
                      {t(`projects.sort.${s}`)}
                    </option>
                  ))}
                </select>
                <span aria-hidden className={underline} />
              </span>
            </label>
            <motion.p key={`${visible.length}-${showingSamples}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="text-sm text-ink sm:ms-auto" aria-live="polite">
              {!showingSamples
                ? plural("projects.count", visible.length)
                : items.length === 0
                  ? "لا توجد مشاريع حقيقية بعد، المعروض نماذج تجريبية"
                  : "المشاريع المعلَّمة «نموذج تجريبي» ليست حقيقية"}
            </motion.p>
          </motion.div>

          <div className="mt-24 sm:mt-32">
            {listLoading ? (
              <p className="py-16 text-center">{t("common.loading")}</p>
            ) : first ? (
              <>
                <FeaturedProject p={first} category={nameOf(first.category)} />
                {rest.length > 0 && <ProjectGrid items={rest} nameOf={nameOf} />}
              </>
            ) : (
              <motion.div key={category + query} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} className="border-y border-line py-24 text-center">
                <p className="font-display text-4xl font-bold text-heading">{filtering ? t("projects.no_results") : t("projects.empty")}</p>
                {filtering && <p className="mt-3 text-ink">{t("projects.no_results_hint")}</p>}
              </motion.div>
            )}
          </div>
          </div>
        </section>
        <EventsCarousel />
        <CtaBanner cta={cta} />
      </LoadState>
    </>
  );
}
