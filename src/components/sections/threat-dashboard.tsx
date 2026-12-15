import type {
  Advisory,
  FeaturedThreat,
  KevEntry,
  VendorCount,
} from "@/lib/threat-intel";
import { nvdUrl } from "@/lib/threat-intel";
import { Icon, type IconName } from "@/components/ui/icons";

const dateFmt = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

function fmtDate(value: string | null): string {
  if (!value) return "—";
  const d = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  return Number.isNaN(d.getTime()) ? "—" : dateFmt.format(d);
}

// ---------------------------------------------------------------------------
// Active Threat banner — bright red alert ribbon at the very top of the page
// ---------------------------------------------------------------------------

export function ThreatBanner({ threat }: { threat: FeaturedThreat }) {
  const epssLabel =
    threat.epss !== undefined
      ? threat.epss * 100 >= 1
        ? `${Math.round(threat.epss * 100)}%`
        : "<1%"
      : null;

  return (
    <section
      aria-label="Active threat alert"
      className="relative overflow-hidden bg-gradient-to-r from-red-700 via-rose-600 to-red-700"
    >
      {/* Hazard-tape accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "repeating-linear-gradient(135deg, rgba(255,255,255,0.6) 0, rgba(255,255,255,0.6) 10px, transparent 10px, transparent 26px)",
        }}
      />
      <div className="relative mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-5 sm:px-6 lg:px-8">
        {/* Pulsing label */}
        <div className="flex shrink-0 items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-white">
            <Icon name="siren" className="h-4 w-4" />
            Active Threat
          </span>
        </div>

        {/* Body */}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-white sm:text-[0.95rem]">
            <a
              href={nvdUrl(threat.cveID)}
              target="_blank"
              rel="noreferrer noopener"
              className="font-mono underline decoration-white/40 underline-offset-2 hover:decoration-white"
            >
              {threat.cveID}
            </a>{" "}
            · {threat.vulnerabilityName}
          </p>
          <p className="mt-0.5 line-clamp-2 text-sm text-white/85">
            {threat.note ?? threat.shortDescription}
          </p>
        </div>

        {/* Chips + CTA */}
        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
          {threat.overdue ? (
            <span className="rounded-full bg-red-950/40 px-2.5 py-1 text-xs font-semibold text-white ring-1 ring-white/40">
              Patch overdue · was due {fmtDate(threat.dueDate)}
            </span>
          ) : threat.dueDate ? (
            <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold text-white ring-1 ring-white/25">
              Patch by {fmtDate(threat.dueDate)}
            </span>
          ) : null}
          {epssLabel ? (
            <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold text-white ring-1 ring-white/25">
              EPSS {epssLabel}
            </span>
          ) : null}
          {threat.knownRansomwareCampaignUse === "Known" ? (
            <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold text-white ring-1 ring-white/25">
              Ransomware
            </span>
          ) : null}
          <a
            href="#patch-priority"
            className="inline-flex items-center gap-1 rounded-md bg-white px-3 py-1.5 text-xs font-bold text-red-700 shadow-sm transition-colors hover:bg-red-50"
          >
            What to patch
            <Icon name="arrow-right" className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// KPI strip — sits on the dark hero band
// ---------------------------------------------------------------------------

export function KpiStrip({
  tiles,
}: {
  tiles: { icon: IconName; label: string; value: string; sub: string }[];
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {tiles.map((t) => (
        <div
          key={t.label}
          className="rounded-xl bg-white/5 p-5 ring-1 ring-white/10 backdrop-blur-sm"
        >
          <div className="flex items-center gap-2 text-brand-300">
            <Icon name={t.icon} className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-[0.14em]">
              {t.label}
            </span>
          </div>
          <p className="mt-3 text-3xl font-semibold tabular-nums text-white">
            {t.value}
          </p>
          <p className="mt-1 text-sm text-white/60">{t.sub}</p>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Ransomware badge
// ---------------------------------------------------------------------------

// EPSS = probability of exploitation in the next 30 days (0–1).
function EpssBadge({
  epss,
  percentile,
}: {
  epss?: number;
  percentile?: number;
}) {
  if (epss === undefined) {
    return <span className="text-xs text-slate-400">—</span>;
  }
  const pct = epss * 100;
  const label = pct >= 1 ? `${Math.round(pct)}%` : "<1%";
  const tone =
    epss >= 0.5
      ? "bg-rose-50 text-rose-700 ring-rose-200"
      : epss >= 0.1
        ? "bg-amber-50 text-amber-700 ring-amber-200"
        : "bg-slate-50 text-slate-600 ring-slate-200";
  const title =
    percentile !== undefined
      ? `EPSS ${label} — higher than ${Math.round(percentile * 100)}% of all scored CVEs`
      : `EPSS ${label}`;
  return (
    <span
      title={title}
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ring-1 ${tone}`}
    >
      {label}
    </span>
  );
}

function RansomwareTag({ value }: { value: string }) {
  if (value === "Known") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
        <Icon name="siren" className="h-3 w-3" />
        Ransomware
      </span>
    );
  }
  return <span className="text-xs text-slate-400">—</span>;
}

// ---------------------------------------------------------------------------
// Remediation deadline badge (CISA due date)
// ---------------------------------------------------------------------------

function DueBadge({ dueDate }: { dueDate: string }) {
  if (!dueDate) return null;
  const today = new Date().toISOString().slice(0, 10);
  const overdue = dueDate < today;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${
        overdue
          ? "bg-rose-50 text-rose-700 ring-rose-200"
          : "bg-slate-50 text-slate-600 ring-slate-200"
      }`}
    >
      {overdue ? "Remediation overdue" : `Fix due ${fmtDate(dueDate)}`}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Patch Priority Queue — the "do this first" action list
// ---------------------------------------------------------------------------

export function PatchPriority({ entries }: { entries: KevEntry[] }) {
  return (
    <ol className="space-y-3">
      {entries.map((v, i) => (
        <li
          key={v.cveID}
          className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-brand-300"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold tabular-nums text-white">
            {i + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <a
                href={nvdUrl(v.cveID)}
                target="_blank"
                rel="noreferrer noopener"
                className="font-mono text-xs font-semibold text-brand-700 hover:text-brand-500"
              >
                {v.cveID}
              </a>
              <span className="text-sm font-semibold text-slate-900">
                {v.vendorProject}
              </span>
              <span className="text-xs text-slate-500">{v.product}</span>
            </div>
            <p className="mt-1 text-sm text-slate-600">{v.vulnerabilityName}</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {v.knownRansomwareCampaignUse === "Known" ? (
                <RansomwareTag value={v.knownRansomwareCampaignUse} />
              ) : null}
              {v.epss !== undefined ? (
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  EPSS <EpssBadge epss={v.epss} percentile={v.epssPercentile} />
                </span>
              ) : null}
              <DueBadge dueDate={v.dueDate} />
            </div>
            {v.requiredAction ? (
              <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-500">
                <Icon
                  name="arrow-right"
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500"
                />
                <span>
                  <span className="font-semibold text-slate-600">Action:</span>{" "}
                  {v.requiredAction}
                </span>
              </p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

// ---------------------------------------------------------------------------
// Recently added exploited vulnerabilities — table
// ---------------------------------------------------------------------------

export function RecentKevTable({
  entries,
  maxHeightClass,
}: {
  entries: KevEntry[];
  maxHeightClass?: string;
}) {
  const headCell =
    "sticky top-0 z-10 bg-slate-50 px-4 py-3 font-semibold shadow-[inset_0_-1px_0_#e2e8f0]";
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <div className={`overflow-auto ${maxHeightClass ?? ""}`}>
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className="text-xs uppercase tracking-wide text-slate-500">
              <th scope="col" className={headCell}>
                CVE
              </th>
              <th scope="col" className={headCell}>
                Vendor / Product
              </th>
              <th scope="col" className={headCell}>
                Vulnerability
              </th>
              <th scope="col" className={headCell}>
                Added
              </th>
              <th scope="col" className={headCell}>
                <span title="Exploit Prediction Scoring System — probability of exploitation within 30 days">
                  EPSS
                </span>
              </th>
              <th scope="col" className={headCell}>
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {entries.map((v) => (
              <tr key={v.cveID} className="align-top hover:bg-slate-50/60">
                <td className="whitespace-nowrap px-4 py-3">
                  <a
                    href={nvdUrl(v.cveID)}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="font-mono text-xs font-semibold text-brand-700 hover:text-brand-500"
                  >
                    {v.cveID}
                  </a>
                </td>
                <td className="px-4 py-3">
                  <span className="font-medium text-slate-900">
                    {v.vendorProject}
                  </span>
                  <span className="block text-xs text-slate-500">
                    {v.product}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {v.vulnerabilityName}
                </td>
                <td className="whitespace-nowrap px-4 py-3 tabular-nums text-slate-600">
                  {fmtDate(v.dateAdded)}
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <EpssBadge epss={v.epss} percentile={v.epssPercentile} />
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <RansomwareTag value={v.knownRansomwareCampaignUse} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Ransomware-linked vulnerabilities — cards
// ---------------------------------------------------------------------------

export function RansomwareCards({ entries }: { entries: KevEntry[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {entries.map((v) => (
        <a
          key={v.cveID}
          href={nvdUrl(v.cveID)}
          target="_blank"
          rel="noreferrer noopener"
          className="group flex flex-col rounded-xl border border-rose-100 bg-rose-50/40 p-5 transition-colors hover:border-rose-300"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold text-rose-700">
              {v.cveID}
            </span>
            <Icon name="siren" className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-2 text-sm font-semibold text-slate-900">
            {v.vendorProject} · {v.product}
          </p>
          <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
            {v.shortDescription}
          </p>
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="text-xs text-slate-500">
              Added {fmtDate(v.dateAdded)} · Due {fmtDate(v.dueDate)}
            </span>
            {v.epss !== undefined ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                EPSS <EpssBadge epss={v.epss} percentile={v.epssPercentile} />
              </span>
            ) : null}
          </div>
        </a>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Most-targeted vendors — horizontal bars
// ---------------------------------------------------------------------------

export function TopVendors({ vendors }: { vendors: VendorCount[] }) {
  const max = Math.max(1, ...vendors.map((v) => v.count));
  return (
    <ul className="space-y-3">
      {vendors.map((v) => (
        <li key={v.vendor}>
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-medium text-slate-800">{v.vendor}</span>
            <span className="tabular-nums text-slate-500">{v.count}</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-brand-500"
              style={{ width: `${Math.round((v.count / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

// ---------------------------------------------------------------------------
// Latest CISA advisories — list
// ---------------------------------------------------------------------------

export function AdvisoriesList({ advisories }: { advisories: Advisory[] }) {
  if (advisories.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        Advisory feed is temporarily unavailable. Check{" "}
        <a
          href="https://www.cisa.gov/news-events/cybersecurity-advisories"
          target="_blank"
          rel="noreferrer noopener"
          className="font-semibold text-brand-700 hover:text-brand-500"
        >
          CISA advisories
        </a>{" "}
        directly.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-slate-100">
      {advisories.map((a) => (
        <li key={a.link} className="py-3 first:pt-0 last:pb-0">
          <a
            href={a.link}
            target="_blank"
            rel="noreferrer noopener"
            className="group flex items-start gap-3"
          >
            <Icon
              name="arrow-right"
              className="mt-1 h-4 w-4 shrink-0 text-slate-300 transition-colors group-hover:text-brand-500"
            />
            <span>
              <span className="block text-sm font-medium text-slate-800 group-hover:text-brand-700">
                {a.title}
              </span>
              <span className="mt-0.5 block text-xs tabular-nums text-slate-400">
                {fmtDate(a.date)}
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
