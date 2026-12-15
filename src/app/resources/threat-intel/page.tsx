import Link from "next/link";
import { breadcrumbSchema, JsonLd, pageMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/primitives";
import { CtaSection } from "@/components/sections/cta";
import { Icon } from "@/components/ui/icons";
import {
  getThreatIntel,
  getThreatMap,
  THREAT_REVALIDATE_SECONDS,
  type ThreatIntel,
  type ThreatMap,
} from "@/lib/threat-intel";
import {
  AdvisoriesList,
  KpiStrip,
  PatchPriority,
  RansomwareCards,
  RecentKevTable,
  ThreatBanner,
  TopVendors,
} from "@/components/sections/threat-dashboard";
import { ThreatGlobe } from "@/components/sections/threat-globe";
import { getArticle } from "@/content/articles";

// Breach breakdowns to surface on the dashboard, in series order.
const BREACH_SERIES_SLUGS = [
  "canvas-breach-saas-vendor-risk",
  "novo-nordisk-breach-dwell-time",
  "dentaquest-breach-healthcare-data",
  "european-commission-ivanti-patch-velocity",
] as const;

// Re-render at most once an hour; between rebuilds the page is served from
// cache, so traffic never fans out to the upstream feeds.
export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "Live Threat Intelligence Dashboard",
  description:
    "A live view of the vulnerabilities attackers are exploiting right now — drawn hourly from CISA's Known Exploited Vulnerabilities catalog and cybersecurity advisories. Track newly weaponized CVEs, ransomware-linked flaws, the most-targeted vendors, and the latest federal advisories.",
  path: "/resources/threat-intel",
});

const updatedFmt = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
  timeZoneName: "short",
});

function ModuleCard({
  eyebrow,
  title,
  description,
  source,
  id,
  className,
  bodyClassName,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  source?: string;
  id?: string;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className={`flex scroll-mt-24 flex-col rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 ${className ?? ""}`}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">
        {title}
      </h2>
      {description ? (
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          {description}
        </p>
      ) : null}
      <div className={`mt-6 ${bodyClassName ?? ""}`}>{children}</div>
      {source ? (
        <p className="mt-5 text-xs text-slate-400">{source}</p>
      ) : null}
    </section>
  );
}

export default async function ThreatIntelPage() {
  const [data, map]: [ThreatIntel, ThreatMap] = await Promise.all([
    getThreatIntel(),
    getThreatMap(),
  ]);

  const lastUpdated = data.dateReleased
    ? updatedFmt.format(new Date(data.dateReleased))
    : null;

  const kpiTiles = [
    {
      icon: "radar" as const,
      label: "Tracked CVEs",
      value: data.totalKev.toLocaleString("en-US"),
      sub: "Known to be actively exploited",
    },
    {
      icon: "bolt" as const,
      label: "Added · 7 days",
      value: data.addedLast7.toLocaleString("en-US"),
      sub: "Newly weaponized this week",
    },
    {
      icon: "siren" as const,
      label: "Ransomware-linked",
      value: data.ransomwareCount.toLocaleString("en-US"),
      sub: "Tied to known campaigns",
    },
    {
      icon: "shield" as const,
      label: "Added · 30 days",
      value: data.addedLast30.toLocaleString("en-US"),
      sub: "Newly weaponized this month",
    },
  ];

  // Patch priority: fuse ransomware linkage + EPSS likelihood + overdue
  // remediation deadline into one "act first" ranking, across the CVEs we've
  // already enriched with EPSS.
  const todayISO = new Date().toISOString().slice(0, 10);
  const priority = [
    ...new Map(
      [...data.ransomwareRecent, ...data.recent].map((v) => [v.cveID, v]),
    ).values(),
  ]
    .map((v) => ({
      v,
      score:
        (v.knownRansomwareCampaignUse === "Known" ? 3 : 0) +
        (v.epss ?? 0) * 2 +
        (v.dueDate && v.dueDate < todayISO ? 1.5 : 0),
    }))
    .sort((a, b) =>
      b.score !== a.score
        ? b.score - a.score
        : a.v.dateAdded < b.v.dateAdded
          ? 1
          : -1,
    )
    .slice(0, 6)
    .map((x) => x.v);

  // Our own breakdowns of recent landmark breaches — the "why it matters"
  // companion to the live feeds above.
  const breachPosts = BREACH_SERIES_SLUGS.map((s) => getArticle(s)).filter(
    (a) => a !== undefined,
  );

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Resources", path: "/resources" },
          { name: "Threat Intelligence", path: "/resources/threat-intel" },
        ])}
      />

      {data.featured ? <ThreatBanner threat={data.featured} /> : null}

      {/* Ops-console hero */}
      <section className="relative overflow-hidden bg-slate-950 py-16 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
        <Container className="relative">
          <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="max-w-xl">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                </span>
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">
                  Live · auto-refreshes hourly
                </span>
              </div>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight text-balance text-white sm:text-5xl">
                Active Threat Intelligence
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-white/80">
                The malware infrastructure and vulnerabilities attackers are
                using in the wild right now — live botnet command-and-control
                servers mapped worldwide, plus CISA&rsquo;s Known Exploited
                Vulnerabilities catalog. If it&rsquo;s active here, it belongs at
                the top of your queue.
              </p>
              <p className="mt-4 text-sm text-white/50">
                {data.ok && lastUpdated ? (
                  <>Catalog {data.catalogVersion} · last published {lastUpdated}</>
                ) : (
                  <>Source feeds from CISA and abuse.ch</>
                )}
              </p>
            </div>

            <div className="lg:pl-4">
              <ThreatGlobe nodes={map.nodes} />
              <div className="mt-2 text-center">
                <p className="text-sm font-medium text-white/80">
                  {map.totalC2 > 0 ? (
                    <>
                      <span className="tabular-nums text-white">
                        {map.totalC2.toLocaleString("en-US")}
                      </span>{" "}
                      botnet C2 servers tracked in the last 24h
                    </>
                  ) : (
                    <>Mapping live botnet command-and-control infrastructure</>
                  )}
                </p>
                <p className="mt-1 text-xs text-white/45">
                  {map.geolocated > 0 ? (
                    <>
                      {map.geolocated} plotted across {map.countries} countries ·
                      source abuse.ch ThreatFox
                    </>
                  ) : (
                    <>Source: abuse.ch ThreatFox &amp; Feodo Tracker</>
                  )}
                </p>
                {map.topMalware.length > 0 ? (
                  <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                    {map.topMalware.map((m) => (
                      <span
                        key={m.name}
                        className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-0.5 text-xs text-white/70 ring-1 ring-white/10"
                      >
                        {m.name}
                        <span className="tabular-nums text-rose-300">{m.count}</span>
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className="mt-12">
            {data.ok ? (
              <KpiStrip tiles={kpiTiles} />
            ) : (
              <div className="rounded-xl bg-white/5 p-6 ring-1 ring-white/10">
                <p className="text-sm text-white/80">
                  The live catalog is momentarily unavailable — this is a
                  cached view and will refresh automatically. In the meantime,
                  the authoritative source is the{" "}
                  <a
                    href="https://www.cisa.gov/known-exploited-vulnerabilities-catalog"
                    target="_blank"
                    rel="noreferrer noopener"
                    className="font-semibold text-brand-300 hover:text-brand-100"
                  >
                    CISA KEV catalog
                  </a>
                  .
                </p>
              </div>
            )}
          </div>
        </Container>
      </section>

      {/* Modules */}
      <div className="bg-slate-50 py-16 sm:py-20">
        <Container>
          <div className="grid gap-6">
            {priority.length > 0 || data.recent.length > 0 ? (
              <div className="grid gap-6 lg:grid-cols-5 lg:items-stretch">
                {priority.length > 0 ? (
                  <div className="lg:col-span-2">
                    <ModuleCard
                      id="patch-priority"
                      eyebrow="Start here"
                      title="Patch priority — act on these first"
                      description="Our ranking of the latest actively-exploited vulnerabilities by real-world urgency: ransomware linkage, EPSS exploitation probability, and overdue federal remediation deadlines. If any run in your environment, move them to the front of the queue."
                      source="Ranking is One Circle Solutions' own, derived from CISA KEV + FIRST.org EPSS. Not a substitute for asset-specific analysis."
                      className="h-full"
                      bodyClassName="max-h-[30rem] overflow-y-auto pr-1 [scrollbar-width:thin]"
                    >
                      <PatchPriority entries={priority} />
                    </ModuleCard>
                  </div>
                ) : null}

                {data.recent.length > 0 ? (
                  <div className="lg:col-span-3">
                    <ModuleCard
                      eyebrow="Freshly weaponized"
                      title="Newly added exploited vulnerabilities"
                      description="The most recent additions to CISA's catalog — each with confirmed, in-the-wild exploitation, not a theoretical risk. EPSS is FIRST.org's modeled probability of exploitation within 30 days. Click a CVE for the full NVD record."
                      source="Sources: CISA Known Exploited Vulnerabilities (KEV) Catalog (public domain) and FIRST.org EPSS. Informational only; verify against your own asset inventory."
                      className="h-full"
                    >
                      <RecentKevTable entries={data.recent} maxHeightClass="max-h-[30rem]" />
                    </ModuleCard>
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="grid gap-6 lg:grid-cols-5">
              {data.ransomwareRecent.length > 0 ? (
                <div className="lg:col-span-3">
                  <ModuleCard
                    eyebrow="Highest urgency"
                    title="Ransomware-linked flaws"
                    description="Vulnerabilities CISA has tied to known ransomware campaigns. These are the ones crews actively chain into intrusions."
                    source="Source: CISA KEV — knownRansomwareCampaignUse field."
                  >
                    <RansomwareCards entries={data.ransomwareRecent} />
                  </ModuleCard>
                </div>
              ) : null}

              {data.topVendors.length > 0 ? (
                <div className="lg:col-span-2">
                  <ModuleCard
                    eyebrow="Attacker focus"
                    title="Most-targeted vendors"
                    description="Where the newest exploited CVEs cluster by vendor."
                    source="Across the 75 most recent KEV additions."
                  >
                    <TopVendors vendors={data.topVendors} />
                  </ModuleCard>
                </div>
              ) : null}
            </div>

            <ModuleCard
              eyebrow="From the agency"
              title="Latest CISA advisories"
              description="The newest alerts and advisories published by CISA."
              source="Source: CISA All Cybersecurity Advisories feed."
            >
              <AdvisoriesList advisories={data.advisories} />
            </ModuleCard>

            {breachPosts.length > 0 ? (
              <ModuleCard
                eyebrow="Why it matters"
                title="Recent breach breakdowns"
                description="Our analysis of the major breaches behind the headlines — read through one question: what would have changed the outcome? The companion to the live feeds above."
              >
                <ul className="grid gap-4 sm:grid-cols-2">
                  {breachPosts.map((post) => (
                    <li key={post.slug}>
                      <Link
                        href={`/resources/${post.slug}`}
                        className="group block h-full rounded-xl border border-slate-200 bg-slate-50/60 p-5 transition-colors hover:border-brand-300 hover:bg-brand-50/50"
                      >
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
                          {post.readTime}
                        </p>
                        <h3 className="mt-2 font-semibold leading-snug tracking-tight text-slate-900 group-hover:text-brand-700">
                          {post.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                          {post.description}
                        </p>
                        <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
                          Read the breakdown
                          <Icon name="arrow-right" className="h-4 w-4" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </ModuleCard>
            ) : null}

            {/* Conversion band */}
            <section className="rounded-2xl bg-gradient-to-br from-brand-700 via-brand-blue to-brand-purple p-8 sm:p-10">
              <div className="max-w-3xl">
                <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  A list of exploited CVEs isn&rsquo;t a defense. Operating on it is.
                </h2>
                <p className="mt-4 leading-relaxed text-white/90">
                  This dashboard tells you what&rsquo;s being exploited. The hard
                  part is knowing whether any of it touches your environment —
                  and getting it patched before someone else finds it first.
                  That&rsquo;s the day job of our SOC: continuous vulnerability
                  scanning, prioritized against live exploitation like this, with
                  managed patching and 24/7 monitoring behind it.
                </p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {[
                    "We map KEV entries to your actual assets",
                    "Exploited-in-the-wild flaws jump the patch queue",
                    "24/7 SOC watches for exploitation attempts",
                    "You get a plain-English brief, not a CVE dump",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Icon
                        name="check"
                        className="mt-0.5 h-5 w-5 shrink-0 text-white"
                      />
                      <span className="text-sm text-white/90">{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap gap-4">
                  <Link
                    href="/services/vulnerability-management"
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-semibold text-brand-700 shadow-sm transition-colors hover:bg-brand-50"
                  >
                    See vulnerability management
                    <Icon name="arrow-right" className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-white/50 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
                  >
                    Talk to our team
                  </Link>
                </div>
              </div>
            </section>

            <p className="px-1 text-xs leading-relaxed text-slate-500">
              Data on this page is sourced from the U.S. Cybersecurity &amp;
              Infrastructure Security Agency (CISA) and refreshed approximately
              every {Math.round(THREAT_REVALIDATE_SECONDS / 60)} minutes. It is
              provided for situational awareness and does not constitute a
              complete view of your organization&rsquo;s risk. One Circle
              Solutions is not affiliated with or endorsed by CISA.
            </p>
          </div>
        </Container>
      </div>

      <CtaSection
        title="Want this running against your environment?"
        description="We'll inventory your assets, line them up against live exploitation data, and tell you exactly what to fix first — starting with a no-obligation review."
        primaryLabel="Book a security review"
        secondaryHref="/services/vulnerability-management"
        secondaryLabel="Vulnerability management"
      />
    </>
  );
}
