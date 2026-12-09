import { startupProgram as p } from "@/content/startups-program";
import { site } from "@/content/site";
import { breadcrumbSchema, JsonLd, pageMetadata } from "@/lib/seo";
import { Icon } from "@/components/ui/icons";
import {
  ButtonLink,
  CheckItem,
  Container,
  SectionHeading,
} from "@/components/ui/primitives";
import { CtaSection } from "@/components/sections/cta";

export const metadata = pageMetadata({
  title: "Managed Security for Startups ($199/mo)",
  description:
    "One Circle for Startups: a full managed security operation — SentinelOne EDR, a 24/7 SOC, patching, and monitoring — for up to 5 endpoints at $199/month. Apply to see if your startup qualifies.",
  path: `/${p.slug}`,
});

const applyHref = `/${p.slug}/apply`;

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: p.programName,
  serviceType: "Managed security services for startups",
  description:
    "Managed security for early-stage startups: SentinelOne EDR, 24/7 SOC, patch management, SIEM monitoring, vulnerability scanning, and hardening for up to 5 endpoints.",
  provider: { "@id": `${site.url}/#organization` },
  areaServed: { "@type": "Country", name: "United States" },
  offers: {
    "@type": "Offer",
    price: String(p.price),
    priceCurrency: "USD",
    description: `${p.priceLabel} ${p.priceUnit} — ${p.endpointLabel}. Application required.`,
    url: `${site.url}/${p.slug}`,
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: p.faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function StartupsProgramPage() {
  return (
    <>
      <JsonLd data={serviceSchema} />
      <JsonLd data={faqSchema} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: p.programName, path: `/${p.slug}` },
        ])}
      />

      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-700 via-brand-blue to-brand-purple py-20 sm:py-24">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
                {p.hero.eyebrow}
              </p>
              <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance text-white sm:text-5xl">
                {p.hero.headline}
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-white/90">
                {p.hero.subhead}
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <ButtonLink href={applyHref} variant="light">
                  Apply to qualify
                </ButtonLink>
                <ButtonLink href="#included" variant="outlineDark">
                  See what&apos;s included
                </ButtonLink>
              </div>
              <p className="mt-5 text-sm text-white/75">{p.hero.note}</p>
            </div>

            {/* Plan card */}
            <div className="rounded-2xl border border-white/20 bg-white/10 p-8 backdrop-blur-sm">
              <p className="text-sm font-medium uppercase tracking-wide text-white/80">
                {p.planName}
              </p>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-6xl font-semibold tracking-tight text-white">
                  {p.priceLabel}
                </span>
                <span className="text-white/80">/ month</span>
              </div>
              <p className="mt-1 text-white/80">{p.endpointLabel}</p>
              <ul className="mt-6 space-y-2.5">
                {p.includes.slice(0, 5).map((item) => (
                  <li key={item.title} className="flex items-start gap-2.5">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-white" />
                    <span className="text-sm text-white/90">{item.title}</span>
                  </li>
                ))}
                <li className="flex items-start gap-2.5">
                  <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-white" />
                  <span className="text-sm font-medium text-white">
                    + everything below
                  </span>
                </li>
              </ul>
              <div className="mt-7">
                <ButtonLink href={applyHref} variant="light" className="w-full">
                  Apply for the Founders Plan
                </ButtonLink>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* What's included */}
      <section id="included" className="scroll-mt-20 bg-white py-20 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="What's included"
            title="A real security team's stack — for the price of a tool"
            description="Not a single app and a dashboard. The full operation: the platform, the monitoring, and the humans behind it."
          />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {p.includes.map((item) => (
              <div
                key={item.title}
                className="flex flex-col rounded-xl border border-slate-200 p-6"
              >
                <span className="inline-flex w-fit rounded-lg bg-brand-600 p-2.5">
                  <Icon name={item.icon} className="h-5 w-5 text-white" />
                </span>
                <h3 className="mt-4 text-sm font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Outcomes */}
      <section className="bg-slate-50 py-20 sm:py-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
            <SectionHeading
              eyebrow="Why founders do this"
              title="Look as secure as you are capable"
              description="Security stops being the thing that spooks a customer or an investor — and starts being a reason they trust you."
            />
            <ul className="space-y-4 self-center">
              {p.outcomes.map((o) => (
                <CheckItem key={o}>{o}</CheckItem>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* How it works */}
      <section className="bg-white py-20 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="How it works"
            title="From application to protected in days"
          />
          <ol className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {p.steps.map((step, i) => (
              <li key={step.title}>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">
                    {i + 1}
                  </span>
                  <h3 className="font-semibold text-slate-900">{step.title}</h3>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Who qualifies */}
      <section className="bg-slate-50 py-20 sm:py-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <SectionHeading
                eyebrow="Eligibility"
                title={p.qualify.heading}
                description={p.qualify.intro}
              />
              <p className="mt-8 text-sm leading-relaxed text-slate-600">
                {p.qualify.note}
              </p>
              <ButtonLink href={applyHref} className="mt-6">
                Apply to qualify
              </ButtonLink>
            </div>
            <ul className="space-y-4 self-center rounded-xl border border-slate-200 bg-white p-8">
              {p.qualify.criteria.map((c) => (
                <CheckItem key={c}>{c}</CheckItem>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section className="bg-white py-20 sm:py-24">
        <Container>
          <div className="mx-auto max-w-3xl">
            <SectionHeading eyebrow="FAQ" title="Questions founders ask" />
            <dl className="mt-10 divide-y divide-slate-200 border-t border-slate-200">
              {p.faqs.map((f) => (
                <div key={f.q} className="py-6">
                  <dt className="text-lg font-semibold text-slate-900">{f.q}</dt>
                  <dd className="mt-2.5 leading-relaxed text-slate-600">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      <CtaSection
        title="Think your startup qualifies?"
        description="Apply in about two minutes. We review every application and reply with a yes, a no, or the plan that actually fits — no sales gauntlet."
        primaryHref={applyHref}
        primaryLabel="Apply to qualify"
        secondaryHref="/industries/startups"
        secondaryLabel="How we help startups"
      />
    </>
  );
}
