import type { Metadata } from "next";
import Link from "next/link";
import { startupProgram as p } from "@/content/startups-program";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { Icon } from "@/components/ui/icons";
import { StartupApplyForm } from "@/components/startup-apply-form";

// Conversion page reached from the /startups CTAs — noindex and kept out of
// the sitemap and nav.
export const metadata: Metadata = {
  title: { absolute: "Apply — One Circle for Startups" },
  description:
    "Apply for the One Circle for Startups Founders Plan — managed security for early-stage startups at $199/month for up to 5 endpoints.",
  robots: { index: false, follow: false },
};

export default function StartupApplyPage() {
  return (
    <section className="bg-gradient-to-b from-brand-50 to-white py-16 sm:py-20">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <Eyebrow>{p.programName}</Eyebrow>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance text-slate-900 sm:text-5xl">
              Apply for the Founders Plan
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600">
              Tell us a little about your startup and we&apos;ll confirm fit —
              {" "}
              {p.priceLabel} {p.priceUnit}, {p.endpointLabel.toLowerCase()}, with
              setup and onboarding included.
            </p>

            <div className="mt-8 rounded-xl border border-brand-100 bg-brand-50 p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-brand-700">
                Strong fit if you are
              </p>
              <ul className="mt-4 space-y-2.5">
                {p.qualify.criteria.map((c) => (
                  <li key={c} className="flex items-start gap-2.5">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                    <span className="text-sm text-slate-700">{c}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                {p.qualify.note}
              </p>
            </div>

            <p className="mt-8 text-sm text-slate-500">
              <Link href={`/${p.slug}`} className="font-semibold text-brand-700 hover:text-brand-500">
                ← Back to the program
              </Link>
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-7 shadow-lg shadow-brand-500/5 sm:p-9">
            <StartupApplyForm />
          </div>
        </div>
      </Container>
    </section>
  );
}
