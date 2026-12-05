import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check } from "@phosphor-icons/react/dist/ssr";
import { JsonLd } from "@/components/json-ld";
import { ContactBadge } from "@/components/site/contact-badge";
import { Finale } from "@/components/site/finale";
import { Header } from "@/components/site/header";
import { PageObservers } from "@/components/site/page-observers";
import { SplitText } from "@/components/site/split-text";
import { CASE_PROJECTS, coverOf, type Specialty } from "@/content/projects";
import { SERVICES } from "@/content/services";
import { SITE_URL } from "@/content/site";

/*
  Página de un proyecto (/trabajos/<slug>). Solo existe para los proyectos con lo que se hizo
  confirmado (highlights en content/projects); el resto sigue enlazando al sitio del cliente.
  Muestra solo hechos ya publicados: qué es, el rubro, lo que se hizo y el servicio al que
  pertenece, con enlace al sitio publicado si lo hay.
*/

export function generateStaticParams() {
  return CASE_PROJECTS.map((p) => ({ slug: p.slug }));
}

const SERVICE_OF: Record<Specialty, string> = {
  "Desarrollo web": "desarrollo-web",
  "Software a medida": "software-a-medida",
  "Agentes de IA": "agentes-de-ia",
  "Hardware e IoT": "hardware-iot",
  Marketing: "marketing-digital",
  SEO: "desarrollo-web",
};

const bySlug = (slug: string) => CASE_PROJECTS.find((p) => p.slug === slug);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = bySlug(slug);
  if (!project) return {};
  const title = `${project.name} · ${project.kind} | SEN Software`;
  const url = `/trabajos/${project.slug}`;
  return {
    title: { absolute: title },
    description: project.summary,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: project.summary,
      url,
      type: "article",
      locale: "es_AR",
      siteName: "SEN Software",
      images: [coverOf(project)],
    },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = bySlug(slug);
  if (!project) notFound();

  const serviceSlugs = [...new Set(project.specialties.map((s) => SERVICE_OF[s]))];
  const services = SERVICES.filter((s) => serviceSlugs.includes(s.slug));
  const others = CASE_PROJECTS.filter((p) => p.slug !== project.slug);

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Trabajos", item: `${SITE_URL}/#trabajos` },
      { "@type": "ListItem", position: 3, name: project.name, item: `${SITE_URL}/trabajos/${project.slug}` },
    ],
  };

  return (
    <>
      <Header base="/" />
      <ContactBadge />
      <main id="main" className="relative z-10 w-full max-w-full flex-1">
        <section className="bg-paper px-5 pb-16 pt-32 md:px-[5.8vw] md:pb-[6vw] md:pt-[11vw]">
          <nav aria-label="Ruta" className="hero-fade text-[13px] text-ink-muted">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="underline-offset-4 hover:underline">
                  Inicio
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/#trabajos" className="underline-offset-4 hover:underline">
                  Trabajos
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-ink">
                {project.name}
              </li>
            </ol>
          </nav>
          <p className="hero-fade mt-8 text-[12.5px] uppercase text-ink">
            {project.kind} · {project.sector}
          </p>
          <h1 className="mt-3 max-w-[18ch] text-[clamp(2.6rem,7vw,6.6rem)] font-medium leading-[0.98] tracking-[-0.04em] text-balance text-ink">
            <SplitText text={project.name} />
          </h1>
          <p className="hero-fade mt-8 max-w-[52ch] text-[clamp(1.15rem,1.7vw,1.5rem)] leading-[1.45] text-ink-muted [--d:200ms]">
            {project.summary}
          </p>
          {project.url && (
            <div className="hero-fade mt-9 flex flex-wrap gap-3 [--d:320ms]">
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer"
                className="pill inline-flex h-14 items-center gap-3 rounded-full bg-ink px-8 text-[16px] font-medium text-white"
              >
                Ver el sitio publicado
                <ArrowUpRight size={17} weight="bold" aria-hidden="true" />
                <span className="sr-only"> (se abre en otra pestaña)</span>
              </a>
            </div>
          )}
          <div className="cover relative mt-12 aspect-[16/10] max-w-[1100px] overflow-hidden rounded-3xl bg-mist">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverOf(project)}
              alt={`${project.name}: ${project.kind.toLowerCase()} desarrollado por SEN Software`}
              decoding="async"
              width={1600}
              height={900}
              className="cover-img size-full object-cover"
            />
          </div>
        </section>

        <section aria-labelledby="que-hicimos" className="bg-mist px-5 py-20 md:px-[5.8vw] md:py-[7vw]">
          <div className="grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-[7vw]">
            <div>
              <h2
                id="que-hicimos"
                className="text-[clamp(1.9rem,3.6vw,3.2rem)] font-medium leading-[1.05] tracking-[-0.035em] text-ink"
              >
                Qué hicimos
              </h2>
              <ul className="mt-8 grid gap-4 text-[19px] text-ink">
                {project.highlights?.map((h) => (
                  <li key={h} className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-blue-500 text-white">
                      <Check size={14} weight="bold" aria-hidden="true" />
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
            </div>
            {services.length > 0 && (
              <div className="self-start rounded-[2rem] bg-night p-8 text-white md:p-10">
                <h2 className="text-[13px] font-semibold uppercase tracking-[0.18em] text-white/60">Servicio</h2>
                <ul className="mt-6 grid gap-4 text-[19px]">
                  {services.map((s) => (
                    <li key={s.slug}>
                      <Link href={`/servicios/${s.slug}`} className="inline-flex items-center gap-3 underline-offset-4 hover:underline">
                        {s.title}
                        <ArrowRight size={16} weight="bold" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {others.length > 0 && (
          <section aria-labelledby="otros" className="bg-paper px-5 py-16 md:px-[5.8vw] md:py-[5vw]">
            <h2 id="otros" className="text-[13px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              Otros trabajos
            </h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {others.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/trabajos/${p.slug}`}
                    className="pill inline-flex h-12 items-center rounded-full bg-white px-6 text-[15px] text-ink shadow-[0_0_0_1px_rgb(var(--fg-rgb)/0.08)] [--pill-fill:var(--ink)]"
                  >
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <Finale base="/" />
      </main>
      <JsonLd data={breadcrumb} />
      <PageObservers />
    </>
  );
}
