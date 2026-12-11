import type { IconName } from "@/components/ui/icons";
import { articles } from "@/content/articles";
import { downloads } from "@/content/downloads";
import { longGuides } from "@/content/guides";

// Badge colors for article types, shared across resource listing pages.
export const articleTypeStyles: Record<string, string> = {
  Guide: "bg-brand-50 text-brand-700",
  Checklist: "bg-sky-50 text-sky-700",
  Blog: "bg-amber-50 text-amber-700",
};

export type ResourceCategory = {
  slug: string; // routes to /resources/<slug>
  label: string;
  icon: IconName;
  description: string;
  count: number;
  countNoun: string;
  // When set, the card shows this badge (e.g. "Live") instead of a count —
  // used for the threat dashboard, which has no fixed item count.
  badge?: string;
};

const countByType = (type: string) =>
  articles.filter((a) => a.category === type).length +
  longGuides.filter((g) => g.category === type).length;

// Downloads that live on the Checklist & Templates page rather than Tools.
const checklistDownloads = downloads.filter(
  (download) =>
    download.category === "Template" || download.category === "Checklist",
);

// The four cards on the Resources hub. Counts are derived from content so
// they can never drift from what's actually published.
export const resourceCategories: ResourceCategory[] = [
  {
    slug: "threat-intel",
    label: "Threat Intelligence",
    icon: "radar",
    description:
      "A live dashboard of the vulnerabilities attackers are exploiting right now — newly weaponized CVEs, ransomware-linked flaws, and the latest CISA advisories, refreshed hourly.",
    count: 0,
    countNoun: "",
    badge: "Live",
  },
  {
    slug: "tools",
    label: "Scripts & Tools",
    icon: "scan",
    description:
      "Free hardening scripts and secure baselines you can download and run today — each published with a SHA-256 checksum.",
    count: downloads.length - checklistDownloads.length,
    countNoun: "downloads",
  },
  {
    slug: "guides",
    label: "Guides",
    icon: "compass",
    description:
      "Step-by-step guides drawn from real engagements — from SOC 2 readiness to running a tabletop exercise your executives will thank you for.",
    count: countByType("Guide"),
    countNoun: "guides",
  },
  {
    slug: "checklists",
    label: "Checklist & Templates",
    icon: "check",
    description:
      "Actionable checklists and ready-to-use templates for evaluating risk, planning incident response, and getting audit-ready without overbuying.",
    count: countByType("Checklist") + checklistDownloads.length,
    countNoun: "resources",
  },
  {
    slug: "blog",
    label: "Blog",
    icon: "layers",
    description:
      "Field notes and briefings on managed detection, cloud security, and the decisions behind a strong security program.",
    count: countByType("Blog"),
    countNoun: "posts",
  },
];
