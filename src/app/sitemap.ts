import type { MetadataRoute } from "next";
import { CASE_PROJECTS } from "@/content/projects";
import { SERVICES } from "@/content/services";
import { SITE_URL } from "@/content/site";

/* La página principal, una página por servicio y una por proyecto con página propia */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    ...SERVICES.map((s) => ({
      url: `${SITE_URL}/servicios/${s.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...CASE_PROJECTS.map((p) => ({
      url: `${SITE_URL}/trabajos/${p.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
