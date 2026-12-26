import { MetadataRoute } from "next";
import { blogPosts } from "@/data/blog";
import { caseStudies } from "@/data/case-studies";
import { services } from "@/data/services";
import { industryPages } from "@/data/industries";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const now = new Date().toISOString();

  const staticRoutes = [
    { path: "", priority: 1.0, changeFrequency: "daily" as const },
    { path: "/services", priority: 0.95, changeFrequency: "weekly" as const },
    { path: "/solutions/free-website-prototype", priority: 0.92, changeFrequency: "weekly" as const },
    { path: "/solutions/ai-website-builder", priority: 0.92, changeFrequency: "weekly" as const },
    { path: "/solutions/affordable-website-design", priority: 0.92, changeFrequency: "weekly" as const },
    { path: "/solutions/best-tech-and-marketing-agency", priority: 0.92, changeFrequency: "weekly" as const },
    { path: "/solutions/ai", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/solutions/website", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/solutions/app-development", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/solutions/meta-ads", priority: 0.88, changeFrequency: "weekly" as const },
    { path: "/pricing", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/work", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/case-studies", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/blog", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/book-call", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/about", priority: 0.85, changeFrequency: "monthly" as const },
    { path: "/what-is-m4y", priority: 0.93, changeFrequency: "weekly" as const },
    { path: "/careers", priority: 0.86, changeFrequency: "weekly" as const },
    { path: "/founders", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/faq", priority: 0.82, changeFrequency: "monthly" as const },
    { path: "/contact", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/feed.xml", priority: 0.65, changeFrequency: "daily" as const },
  ].map((r) => ({
    url: `${baseUrl}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  const industryRoutes = [
    ...industryPages.map((i) => `/website-for/${i.slug}`),
    "/tools/website-cost-calculator",
  ].map((p) => ({
    url: `${baseUrl}${p}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  const serviceRoutes =services.map((s) => ({
    url: `${baseUrl}/services/${s.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.88,
  }));

  const caseStudyRoutes = caseStudies.map((cs) => ({
    url: `${baseUrl}/case-studies/${cs.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.82,
  }));

  const blogRoutes = blogPosts.map((b) => ({
    url: `${baseUrl}/blog/${b.slug}`,
    lastModified: new Date(b.date).toISOString(),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...industryRoutes, ...serviceRoutes, ...caseStudyRoutes, ...blogRoutes];
}
