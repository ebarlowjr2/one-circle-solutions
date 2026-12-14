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

import { centroidFor, countryCentroids, jitter } from "@/lib/country-centroids";

export const THREAT_REVALIDATE_SECONDS = 3600; // 1 hour

const KEV_FEED_URL =
  "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json";
const ADVISORIES_FEED_URL = "https://www.cisa.gov/cybersecurity-advisories/all.xml";
// EPSS (Exploit Prediction Scoring System) by FIRST.org — free, no API key.
// Returns, per CVE, the probability of exploitation in the next 30 days.
const EPSS_API_URL = "https://api.first.org/data/v1/epss";

// ---------------------------------------------------------------------------
// Featured "Active Threat" banner
// ---------------------------------------------------------------------------
// Pin ONE CVE to headline in a red alert banner at the top of the page. Every
// fact shown (name, description, due date, EPSS) is pulled LIVE from the CISA
// KEV feed below — this only chooses WHICH CVE to feature, never its details,
// so the banner can't drift out of sync with the catalog.
//
// To change the headline threat: set this to another CVE ID. To hide the
// banner entirely: set it to null. The CVE must be present in CISA KEV to
// show (if CISA hasn't catalogued it yet, the banner stays hidden).
const FEATURED_THREAT_CVE: string | null = "CVE-2026-105519";

// Optional one-line editorial context under the headline — plain fact, no
// hype. Set to null to just show CISA's own short description instead.
const FEATURED_THREAT_NOTE: string | null =
  "Emergency out-of-band Microsoft patch for an unauthenticated IIS flaw — part of the actively-exploited “NemesIIS” IIS/ASP.NET attack wave.";

// Safety net: auto-hide a pin that was left in place too long, so a forgotten
// banner never keeps claiming "Active Threat" months later.
const FEATURED_THREAT_MAX_AGE_DAYS = 45;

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
  // Enriched from EPSS (FIRST.org) when available.
  epss?: number; // probability of exploitation in next 30 days (0–1)
  epssPercentile?: number; // 0–1, rank vs. all scored CVEs
};

export type Advisory = {
  title: string;
  link: string;
  date: string | null; // ISO string, or null if unparseable
};

export type VendorCount = { vendor: string; count: number };

// A KEV entry chosen to headline the "Active Threat" banner, with a couple of
// derived display fields.
export type FeaturedThreat = KevEntry & {
  overdue: boolean; // remediation due date has passed
  note: string | null; // optional editorial context line
};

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
  featured: FeaturedThreat | null; // pinned headline threat, if any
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

type RawEpssRow = { cve?: string; epss?: string; percentile?: string };

// Batch-fetch EPSS scores for a set of CVEs in a single request. Unscored
// CVEs are simply absent from the response; we skip them.
async function fetchEpss(
  cveIds: string[],
): Promise<Map<string, { epss: number; percentile: number }>> {
  const scores = new Map<string, { epss: number; percentile: number }>();
  if (cveIds.length === 0) return scores;
  try {
    const url = `${EPSS_API_URL}?cve=${cveIds.join(",")}`;
    const res = await fetch(url, {
      next: { revalidate: THREAT_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return scores;
    const json = (await res.json()) as { data?: RawEpssRow[] };
    for (const row of json.data ?? []) {
      const epss = Number.parseFloat(row.epss ?? "");
      const percentile = Number.parseFloat(row.percentile ?? "");
      if (row.cve && Number.isFinite(epss)) {
        scores.set(row.cve, {
          epss,
          percentile: Number.isFinite(percentile) ? percentile : 0,
        });
      }
    }
  } catch {
    // EPSS is enrichment only — never fail the page over it.
  }
  return scores;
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
    featured: null,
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

  const recent = sorted.slice(0, 12);
  const ransomwareRecent = sorted
    .filter((v) => v.knownRansomwareCampaignUse === "Known")
    .slice(0, 6);

  // Enrich only the CVEs we actually render (one batched EPSS request) — plus
  // the featured CVE, so the banner always carries its EPSS score.
  const shownCves = [
    ...new Set([
      ...[...recent, ...ransomwareRecent].map((v) => v.cveID),
      ...(FEATURED_THREAT_CVE ? [FEATURED_THREAT_CVE] : []),
    ]),
  ];
  const epss = await fetchEpss(shownCves);
  const attach = (v: KevEntry): KevEntry => {
    const score = epss.get(v.cveID);
    return score ? { ...v, epss: score.epss, epssPercentile: score.percentile } : v;
  };

  // Resolve the pinned "Active Threat" from live KEV data (never fabricated).
  const todayISO = new Date().toISOString().slice(0, 10);
  const minFeaturedDate = daysAgoISO(FEATURED_THREAT_MAX_AGE_DAYS);
  const featured: FeaturedThreat | null = (() => {
    if (!FEATURED_THREAT_CVE) return null;
    const match = vulns.find((v) => v.cveID === FEATURED_THREAT_CVE);
    // Show only if CISA has catalogued it and the pin isn't stale.
    if (!match || match.dateAdded < minFeaturedDate) return null;
    return {
      ...attach(match),
      overdue: Boolean(match.dueDate) && match.dueDate < todayISO,
      note: FEATURED_THREAT_NOTE,
    };
  })();

  return {
    ok: true,
    catalogVersion: kev.catalogVersion ?? null,
    dateReleased,
    totalKev: vulns.length,
    addedLast7: vulns.filter((v) => v.dateAdded >= since7).length,
    addedLast30: vulns.filter((v) => v.dateAdded >= since30).length,
    ransomwareCount: vulns.filter((v) => v.knownRansomwareCampaignUse === "Known")
      .length,
    recent: recent.map(attach),
    ransomwareRecent: ransomwareRecent.map(attach),
    topVendors,
    advisories: advisories.slice(0, 6),
    featured,
  };
}

export function nvdUrl(cveID: string): string {
  return `https://nvd.nist.gov/vuln/detail/${encodeURIComponent(cveID)}`;
}

// ---------------------------------------------------------------------------
// Live threat map — geolocated botnet C2 infrastructure
// ---------------------------------------------------------------------------
//
// Source: abuse.ch ThreatFox (and Feodo Tracker). ThreatFox requires a free
// Auth-Key, read server-side only from ABUSE_CH_AUTH_KEY — never shipped to the
// browser. Without a key we fall back to Feodo's small keyless blocklist so the
// globe still renders real (if sparse) data.

const THREATFOX_API_URL = "https://threatfox-api.abuse.ch/api/v1/";
const FEODO_BLOCKLIST_URL = "https://feodotracker.abuse.ch/downloads/ipblocklist.json";
const MAX_NODES = 300;

export type ThreatNode = {
  id: string;
  lat: number;
  lng: number;
  country: string;
  malware: string;
  ioc: string;
  firstSeen: string | null;
  source: "ThreatFox" | "Feodo";
};

export type ThreatMap = {
  nodes: ThreatNode[];
  totalC2: number; // total botnet C2 IPs observed (last 24h)
  geolocated: number; // how many we could place on the map
  countries: number; // distinct countries represented
  topMalware: { name: string; count: number }[];
  live: boolean; // true when the keyed ThreatFox source was used
};

type ThreatFoxRow = {
  id?: string;
  ioc?: string;
  ioc_type?: string;
  malware_printable?: string;
  malware?: string;
  first_seen?: string;
  tags?: string[];
};

type FeodoRow = {
  ip_address?: string;
  malware?: string;
  country?: string;
  first_seen?: string;
};

const ISO2_SET = new Set(Object.keys(countryCentroids));

function nodeFromCountry(
  iso2: string,
  seedKey: string,
  base: Omit<ThreatNode, "lat" | "lng" | "country">,
): ThreatNode | null {
  const centroid = centroidFor(iso2);
  if (!centroid) return null;
  const [dLat, dLng] = jitter(seedKey);
  return {
    ...base,
    country: iso2.toUpperCase(),
    lat: centroid[0] + dLat,
    lng: centroid[1] + dLng,
  };
}

async function fetchThreatFoxC2s(key: string): Promise<ThreatFoxRow[]> {
  try {
    const res = await fetch(THREATFOX_API_URL, {
      method: "POST",
      headers: { "Auth-Key": key, "Content-Type": "application/json" },
      body: JSON.stringify({ query: "get_iocs", days: 1 }),
      next: { revalidate: THREAT_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { query_status?: string; data?: ThreatFoxRow[] };
    if (json.query_status !== "ok" || !Array.isArray(json.data)) return [];
    return json.data.filter((r) => String(r.ioc_type ?? "").startsWith("ip"));
  } catch {
    return [];
  }
}

async function fetchFeodoBlocklist(): Promise<FeodoRow[]> {
  try {
    const res = await fetch(FEODO_BLOCKLIST_URL, {
      next: { revalidate: THREAT_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as FeodoRow[];
    return Array.isArray(json) ? json : [];
  } catch {
    return [];
  }
}

export async function getThreatMap(): Promise<ThreatMap> {
  const key = process.env.ABUSE_CH_AUTH_KEY;
  const nodes: ThreatNode[] = [];
  const malwareTally = new Map<string, number>();
  let totalC2 = 0;
  let live = false;

  if (key) {
    live = true;
    const rows = await fetchThreatFoxC2s(key);
    totalC2 = rows.length;
    for (const r of rows) {
      const malware = r.malware_printable || r.malware || "Unknown";
      malwareTally.set(malware, (malwareTally.get(malware) ?? 0) + 1);
      // Place only rows that carry a resolvable ISO country-code tag.
      const iso = (r.tags ?? []).find((t) => ISO2_SET.has(t));
      if (!iso || nodes.length >= MAX_NODES) continue;
      const ip = (r.ioc ?? "").split(":")[0];
      const node = nodeFromCountry(iso, r.id ?? ip, {
        id: `tf-${r.id ?? ip}`,
        malware,
        ioc: ip,
        firstSeen: r.first_seen ?? null,
        source: "ThreatFox",
      });
      if (node) nodes.push(node);
    }
  }

  // Feodo (always — keyless): adds a few country-tagged C2s, and is the sole
  // source when no key is configured.
  const feodo = await fetchFeodoBlocklist();
  if (!live) totalC2 += feodo.length;
  for (const f of feodo) {
    if (nodes.length >= MAX_NODES) break;
    const malware = f.malware || "Unknown";
    malwareTally.set(malware, (malwareTally.get(malware) ?? 0) + 1);
    const ip = f.ip_address ?? "";
    const node = nodeFromCountry(f.country ?? "", ip, {
      id: `fd-${ip}`,
      malware,
      ioc: ip,
      firstSeen: f.first_seen ?? null,
      source: "Feodo",
    });
    if (node) nodes.push(node);
  }

  const topMalware = [...malwareTally.entries()]
    .filter(([name]) => name !== "Unknown" && name !== "Unknown malware")
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return {
    nodes,
    totalC2,
    geolocated: nodes.length,
    countries: new Set(nodes.map((n) => n.country)).size,
    topMalware,
    live,
  };
}
