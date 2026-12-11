import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { services } from "@/content/services";
import { industries } from "@/content/industries";
import { articles } from "@/content/articles";
import { longGuides } from "@/content/guides";
import { jobs } from "@/content/careers";

// Public, indexable pages only. API routes, previews, and internal pages
// are intentionally excluded.
export default function sitemap(): MetadataRoute.Sitemap {
  // Stable review date for pages without their own modification date. Bump
  // this when marketing/service/industry content is materially revised —
  // don't let it move on every build (that sends false freshness signals).
  const lastModified = new Date("2026-07-28");

  const staticPages = [
    { path: "", priority: 1.0 },
    { path: "/managed-security-services", priority: 0.9 },
    { path: "/services", priority: 0.9 },
    { path: "/industries", priority: 0.8 },
    { path: "/about", priority: 0.7 },
    { path: "/about/leadership", priority: 0.6 },
    { path: "/about/certifications", priority: 0.6 },
    { path: "/trust", priority: 0.8 },
    { path: "/trust/responsible-disclosure", priority: 0.3 },
    { path: "/resources", priority: 0.8 },
    { path: "/resources/threat-intel", priority: 0.8 },
    { path: "/resources/tools", priority: 0.7 },
    { path: "/resources/guides", priority: 0.6 },
    { path: "/resources/checklists", priority: 0.6 },
    { path: "/resources/blog", priority: 0.6 },
    { path: "/pathway-to-protection", priority: 0.8 },
    { path: "/startups", priority: 0.8 },
    { path: "/careers", priority: 0.5 },
    { path: "/contact", priority: 0.8 },
    { path: "/legal/privacy", priority: 0.3 },
    { path: "/legal/terms", priority: 0.3 },
  ].map(({ path, priority }) => ({
    url: `${site.url}${path}`,
    lastModified,
    priority,
  }));

  const servicePages = services.map((service) => ({
    url: `${site.url}/services/${service.slug}`,
    lastModified,
    priority: 0.9,
  }));

  const industryPages = industries.map((industry) => ({
    url: `${site.url}/industries/${industry.slug}`,
    lastModified,
    priority: 0.7,
  }));

  const articlePages = articles.map((article) => ({
    url: `${site.url}/resources/${article.slug}`,
    lastModified: new Date(article.dateModified),
    priority: 0.6,
  }));

  // Long-form pillar guides (e.g. the CMMC checklist) live at /resources/<slug>.
  const guidePages = longGuides.map((guide) => ({
    url: `${site.url}/resources/${guide.slug}`,
    lastModified: new Date(guide.dateModified),
    priority: 0.7,
  }));

  const jobPages = jobs.map((job) => ({
    url: `${site.url}/careers/${job.slug}`,
    lastModified: new Date(job.datePosted),
    priority: 0.5,
  }));

  return [
    ...staticPages,
    ...servicePages,
    ...industryPages,
    ...articlePages,
    ...guidePages,
    ...jobPages,
  ];
}
