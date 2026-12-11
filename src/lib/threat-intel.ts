// Live threat-intelligence data layer.
//
// Pulls from two free, authoritative, public-domain U.S. government feeds:
//   1. CISA Known Exploited Vulnerabilities (KEV) Catalog  — JSON
//   2. CISA "All Cybersecurity Advisories"                  — RSS
//
// No API key or secret is required. Fetches run server-side only and are
// cached via Next.js ISR (revalidated hourly), so the production site makes
// at most one request per feed per hour regardless of traffic. Every fetch is
// wrapped so a feed outage degrades gracefully to an empty state instead of
// breaking the page or the build.

export const THREAT_REVALIDATE_SECONDS = 3600; // 1 hour

const KEV_FEED_URL =
  "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json";
const ADVISORIES_FEED_URL = "https://www.cisa.gov/cybersecurity-advisories/all.xml";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type KevEntry = {
  cveID: string;
  vendorProject: string;
  product: string;
  vulnerabilityName: string;
  dateAdded: string; // YYYY-MM-DD
  shortDescription: string;
  requiredAction: string;
  dueDate: string; // YYYY-MM-DD
  knownRansomwareCampaignUse: string; // "Known" | "Unknown"
  notes: string;
  cwes?: string[];
};

export type Advisory = {
  title: string;
  link: string;
  date: string | null; // ISO string, or null if unparseable
};

export type VendorCount = { vendor: string; count: number };

export type ThreatIntel = {
  ok: boolean; // false when the KEV feed could not be loaded
  catalogVersion: string | null;
  dateReleased: string | null; // ISO string
  totalKev: number;
  addedLast7: number;
  addedLast30: number;
  ransomwareCount: number;
  recent: KevEntry[]; // most recently added, newest first
  ransomwareRecent: KevEntry[]; // ransomware-linked, newest first
  topVendors: VendorCount[]; // most-targeted vendors among recent additions
  advisories: Advisory[]; // latest CISA advisories, newest first
};

// ---------------------------------------------------------------------------
// Low-level fetchers
// ---------------------------------------------------------------------------

type RawKevFeed = {
  catalogVersion?: string;
  dateReleased?: string;
  vulnerabilities?: KevEntry[];
};

async function fetchKev(): Promise<RawKevFeed | null> {
  try {
    const res = await fetch(KEV_FEED_URL, {
      next: { revalidate: THREAT_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    return (await res.json()) as RawKevFeed;
  } catch {
    return null;
  }
}

async function fetchAdvisories(): Promise<Advisory[]> {
  try {
    const res = await fetch(ADVISORIES_FEED_URL, {
      next: { revalidate: THREAT_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    return parseRssItems(await res.text());
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function decodeEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

// Minimal, dependency-free RSS 2.0 item parser for a known, well-formed feed.
function parseRssItems(xml: string): Advisory[] {
  const items: Advisory[] = [];
  const itemRe = /<item>([\s\S]*?)<\/item>/g;
  let match: RegExpExecArray | null;
  while ((match = itemRe.exec(xml)) !== null) {
    const block = match[1];
    const title = block.match(/<title>([\s\S]*?)<\/title>/)?.[1];
    const link = block.match(/<link>([\s\S]*?)<\/link>/)?.[1];
    const pubDate = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1];
    if (!title || !link) continue;
    const parsed = pubDate ? new Date(decodeEntities(pubDate)) : null;
    items.push({
      title: decodeEntities(title),
      link: decodeEntities(link),
      date: parsed && !Number.isNaN(parsed.getTime()) ? parsed.toISOString() : null,
    });
  }
  return items;
}

function daysAgoISO(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10); // YYYY-MM-DD, string-comparable
}

function byDateAddedDesc(a: KevEntry, b: KevEntry): number {
  return a.dateAdded < b.dateAdded ? 1 : a.dateAdded > b.dateAdded ? -1 : 0;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export async function getThreatIntel(): Promise<ThreatIntel> {
  const [kev, advisories] = await Promise.all([fetchKev(), fetchAdvisories()]);

  const empty: ThreatIntel = {
    ok: false,
    catalogVersion: null,
    dateReleased: null,
    totalKev: 0,
    addedLast7: 0,
    addedLast30: 0,
    ransomwareCount: 0,
    recent: [],
    ransomwareRecent: [],
    topVendors: [],
    advisories,
  };

  if (!kev?.vulnerabilities?.length) return empty;

  const vulns = kev.vulnerabilities;
  const sorted = [...vulns].sort(byDateAddedDesc);
  const since7 = daysAgoISO(7);
  const since30 = daysAgoISO(30);

  // Most-targeted vendors among the 75 most recent additions — a read on who
  // attackers are hitting *now*, not an all-time tally.
  const recentWindow = sorted.slice(0, 75);
  const vendorTally = new Map<string, number>();
  for (const v of recentWindow) {
    vendorTally.set(v.vendorProject, (vendorTally.get(v.vendorProject) ?? 0) + 1);
  }
  const topVendors: VendorCount[] = [...vendorTally.entries()]
    .map(([vendor, count]) => ({ vendor, count }))
    .sort((a, b) => b.count - a.count || a.vendor.localeCompare(b.vendor))
    .slice(0, 6);

  const dateReleased = kev.dateReleased
    ? (() => {
        const d = new Date(kev.dateReleased);
        return Number.isNaN(d.getTime()) ? null : d.toISOString();
      })()
    : null;

  return {
    ok: true,
    catalogVersion: kev.catalogVersion ?? null,
    dateReleased,
    totalKev: vulns.length,
    addedLast7: vulns.filter((v) => v.dateAdded >= since7).length,
    addedLast30: vulns.filter((v) => v.dateAdded >= since30).length,
    ransomwareCount: vulns.filter((v) => v.knownRansomwareCampaignUse === "Known")
      .length,
    recent: sorted.slice(0, 12),
    ransomwareRecent: sorted
      .filter((v) => v.knownRansomwareCampaignUse === "Known")
      .slice(0, 6),
    topVendors,
    advisories: advisories.slice(0, 6),
  };
}

export function nvdUrl(cveID: string): string {
  return `https://nvd.nist.gov/vuln/detail/${encodeURIComponent(cveID)}`;
}
